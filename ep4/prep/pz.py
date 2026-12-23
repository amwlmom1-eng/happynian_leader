import numpy as np,sys
from asr import load,WORK
S=dict(h1=886,h2=1726,h3=1883,h4=2041,h5=2609,h6=2502,h8=3098)
for n,a in S.items():
    x=load(f'{WORK}/prox/{n}.wav'); H=160; k=len(x)//H
    e=20*np.log10(np.sqrt((x[:k*H].reshape(k,H)**2).mean(1))+1e-6); e=np.convolve(e,np.ones(3)/3,'same')
    sp=np.percentile(e,85); fl=np.percentile(e,8); lim=max(fl+6,sp-24); q=e<lim; out=[];s=None
    for i in range(k+1):
        if i<k and q[i]: s=i if s is None else s
        elif s is not None:
            if i-s>=7: out.append(f'{a+s/100:.2f}~{a+i/100:.2f}')
            s=None
    print(n,f'말{sp:.0f} 바닥{fl:.0f}',' '.join(out))
