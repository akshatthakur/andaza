# Trains the swaps model. `sh train.sh` runs the whole thing: five larger teachers, then a small student that copies their average.
# Settings come from the environment (LR, DR, ...). Picks the best epoch on the validation recipes; TEST=1 scores the test recipes, once.
# Needs nodes_191120.csv and edges_191120.csv from https://github.com/lamypark/FlavorGraph in data/
import numpy as np,pickle,collections,jax,jax.numpy as jnp,optax,time,sys,pandas as pd,scipy.sparse as sp
from sklearn.decomposition import TruncatedSVD
nm,D=pickle.load(open('data/prep.pkl','rb')); n=len(nm); seed=int(sys.argv[1]) if len(sys.argv)>1 else 0; d=int(sys.argv[2]) if len(sys.argv)>2 else 64; EP=int(sys.argv[3]) if len(sys.argv)>3 else 6
rng=np.random.default_rng(seed)
import os
O=lambda k,v: type(v)(os.environ.get(k,v)); LR=O('LR',1e-3);DR=O('DR',.4);WD=O('WD',.1);CTX=O('CTX',1);LS=O('LS',.1);TAG=O('TAG','model');DIST=O('DIST','');KD=O('KD',.9);TEST=O('TEST',0)
# ingredient graph (FlavorGraph): who keeps the same company
ix={v:i for i,v in enumerate(nm)}; N=pd.read_csv('data/nodes_191120.csv'); E=pd.read_csv('data/edges_191120.csv'); E=E[E.edge_type=='ingr-ingr']; names=dict(zip(N.node_id,N['name'].astype(str)))
a=[ix.get(names[i],-1) for i in E.id_1]; b=[ix.get(names[i],-1) for i in E.id_2]; k=[(x,y,s) for x,y,s in zip(a,b,E.score) if x>=0 and y>=0]; x,y,s=map(np.array,zip(*k)); G=sp.csr_matrix((np.r_[s,s],(np.r_[x,y],np.r_[y,x])),shape=(n,n)); 
# recipe co-occurrence from the training contexts
R={}; 
for rid,s_,t,c in D['train']: R.setdefault(rid,set()).update(c+[s_])
co=collections.Counter(); 
for S in R.values():
    S=sorted(S)
    for i in range(len(S)):
        for j in range(i+1,len(S)): co[S[i],S[j]]+=1
cx=np.array(list(co)); cv=np.log1p(np.array(list(co.values()),float)); Q=sp.csr_matrix((np.r_[cv,cv],(np.r_[cx[:,0],cx[:,1]],np.r_[cx[:,1],cx[:,0]])),shape=(n,n))
def emb(M,q): Z=TruncatedSVD(q,random_state=0).fit_transform(M); return Z/np.maximum(np.linalg.norm(Z,axis=1,keepdims=True),1e-6)
Z0=np.c_[emb(G,d//2),emb(Q,d-d//2)]*.35
# word overlap: "smoked paprika" ~ "paprika"
W={}; ri=[];ci=[]
for i,v in enumerate(nm):
    for w in set(v.replace('-','_').split('_')):
        if len(w)>2: ri.append(i);ci.append(W.setdefault(w,len(W)))
B=sp.csr_matrix((np.ones(len(ri)),(ri,ci)),shape=(n,len(W))); idf=np.log(n/np.asarray(B.sum(0)).ravel()); B=B.multiply(idf).tocsr(); nb=np.sqrt(np.asarray(B.multiply(B).sum(1)).ravel())+1e-6; B=sp.diags(1/nb)@B; TXT=np.asarray((B@B.T).todense(),np.float32)
C=np.zeros((n,n),np.float32)
for _,s_,t,_ in D['train']: C[s_,t]+=1
MC=16
# what people used for ingredients with similar names, for the ones we've hardly seen
S1=TXT.copy(); np.fill_diagonal(S1,0); tk=np.argpartition(-S1,12,1)[:,:12]; R12=np.zeros_like(S1); np.put_along_axis(R12,tk,np.take_along_axis(S1,tk,1)**2,1)
NEAR=np.asarray((sp.csr_matrix(R12)@sp.csr_matrix(C)).todense(),np.float32); del S1,R12
def pack(rows): 
    X=np.zeros((len(rows),MC),np.int32);M=np.zeros((len(rows),MC),np.float32)
    for i,r in enumerate(rows): c=r[3][:MC] if len(r[3])<=MC else list(rng.permutation(r[3])[:MC]); X[i,:len(c)]=c; M[i,:len(c)]=1
    if not CTX: M[:]=0
    return np.array([r[1] for r in rows]),np.array([r[2] for r in rows]),X,M
key=jax.random.PRNGKey(seed); ks=jax.random.split(key,8); init=lambda k,sh,s=.02: jax.random.normal(k,sh)*s
P=dict(E=jnp.array(Z0),T=jnp.array(Z0)+init(ks[0],(n,d)),bias=jnp.zeros(n),A=jnp.eye(d)+init(ks[1],(d,d)),Cc=init(ks[2],(d,d)),H1=init(ks[3],(3*d,d),.05),H2=init(ks[4],(d,d),.05),K=init(ks[5],(d,d)),
  g=jnp.array([1.,.5,1.,.5]),nw=jnp.zeros(4),cw=jnp.zeros(n),scale=jnp.array(8.))
def tower(p,s,X,M,drop=None):
    es=p['E'][s]; ec=p['E'][X]; att=jnp.einsum('bd,bcd->bc',es@p['K'],ec)+p['cw'][X]; att=jnp.where(M>0,att,-1e9); w=jax.nn.softmax(att,1)*(M.sum(1,keepdims=True)>0); c=(w[...,None]*ec).sum(1)
    h=jnp.concatenate([es,c,es*c],1); 
    if drop is not None: h=h*jax.random.bernoulli(drop,1-DR,h.shape)/(1-DR)
    return es@p['A']+c@p['Cc']+jax.nn.gelu(h@p['H1'])@p['H2']
def feats(p,cs,cr,tx,tot):   # what people did before, in both directions, backed off by how often we've seen the ingredient
    return p['g'][0]*jnp.log1p(cs*4)+p['g'][1]*jnp.log1p(cr*4)+p['g'][2]*tx+p['g'][3]*jnp.log((cs+.02)/(tot[:,None]+1))*.5
def score(p,s,X,M,cs,cr,tx,tot,drop=None): return p['scale']*tower(p,s,X,M,drop)@p['T'].T+p['bias']+feats(p,cs,cr,tx,tot)
def extra(p,z,X,M,near):   # ...and a swap that's already in the recipe is less likely
    return (z+p['nw'][0]*jnp.log1p(4*near)).at[jnp.arange(z.shape[0])[:,None],X].add(p['nw'][2]*M)
def loss(p,s,t,X,M,cs,cr,tx,tot,near,soft,k):
    k1,k2=jax.random.split(k); M=M*jax.random.bernoulli(k2,.85,M.shape); M0=M;z=extra(p,score(p,s,X,M,cs,cr,tx,tot,k1),X,M0,near); z=z.at[jnp.arange(len(s)),s].set(-1e9); lp=jax.nn.log_softmax(z); 
    kd=-(soft[1]*jnp.take_along_axis(lp,soft[0],1)).sum(1).mean() if DIST else 0.
    return KD*kd*(1 if DIST else 0)+(1-KD if DIST else 1.)*-((1-LS)*lp[jnp.arange(len(s)),t]+LS*jnp.where(lp<-1e8,0,lp).mean(1)).mean()
s,t,X,M=pack(D['train']); BS=256; steps=EP*len(s)//BS; opt=optax.chain(optax.clip_by_global_norm(1.),optax.adamw(optax.warmup_cosine_decay_schedule(1e-4,LR,300,steps,2e-5),weight_decay=WD)); st=opt.init(P)
@jax.jit
def step(p,st,*b): l,g=jax.value_and_grad(loss)(p,*b); u,st=opt.update(g,st,p); return optax.apply_updates(p,u),st,l
sc=jax.jit(score); sx=jax.jit(extra); zz=np.zeros((1,1),np.float32)
if DIST: SI,SW=pickle.load(open(DIST,'rb'))
def evaluate(p,rows,full=False):
    S,T,XX,MM=pack(rows); val=collections.defaultdict(set)
    for r in rows: val[r[0],r[1]].add(r[2])
    rk=[]
    for i in range(0,len(S),256):
        ss=S[i:i+256]; z=np.array(sx(p,sc(p,ss,XX[i:i+256],MM[i:i+256],C[ss],C.T[ss],TXT[ss],C[ss].sum(1)),XX[i:i+256],MM[i:i+256],NEAR[ss]))
        for j,sj in enumerate(ss):
            v=z[j]; tj=T[i+j]; v0=v[tj]; v[sj]=-1e9; v[[q for q in val[rows[i+j][0],sj] if q!=tj]]=-1e9; rk.append(1+(v>v0).sum())
    rk=np.array(rk); m=dict(mrr=(1/rk).mean()*100,h1=(rk<=1).mean()*100,h3=(rk<=3).mean()*100,h10=(rk<=10).mean()*100); m={a:round(float(b),2) for a,b in m.items()}; return (m,rk) if full else m
best=(-1,None);t0=time.time()
for ep in range(EP):
    o=rng.permutation(len(s)); L=[]
    for i in range(0,len(o)-BS+1,BS):
        b=o[i:i+BS]; ss,tt=s[b],t[b]; cs=C[ss].copy(); cs[np.arange(BS),tt]-=1; key,k=jax.random.split(key)   # hide each example from its own history
        cr=C.T[ss]; P,st,l=step(P,st,ss,tt,X[b],M[b],cs,cr,TXT[ss],cs.sum(1),NEAR[ss],(SI[b],SW[b]) if DIST else zz,k); L.append(l)
    v=evaluate(P,D['val']); print(TAG,ep,round(float(np.mean([float(q) for q in L])),3),v,int(time.time()-t0),'s',flush=True)
    if v['mrr']>best[0]: best=(v['mrr'],jax.tree.map(np.array,P))
print('VAL',TAG,round(best[0],2),flush=True); m=None
if TEST: m,rk=evaluate(best[1],D['test'],True); print('TEST',TAG,m)
pickle.dump((best[1],None,m),open(f'data/{TAG}.pkl','wb'))
if O('DUMP',0): # a teacher's answers for every training recipe, with each example hidden from its own history
    from scipy.special import log_softmax
    S,T,XX,MM=pack(D['train']); out=np.lib.format.open_memmap(f'data/{TAG}.npy','w+',np.float16,(len(S),n))
    for i in range(0,len(S),256):
        ss=S[i:i+256]; cs=C[ss].copy(); cs[np.arange(len(ss)),T[i:i+256]]-=1
        z=np.array(sx(best[1],sc(best[1],ss,XX[i:i+256],MM[i:i+256],cs,C.T[ss],TXT[ss],cs.sum(1)),XX[i:i+256],MM[i:i+256],NEAR[ss])); z[np.arange(len(ss)),ss]=-1e4; out[i:i+256]=log_softmax(z,1)
