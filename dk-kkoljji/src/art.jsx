import React from 'react';
import {Easing,interpolate} from 'remotion';
// 이 편의 그림: 하루씩 뜯는 달력(일력) 하나. 첫 달 → 한 장씩 뜯겨 7개월, 8개월 → 오늘 → 내일
const o={extrapolateLeft:'clamp',extrapolateRight:'clamp'};
const lin=(f,a,b,x=0,y=1,e)=>interpolate(f,[a,b],[x,y],{...o,...(e?{easing:e}:{})});
const W=370,H=430,INK='#23201d',RED='#e2382c',PAPER='#fbf7ee';
const Page=({big,small,color=INK,size=190,bg=PAPER})=><div style={{position:'absolute',inset:0,background:`linear-gradient(172deg,rgba(0,0,0,.10),rgba(0,0,0,0) 14%,rgba(255,255,255,.35) 55%,rgba(120,90,40,.10)),${bg}`,borderRadius:'2px 2px 7px 7px',display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center',color,paddingTop:26,boxSizing:'border-box'}}>
<div style={{position:'absolute',top:13,left:12,right:12,height:0,borderTop:'4px dotted rgba(60,45,25,.35)'}}/>
<div style={{fontFamily:'PreBlack',fontSize:size,letterSpacing:-size*.05,lineHeight:1,whiteSpace:'pre'}}>{big}</div>
{small?<div style={{marginTop:22,paddingTop:18,borderTop:`4px solid ${color}`,width:W-76,textAlign:'center',fontFamily:'PreBold',fontSize:37,letterSpacing:-1.2,lineHeight:1.15,whiteSpace:'pre'}}>{small}</div>:null}</div>;
// pages = [[뜯기 시작하는 프레임, 장]...]. 앞 장이 위에서부터 들려 앞으로 넘어오며 아래로 떨어진다
const Cal=({f,from,to,pages,x=44,y=440,rot=-4,dur=15})=>{if(f<from||f>=to)return null;
const a=lin(f,from,from+10,0,1,Easing.out(Easing.cubic)),b=lin(f,to-7,to,1,0),L=pages.map(([t],i)=>({t,i}));
const sway=Math.sin((f-from)/26)*.7;
return <div style={{position:'absolute',left:x,top:y-(1-a)*40,width:W,height:H+44,opacity:Math.min(a,b),transform:`rotate(${rot+sway}deg)`,transformOrigin:'50% 0',filter:'drop-shadow(0 18px 26px rgba(20,16,40,.42))',perspective:1300}}>
{[3,2,1].map(k=><div key={k} style={{position:'absolute',left:k*3,top:36+k*5,width:W,height:H,background:'#e9e1cf',borderRadius:'2px 2px 7px 7px',boxShadow:'inset 0 0 0 1px rgba(90,70,40,.22)'}}/>)}
{[...L].reverse().map(({t,i})=>{const next=pages[i+1]&&pages[i+1][0];if(next===undefined?false:f>=next+dur)return null;const p=next===undefined?0:lin(f,next,next+dur,0,1,Easing.in(Easing.quad));const sg=i%2?1:-1;
return <div key={i} style={{position:'absolute',left:0,top:36,width:W,height:H,transformOrigin:sg>0?'0 0':'100% 0',transform:`translate(${-p*p*70}px,${p*p*520}px) rotateZ(${sg*p*30}deg) rotateX(${-p*46}deg)`,opacity:lin(p,.62,1,1,0),boxShadow:p>0?'0 22px 40px rgba(20,16,40,.35)':'none'}}><Page {...pages[i][1]}/></div>})}
<div style={{position:'absolute',left:-8,top:0,width:W+16,height:46,borderRadius:7,background:'linear-gradient(#f0584a,#c9271d 55%,#9e1a13)',boxShadow:'inset 0 2px 0 rgba(255,255,255,.45),0 5px 9px rgba(0,0,0,.35)'}}/>
{[.22,.78].map(k=><div key={k} style={{position:'absolute',left:W*k-11,top:12,width:22,height:22,borderRadius:'50%',background:'radial-gradient(circle at 35% 30%,#fff,#b9b9c0 45%,#5e5e66)'}}/>)}</div>};
export const Art=({f,T,segs,BODY})=>{const E=id=>{const s=segs.find(s=>s.id===id);return s.from+s.n},A=id=>segs.find(s=>s.id===id).from;
const m0=A('b1_enter'),m7=T(1130.05),m8=T(1130.72),step=(m7-m0-4)/6;
const mon=[1,2,3,4,5,6,7,8].map((n,i)=>[n===8?m8:Math.round(m0+4+i*step),{big:String(n),size:260,small:'개월',color:INK}]).concat([[T(1133.5),{big:'1등',size:200,color:RED,bg:'#fff3c4'}]]);
return <>
<Cal f={f} from={A('a4_130')+2} to={E('a4b_floor')} pages={[[0,{big:'첫 달',size:140,small:'매출 130만 원'}]]}/>
<Cal f={f} from={m0} to={E('b1c_top')} pages={mon} dur={9}/>
<Cal f={f} from={T(1105.95)} to={BODY+8} dur={17} pages={[[0,{big:'오늘',size:172,small:'가장 못하는 날'}],[T(1110.6),{big:'내일',size:172,color:RED,small:'또 발전하는 날',bg:'#fff3c4'}]]}/>
</>};
