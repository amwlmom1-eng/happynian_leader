import React from 'react';
import {Img,interpolate,spring,staticFile} from 'remotion';
// 그림 요소. edl.json의 "deco"에 적은 것만 나온다. 시간은 자막처럼 녹취록 기준 초
const o={extrapolateLeft:'clamp',extrapolateRight:'clamp'},INK='#1d1030';
const pop=(f,a)=>f<a?0:spring({frame:f-a,fps:30,config:{damping:14,stiffness:170}});
const ends=b=>{const c=b.split(',');return[c[0],c[c.length-1]]};
const Grad=({id,w,brand})=>{const [a,b]=ends(brand);return <defs><linearGradient id={id} gradientUnits="userSpaceOnUse" x1="0" y1="0" x2={w} y2="0"><stop stopColor={a}/><stop offset="1" stopColor={b}/></linearGradient></defs>};
const line=d=>({pathLength:1,strokeDasharray:'1 1',strokeDashoffset:1-d});
// 24x24 선 아이콘. 새 아이콘은 같은 굵기의 선으로 더한다
export const ICON={
school:['M12 4 2 9l10 5 10-5-10-5Z','M6 11.3V16c0 1.4 2.7 3 6 3s6-1.6 6-3v-4.7','M22 9v6'],
home:['M3 11 12 3.5 21 11','M5.5 9.5V20h13V9.5','M12 17.2c-2-1.4-3.1-2.4-3.1-3.8a1.7 1.7 0 0 1 3.1-.9 1.7 1.7 0 0 1 3.1.9c0 1.4-1.1 2.4-3.1 3.8Z'],
flag:['M5 21.5V3','M5 4c4-2 7 2 14 0v9.5c-7 2-10-2-14 0'],
shop:['M4 10v10h16V10','M3 9.5 5 4h14l2 5.500a3 3 0 0 1-6 0 3 3 0 0 1-6 0 3 3 0 0 1-6 0Z','M9.5 20v-5.500h5V20'],
people:['M9 11.500a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7Z','M2.5 20c0-3.6 2.9-5.5 6.5-5.500s6.5 1.9 6.5 5.5','M16 4.800a3.5 3.5 0 0 1 0 6.4','M18 14.900c2.2.7 3.5 2.4 3.5 5.1'],
heart:['M12 20.500C6 16.3 3 13 3 9.200A4.7 4.7 0 0 1 12 7a4.7 4.7 0 0 1 9 2.200c0 3.8-3 7.1-9 11.300Z'],
book:['M12 6.500C9.5 4.8 6.5 4.3 3 4.500v14c3.5-.2 6.5.3 9 2 2.5-1.7 5.5-2.2 9-2v-14c-3.5-.2-6.5.3-9 2Z','M12 6.500v14'],
up:['M3 17.500 9 11.500l4 4 8-8.500','M15 7h6v6'],
trophy:['M7 4h10v5a5 5 0 0 1-10 0V4Z','M7 5.500H3.500c0 3 1.300 4.700 3.900 5','M17 5.500h3.500c0 3-1.300 4.700-3.900 5','M12 14v3.500','M8 20.500c0-1.800 1.600-3 4-3s4 1.200 4 3Z'],
exit:['M13 4H4.500v16H13','M10 12h11','M17 8l4 4-4 4'],
solo:['M12 11.500a3.750 3.750 0 1 0 0-7.500 3.750 3.750 0 0 0 0 7.500Z','M5 20.500c0-4 3-6 7-6s7 2 7 6'],
compass:['M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Z','M16 8l-2.400 5.600L8 16l2.400-5.600L16 8Z'],
scissors:['M6 9.250a2.750 2.750 0 1 0 0-5.500 2.750 2.750 0 0 0 0 5.500Z','M6 20.250a2.750 2.750 0 1 0 0-5.500 2.750 2.750 0 0 0 0 5.500Z','M8.300 8 20.500 18.500','M8.300 16 20.500 5.500'],
flame:['M12 21c-3.900 0-6.700-2.600-6.700-6.300 0-3 1.700-4.700 3.200-6.600C9.800 6.500 10.500 5 10.300 3c3.300 1.400 5.300 4 5.300 6.900 1-.4 1.500-1.100 1.700-2 1 1.600 1.600 3.700 1.600 5.900 0 4.500-2.800 7.200-6.900 7.200Z','M12 21c-1.700 0-2.800-1.200-2.800-2.800 0-1.700 1.400-2.600 2.800-4.500 1.400 1.900 2.800 2.800 2.800 4.500 0 1.600-1.100 2.800-2.800 2.800Z'],
sunrise:['M2.500 19.500h19','M6.500 19.500a5.500 5.500 0 0 1 11 0','M12 5.500v4','M4.600 9.600l2.600 2.600','M19.400 9.600l-2.600 2.600'],
sprout:['M12 21v-9','M12 14c0-4-2.600-6.300-7.700-6.300 0 4.400 2.700 6.700 7.700 6.300Z','M12 11c0-4 2.600-6.500 7.700-6.500 0 4.500-2.700 6.900-7.700 6.500Z']};
export const Underline=({f,brand})=><svg viewBox="0 0 600 44" preserveAspectRatio="none" style={{position:'absolute',left:'2%',bottom:-34,width:'100%',height:44,overflow:'visible'}} fill="none"><Grad id="ul" w={600} brand={brand}/><path d="M6 22C170 6 390 4 592 14 440 18 290 26 190 40" {...line(interpolate(f,[5,19],[0,1],o))} stroke="url(#ul)" strokeWidth="10" strokeLinecap="round" strokeLinejoin="round"/></svg>;
export const Deco=({f,segs,brand,BODY,bookAt,deco,V=1})=>{
if(!deco)return null;
const G=`linear-gradient(100deg,${brand})`,out=[];
const T=t=>{const s=segs.find(s=>t>=s.in-.001&&t<=s.out+.001);if(!s)throw new Error('그림 시간이 컷 밖: '+t);return Math.round(s.from+(t-s.in)*30/V)},on=(a,b)=>f>=a&&f<b;
const {tag,count,icons,fork,endBook}=deco;
// 시리즈 이름표: 첫 장면에만
let tagEnd=segs[0].n;for(const s of segs.slice(1)){if(!s.join)break;tagEnd+=s.n}
if(tag&&f<tagEnd)out.push(<div key="tag" style={{position:'absolute',top:170,left:0,right:0,textAlign:'center'}}><span style={{display:'inline-block',background:G,color:INK,fontFamily:'PreBold',fontSize:42,letterSpacing:-1,padding:'13px 32px 15px',borderRadius:60}}>{tag}</span></div>);
// 떠오른 책 모서리에 붙어 숫자가 올라가는 스티커 (cover 컷에서만)
const bk=segs.find(s=>s.cover);
if(count&&bk&&on(bk.from+8,bk.from+bk.n)){const a=bk.from+8,n=Math.round(interpolate(f,[a+2,a+26],[1,count.to],{...o})),[x,y,w]=bookAt(bk,f-bk.from);out.push(<div key="n" style={{position:'absolute',left:x+w*.745,top:y+w*.99,width:284,height:284,borderRadius:'50%',background:G,transform:`rotate(-8deg) scale(${pop(f,a)})`,display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center',color:INK,boxShadow:'0 14px 40px rgba(0,0,0,.45)'}}><div style={{fontFamily:'PreBlack',fontSize:120,letterSpacing:-6,lineHeight:1}}>{n}</div><div style={{fontFamily:'PreBold',fontSize:46,letterSpacing:-1,lineHeight:1.15}}>{count.label}</div></div>)}
// 말할 때마다 하나씩 켜는 아이콘 (한 묶음에 1~3개). icons는 묶음 하나 또는 묶음들의 배열. small = 얼굴이 화면 위쪽에 있을 때 쓰는 작은 크기
[].concat(icons||[]).forEach((icons,gi)=>{const st=icons.items.map(i=>T(i[0])),sm=icons.small;if(on(st[0],T(icons.until))){const cur=st.filter(s=>f>=s).length-1;out.push(<div key={'ic'+gi} style={{position:'absolute',top:sm?150:260,left:0,right:0,transform:sm?'scale(.74)':'none',transformOrigin:'50% 0',display:'flex',justifyContent:'center',gap:32}}>{icons.items.map(([,n,l],i)=>{const p=pop(f,st[i]),lit=i===cur;return <div key={i} style={{width:264,height:270,boxSizing:'border-box',borderRadius:44,background:'rgba(29,16,48,.9)',border:`5px solid ${lit?ends(brand)[0]:'rgba(255,255,255,.3)'}`,opacity:Math.min(1,p),transform:`scale(${.7+.3*p})`,display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center',gap:12,color:'#fff',fontFamily:'PreBold',fontSize:48,letterSpacing:-1.5}}><svg width="134" height="134" viewBox="0 0 24 24" fill="none" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><Grad id={`g${gi}_${i}`} w={24} brand={brand}/>{ICON[n].map((d,k)=><path key={k} d={d} {...line(interpolate(f,[st[i],st[i]+14],[0,1],o))} stroke={lit?`url(#g${gi}_${i})`:'#fff'}/>)}</svg>{l}</div>})}</div>)}});
// 길이 둘로 갈라지는 선: 자막 바로 위
if(fork){const a=T(fork[0]),b=T(fork[1]);if(on(a,b)){const d=line(interpolate(f,[a,a+13],[.12,1],o)),q=interpolate(f,[a+11,a+15],[0,1],o);out.push(<svg key="fk" width="660" height="293" viewBox="0 0 1080 480" style={{position:'absolute',left:210,top:1065,filter:'drop-shadow(0 3px 10px rgba(0,0,0,.8))'}} fill="none" strokeLinecap="round" strokeLinejoin="round" strokeWidth="26"><Grad id="fk" w={900} brand={brand}/><path d="M160 250H420C560 250 560 390 700 390H850" {...d} stroke="#fff"/><path d="M160 250H420C560 250 560 110 700 110H850" {...d} stroke="url(#fk)"/><path opacity={q} d="M815 352 855 390 815 428" stroke="#fff"/><path opacity={q} d="M815 72 855 110 815 148" stroke="url(#fk)"/><circle cx="160" cy="250" r="28" fill={ends(brand)[0]}/></svg>)}}
// 마무리 문장 위의 책 (public/cover.jpg)
if(endBook&&f>=BODY+4){const p=pop(f,BODY+4);out.push(<Img key="bk" src={staticFile('cover.jpg')} style={{position:'absolute',left:395,top:215,width:290,borderRadius:6,opacity:Math.min(1,p),transform:`translateY(${(1-p)*60}px) rotate(-4deg)`,boxShadow:'0 24px 60px rgba(0,0,0,.7)'}}/>)}
return <>{out}</>};
