import React from 'react';
import {Easing,interpolate} from 'remotion';
import {Lift} from './lift.jsx';
// 승강기 하나로 이어 간다. 1층 → 지하 2층으로 내려감 → 지하에서 문이 열리고 한 분, 두 분, 세 분 → 다시 1층으로 올라와 문이 열리면 "빚 0원"
const o={extrapolateLeft:'clamp',extrapolateRight:'clamp'};
const lin=(f,a,b,x=0,y=1,e)=>interpolate(f,[a,b],[x,y],{...o,...(e?{easing:e}:{})});
const IO=Easing.inOut(Easing.cubic);
const Box=({f,a,b,children})=>f<a||f>=b?null:<div style={{position:'absolute',left:46,top:432,opacity:Math.min(lin(f,a,a+9),lin(f,b-8,b,1,0)),transform:`translateY(${lin(f,a,a+12,26,0,Easing.out(Easing.cubic))}px)`,filter:'drop-shadow(0 18px 26px rgba(20,16,40,.42))'}}>{children}</div>;
// 층이 바뀔 때 글자가 한 칸 굴러간다
const roll=(f,steps,dir)=>{let i=0;while(i+1<steps.length&&f>=steps[i+1][0])i++;const p=lin(f,steps[i][0],steps[i][0]+6);return{floor:steps[i][1],shift:i?dir*(1-p)*70:0}};
export const Art=({f,T,segs,BODY})=>{const S=id=>segs.find(s=>s.id===id),A=id=>S(id).from,E=id=>S(id).from+S(id).n;
const d=roll(f,[[A('a7_b2'),'1'],[T(2245.85),'B1'],[T(2246.35),'B2']],-1),down=f<T(2246.75);
const C=['#5b2f8a','#0f7a6c','#c2381f'],P=[T(2301.12),T(2301.86),T(2302.45)];
const up=roll(f,[[A('c1_again'),'B2'],[T(2305.75),'B1'],[T(2306.7),'1']],1),u=f<T(2307.5),open2=lin(f,T(2307.85),T(2307.85)+16,0,1,IO);
return <>
<Box f={f} a={A('a7_b2')+1} b={E('a8_rent')}><Lift {...d} dir={down?-1:0}/></Box>
<Box f={f} a={A('b6_few')+2} b={A('c1_again')+8}><Lift floor="B2" open={lin(f,T(2300.3),T(2300.3)+18,0,1,IO)*lin(f,A('c1_again')-6,A('c1_again')+6,1,.0,IO)} people={[[88,224],[212,206],[150,250]].map(([x,h],i)=>({x,h,c:C[i],p:lin(f,P[i],P[i]+9,0,1,Easing.out(Easing.cubic))}))}/></Box>
<Box f={f} a={A('c1_again')-2} b={BODY+8}><Lift {...up} dir={u?1:0} open={open2} words={{p:lin(f,T(2309.36),T(2309.36)+7),lines:[[92,'빚'],[128,'0원']]}}/></Box>
</>};
