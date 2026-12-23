import numpy as np,cv2; from asr import load,WORK
from scipy.signal import stft
S=dict(h1=886,h2=1726,h3=1883,h4=2041,h5=2609,h6=2502)
W=[('h3',1888.6,1895.0),('h5',2630.0,2636.4),('h5',2636.4,2642.8),('h6',2504.0,2510.4),('h6',2525.0,2531.4),('h6',2531.0,2537.4),('h4',2045.6,2052.0),('h2',1738.0,1744.4)]
rows=[]
for n,a,b in W:
    x=load(f'{WORK}/prox/{n}.wav')[int((a-S[n])*16000):int((b-S[n])*16000)]
    f,t,Z=stft(x,16000,nperseg=400,noverlap=320); M=20*np.log10(np.abs(Z[:101])+1e-6); M=np.clip((M+95)/60,0,1)
    im=cv2.resize((M[::-1]*255).astype(np.uint8),(1920,170)); im=cv2.applyColorMap(im,cv2.COLORMAP_MAGMA)
    for i in range(int((b-a)*10)+1):
        X=int(i*300/10); s=a+i/10; major=abs(s*2-round(s*2))<.01
        cv2.line(im,(X,0),(X,20 if major else 8),(255,255,255),1)
        if major: cv2.putText(im,f'{s:.1f}',(X+2,18),0,.45,(255,255,255),1)
    rows.append(im); rows.append(np.zeros((8,1920,3),np.uint8))
cv2.imwrite(WORK+'/prox/sp.png',np.vstack(rows))
