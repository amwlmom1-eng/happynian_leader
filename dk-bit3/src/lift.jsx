import React from 'react';
// 이 편의 그림: 승강기 하나. floor = 표시등 글자, dir = 1 위, -1 아래, open = 문 열림 0~1, people = 들어와 선 사람들의 진행 0~1, words = 문 안쪽 글자
const LED='#ff6b3d';
const dots={WebkitMaskImage:'radial-gradient(circle,#000 70%,transparent 80%)',WebkitMaskSize:'6px 6px'};
export const Lift=({floor='1',dir=0,open=0,people=[],words=null,font='PreBlack',weight,shift=0})=>{const W=350,H=500,DX=26,DY=128,DW=W-DX*2,DH=H-DY-16,half=DW/2;
return <div style={{position:'relative',width:W,height:H,borderRadius:14,background:'linear-gradient(100deg,#8f959c,#e9edf0 16%,#aab0b7 34%,#dfe3e7 52%,#8d939a 70%,#d5d9de 86%,#9298a0)',boxShadow:'inset 0 2px 0 rgba(255,255,255,.8),inset 0 -3px 6px rgba(0,0,0,.35)'}}>
<div style={{position:'absolute',left:DX,top:18,width:DW,height:94,borderRadius:8,background:'#0c0707',boxShadow:'inset 0 3px 12px #000,0 1px 0 rgba(255,255,255,.6)',overflow:'hidden'}}>
<div style={{position:'absolute',inset:0,...dots,display:'flex',alignItems:'center',justifyContent:'center',gap:22,color:LED,fontFamily:font,fontWeight:weight,fontSize:98,letterSpacing:-2,lineHeight:1,transform:`translateY(${shift}px)`}}>
{dir?<svg width="46" height="60" viewBox="0 0 46 60" style={{transform:dir<0?'rotate(180deg)':undefined}}><path d="M23 4 44 32H31V56H15V32H2Z" fill={LED}/></svg>:null}<span>{floor}</span></div>
<div style={{position:'absolute',inset:0,background:'radial-gradient(ellipse at 50% 50%,rgba(255,90,50,.42),transparent 70%)'}}/></div>
<div style={{position:'absolute',left:DX,top:DY,width:DW,height:DH,overflow:'hidden',background:'#17110f',boxShadow:'0 0 0 4px #5d6268'}}>
<div style={{position:'absolute',inset:0,opacity:.25+.75*open,background:'radial-gradient(ellipse at 50% 30%,#fff6dc,#ffd98a 48%,#f0a548 100%)'}}/>
{people.map(({p,x,h,c},i)=>p>0?<svg key={i} width="120" height={h} viewBox={`0 0 120 ${h}`} style={{position:'absolute',left:x-60+(1-p)*40,bottom:-6,opacity:Math.min(1,p*1.6)}}><circle cx="60" cy="42" r="32" fill={c}/><path d="M10 300V138c0-36 21-56 50-56s50 20 50 56v162Z" fill={c}/></svg>:null)}
{words?<div style={{position:'absolute',inset:0,display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center',fontFamily:font,fontWeight:weight,color:'#7a2a12',letterSpacing:-5,lineHeight:1.02,whiteSpace:'pre',opacity:words.p}}>{words.lines.map(([z,t],i)=><div key={i} style={{fontSize:z}}>{t}</div>)}</div>:null}
{[-1,1].map(k=><div key={k} style={{position:'absolute',top:0,left:k<0?0:half,width:half,height:DH,transform:`translateX(${k*open*(half-10)}px)`,background:k<0?'linear-gradient(96deg,#7e848b,#cfd4d9 30%,#a2a8af 62%,#e4e8eb 92%,#7b8087)':'linear-gradient(96deg,#7b8087,#dadee2 14%,#9da3aa 46%,#c9ced3 78%,#80868d)',boxShadow:'inset 0 0 0 1px rgba(40,45,50,.5)'}}/>)}</div></div>};
