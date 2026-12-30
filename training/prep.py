# Turns the raw files into (recipe, missing ingredient, swap, rest of the recipe), and scores a plain lookup table to beat.
# Needs train/val/test_comments_subs.pkl and vocab_ingrs.pkl from https://github.com/facebookresearch/gismo in data/
import numpy as np,collections,pickle
from load import L
V=L('vocab_ingrs'); w2i=vars(V)['word2idx']; i2w=vars(V)['idx2word']
nm=[None]*len(i2w)
for k,v in i2w.items(): nm[k]=v if isinstance(v,str) else v[0]
def idx(w): return w2i.get(w)
D={}
for sp in('train','val','test'):
    X=L(sp+'_comments_subs'); rows=[];miss=0
    for r in X:
        s,t=map(idx,r['subs']); c=sorted({idx(g[0]) for g in r['ingredients']}-{None})
        if s is None or t is None or s==t: miss+=1; continue
        rows.append((r['id'],s,t,[x for x in c if x!=s]))
    D[sp]=rows; print(sp,len(rows),'skipped',miss,'recipes',len({r[0] for r in rows}),'mean ctx',np.mean([len(r[3]) for r in rows]))
ids=[{r[0] for r in D[k]} for k in D]; print('recipe overlap',len(ids[0]&ids[1]),len(ids[0]&ids[2]))
pickle.dump((nm,D),open('data/prep.pkl','wb')); n=len(nm)
tr=collections.Counter((s,t) for _,s,t,_ in D['train']); pop=collections.Counter(t for _,_,t,_ in D['train'])
te=D['test']; print('test pairs also seen in training',round(np.mean([(s,t) in tr for _,s,t,_ in te]),3))
P=np.zeros(n); 
for t,c in pop.items(): P[t]=c
by=collections.defaultdict(dict)
for (s,t),c in tr.items(): by[s][t]=c
def met(rk): rk=np.array(rk);return dict(mrr=round(float((1/rk).mean()*100),2),h1=round(float((rk<=1).mean()*100),2),h3=round(float((rk<=3).mean()*100),2),h10=round(float((rk<=10).mean()*100),2))
ok=collections.defaultdict(set)
for i,s,t,_ in te: ok[i,s].add(t)
rk=[]
for i,s,t,_ in te:
    v=P*1e-6; v=v.copy(); 
    for a,c in by[s].items(): v[a]+=c
    v[s]=-1; v[[q for q in ok[i,s] if q!=t]]=-1; rk.append(1+(v>v[t]).sum()+((v==v[t]).sum()-1)/2)
print('lookup by frequency',met(rk))
