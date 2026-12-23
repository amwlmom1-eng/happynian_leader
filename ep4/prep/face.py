import cv2,subprocess,numpy as np,sys,os
c=[os.path.join(r,f) for r,_,fs in os.walk(os.path.dirname(cv2.__file__)) for f in fs if 'frontalface_default' in f or 'profileface' in f]
print(cv2.__version__,c)
if c:
    F=[cv2.CascadeClassifier(x) for x in c]
    for a,b in [(891.9,897.7),(1729.5,1743),(1886.3,1894),(2044.2,2051),(2617,2634.3),(2504.9,2511.1),(2527,2536.6),(2637,2642.4)]:
        W,H=960,540; p=subprocess.run(['ffmpeg','-nostdin','-v','error','-ss',str(a-664.66),'-t',str(b-a),'-i',os.environ.get('WORK','/home/user/work')+'/src.mp4','-vf',f'fps=4,scale={W}:{H},format=gray','-f','rawvideo','-'],capture_output=True).stdout
        v=np.frombuffer(p,np.uint8).reshape(-1,H,W); out=[]
        for i,g in enumerate(v):
            best=None
            for d in F:
                for (x,y,w,h) in d.detectMultiScale(g,1.05,4,minSize=(45,45),maxSize=(110,110)):
                    if y<260 and (best is None or w>best[2]): best=(x,y,w,h)
            out.append(f'{a+i/4:.1f}:'+(f'{(best[0]+best[2]/2)/W:.3f},{(best[1]+best[3]/2)/H:.2f}' if best else '-'))
        print(' '.join(out),flush=True)
