import cv2,numpy as np,math,random,os
E=os.path.dirname(os.path.dirname(os.path.abspath(__file__))); W0=os.environ.get('WORK','/home/user/work')
P=E+'/public/'; A=os.path.dirname(E)+'/private/기사사진/'
rd=lambda f:cv2.imdecode(np.fromfile(f,np.uint8),1)
b=rd(W0+'/prox/bk.png'); q=np.float32([[484,203],[1033,146],[1046,1080],[492,1096]]); W,H=600,900
c=cv2.warpPerspective(b,cv2.getPerspectiveTransform(q,np.float32([[0,0],[W,0],[W,H],[0,H]])),(W,H),flags=cv2.INTER_CUBIC).astype(np.float32)
w=np.percentile(c.reshape(-1,3),85,axis=0); c=np.clip(c*(248/w),0,255); cv2.imwrite(P+'cover.jpg',c[4:-4,4:-4].astype(np.uint8),[1,95])
def crop(o,f,bx=None,s=2):
    im=rd(A+f); 
    if bx: x,y,X,Y=bx; im=im[y:Y,x:X]
    im=cv2.resize(im,None,fx=s,fy=s,interpolation=cv2.INTER_LANCZOS4); cv2.imwrite(P+'a/'+o,im,[1,93])
crop('tv1.jpg','2012-06-06_경기일보_방송캡처.jpg',(0,0,420,236),3); crop('tv2.jpg','2012-06-06_경기일보_방송캡처.jpg',(0,240,420,474),3)
crop('g0.jpg','2018-06-18_영남일보_모교특강.jpg',(150,0,652,420)); crop('g1.jpg','2017-10-13_서울경제.jpg'); crop('g2.jpg','채널A_관찰카메라24.jpg',(90,0,700,460),1.6)
crop('g3.jpg','2017-12-17_조선일보.jpg',(0,0,283,240),2.5); crop('g4.jpg','2017-09-27_SBS_생방송투데이.jpg'); crop('g5.jpg','2017-07-27_중앙일보_2.jpg',(0,0,560,340)); crop('g6.jpg','2019-05-21_국민일보_탈모계이국종.png',(120,0,483,230),2.5); crop('g7.jpg','2019-05_MBC_마리텔_2.jpg',None,1)
crop('now.jpg','2024-03_정화예대특강_지금장면용_1.jpg',None,2.4)
k=rd(W0+'/wiki/k1.jpg'); cv2.imwrite(P+'a/inamori.jpg',cv2.resize(k,None,fx=2,fy=2,interpolation=cv2.INTER_LANCZOS4),[1,92])
# 흑요석: 유리처럼 깨진 면. 조각 9개를 각각 투명 그림으로
S=1000; C=S/2; rs=random.Random(5); N=9; Z=2
ang=[2*math.pi*i/N+rs.uniform(-.2,.2) for i in range(N)]; pts=[(math.cos(a)*rs.uniform(300,385),math.sin(a)*rs.uniform(330,430)) for a in ang]; core=(45,-40)
nz=np.random.default_rng(3).normal(0,1,(S*Z,S*Z)).astype(np.float32); n1=cv2.GaussianBlur(nz,(0,0),2); n1/=n1.std(); n2=cv2.GaussianBlur(cv2.resize(nz[:125,:125],(S*Z,S*Z)),(0,0),20); n2/=n2.std()
yy,xx=np.mgrid[0:S*Z,0:S*Z].astype(np.float32); info=[]
for i in range(N):
    a,bb=pts[i],pts[(i+1)%N]; mid=((a[0]+bb[0]+core[0])/3+rs.uniform(-40,40),(a[1]+bb[1]+core[1])/3+rs.uniform(-40,40)); im=np.zeros((S*Z,S*Z,4),np.float32)
    for u,v in((core,a),(a,bb),(bb,core)):
        t=np.array([[(p[0]+C)*Z,(p[1]+C)*Z] for p in(u,v,mid)]); m=np.zeros((S*Z,S*Z),np.uint8); cv2.fillPoly(m,[np.round(t*16).astype(np.int32)],255,cv2.LINE_AA,4)
        nx,ny=(u[0]+v[0])/2-mid[0],(u[1]+v[1])/2-mid[1]; l=math.hypot(nx,ny)+1e-6; lit=max(0,(-nx*.45-ny*.9)/l)
        g=((xx/Z-C)-mid[0])*nx/l+((yy/Z-C)-mid[1])*ny/l; base=13+58*lit**1.6; val=base+np.clip(g/120,0,1.4)*(12+46*lit)+n1*2.2+n2*3.5*(.4+lit); col=np.stack([val*1.14,val*1.0,val*1.02],-1)
        f=(m/255.)[...,None]; im[...,:3]=im[...,:3]*(1-f)+np.clip(col,0,255)*f; im[...,3]=np.maximum(im[...,3],m)
    for u,v,br in((a,mid,150),(bb,mid,95),(core,mid,70),(a,bb,120)): # 날 선 모서리의 빛
        e=np.zeros((S*Z,S*Z),np.uint8); cv2.line(e,*[tuple(int((c_+C)*Z*16) for c_ in p) for p in(u,v)],255,2,cv2.LINE_AA,4); e=cv2.GaussianBlur(e,(0,0),1.1)/255.*(im[...,3]/255.)
        im[...,:3]=np.minimum(255,im[...,:3]+e[...,None]*np.array([br*1.15,br,br*.98]))
    im=cv2.resize(im,(S,S),interpolation=cv2.INTER_AREA); cv2.imwrite(P+f'a/s{i}.png',np.clip(im,0,255).astype(np.uint8))
    dx,dy=(a[0]+bb[0])/2-core[0],(a[1]+bb[1])/2-core[1]; l=math.hypot(dx,dy); info.append([round(dx/l,3),round(dy/l,3),round(rs.uniform(.6,1.4),2)])
import json; print(json.dumps(info))
