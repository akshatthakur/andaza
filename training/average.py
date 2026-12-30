# Averages the teachers and keeps their top 100 answers for each training recipe, for the student to copy.
import numpy as np,pickle,sys
F=[np.load(f'data/{t}.npy',mmap_mode='r') for t in sys.argv[1:]]; N=len(F[0]); K=100; I=np.zeros((N,K),np.int32); W=np.zeros((N,K),np.float32)
for i in range(0,N,1024):
    P=sum(np.exp(f[i:i+1024].astype(np.float32)) for f in F)/len(F); ix=np.argpartition(-P,K,1)[:,:K]; w=np.take_along_axis(P,ix,1); I[i:i+1024]=ix; W[i:i+1024]=w/w.sum(1,keepdims=True)
pickle.dump((I,W),open('data/soft.pkl','wb'))
