# Packs the trained model into one file for the browser, at 8 bits per number.
import pickle,numpy as np,base64,json,struct
from load import L
nm,D=pickle.load(open('data/prep.pkl','rb')); P,rk,m=pickle.load(open('data/model.pkl','rb')); n=len(nm); w2i=vars(L('vocab_ingrs'))['word2idx']
import collections
C=collections.Counter((s,t) for _,s,t,_ in D['train']); pr=np.array(sorted((s,t,min(c,255)) for (s,t),c in C.items()))
def q(M): s=np.abs(M).max(1)/127+1e-12; return np.round(M/s[:,None]).astype(np.int8),s.astype(np.float32)
parts=[]; meta=[]
def add(name,a): meta.append([name,str(a.dtype),list(a.shape)]); b=a.tobytes(); b+=b'\0'*((-len(b))%4); parts.append(b)
for k in('E','T'): a,s=q(np.array(P[k])); add(k+'s',s); add(k,a)
for k in('bias','cw','A','Cc','K','H1','H2','g','nw'): add(k,np.array(P[k],np.float32))
add('scale',np.array([P['scale']],np.float32)); add('ps',pr[:,0].astype(np.uint16)); add('pt',pr[:,1].astype(np.uint16)); add('pc',pr[:,2].astype(np.uint8))
al={k:v for k,v in w2i.items() if v<n and k!=nm[v] and k not in('<end>','<pad>')}
blob=b''.join(parts)
js='''// Trained on real substitutions people reported making, from the Recipe1MSubs data set (Fatemi et al., 2023, https://github.com/facebookresearch/gismo),
// which is licensed CC BY-NC 4.0, so this file is for non-commercial use only. Ingredient similarities start from FlavorGraph (Park et al., 2021, Apache 2.0).
const SWAP_MODEL = '''+json.dumps(dict(meta=meta,names='|'.join(nm),alias='|'.join(f'{k}~{v}' for k,v in al.items())),separators=(',',':'),ensure_ascii=False)[:-1]+',"data":"'+base64.b64encode(blob).decode()+'"};\n'
open('../public/model-data.js','w').write(js); print(len(js)//1024,'KB'); import gzip; print('gz',len(gzip.compress(js.encode()))//1024,'KB')
