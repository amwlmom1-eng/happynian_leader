import sys; from asr import load,rec,WORK; import numpy as np
S=dict(h1=886,h2=1726,h3=1883,h4=2041,h5=2609,h6=2502,h8=3098)
for a in sys.argv[1:]:
    n,s,e=a.split(':'); x=load(f'{WORK}/prox/{n}.wav'); s=float(s);e=float(e)
    y=x[int((s-S[n])*16000):int((e-S[n])*16000)]; y=np.concatenate([np.zeros(4000,np.float32),y,np.zeros(4000,np.float32)])
    print(f'{s:.2f}-{e:.2f}',rec(y),flush=True)
