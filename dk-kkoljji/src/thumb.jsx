import React from 'react';import {registerRoot,Composition,AbsoluteFill,Img,staticFile,delayRender,continueRender} from 'remotion';
const h=delayRender('fonts');Promise.all([['Pretendard-Bold.otf','700'],['Pretendard-Black.otf','900']].map(([f,w])=>new FontFace('P',`url(${staticFile('fonts/'+f)})`,{weight:w}).load().then(x=>document.fonts.add(x)))).then(()=>continueRender(h));
const G='linear-gradient(100deg,#FF7AC0,#B48CFF)';
const W=({t})=>t.split(/(\{[^}]*\})/).filter(Boolean).map((p,i)=>p[0]==='{'?<span key={i} style={{backgroundImage:G,WebkitBackgroundClip:'text',backgroundClip:'text',color:'transparent',textShadow:'none',filter:'drop-shadow(0 3px 8px rgba(0,0,0,.55))',paddingRight:'.08em',marginRight:'-.08em'}}>{p.slice(1,-1)}</span>:p);
const T=({img,tag,lines,top=1130})=>{return <AbsoluteFill style={{background:'linear-gradient(#3A519F,#4A64B4 20%)',fontFamily:'P'}}>
<Img src={staticFile(img)} style={{position:'absolute',width:1080,height:1920,filter:'brightness(1.06) contrast(1.04)'}}/>
{/* 이 편의 장치: 영상에 나오는 달력의 첫 장. 숫자는 강의에서 한 말 */}
<div style={{position:'absolute',left:58,top:350,width:410,height:520,transform:'rotate(-5deg) scale(.93)',transformOrigin:'0 0',filter:'drop-shadow(0 20px 28px rgba(20,16,40,.45))'}}>
{[2,1].map(k=><div key={k} style={{position:'absolute',left:k*4,top:40+k*7,width:410,height:470,background:'#e9e1cf',borderRadius:'2px 2px 8px 8px',boxShadow:'inset 0 0 0 1px rgba(90,70,40,.25)'}}/>)}
<div style={{position:'absolute',left:0,top:40,width:410,height:470,background:'#fbf7ee',borderRadius:'2px 2px 8px 8px',color:'#23201d',textAlign:'center',fontWeight:900,letterSpacing:'-.05em',whiteSpace:'pre'}}><div style={{fontSize:92,lineHeight:1,marginTop:44}}>첫 달 매출</div><div style={{fontSize:212,lineHeight:1,marginTop:28,color:'#e2382c'}}>130</div><div style={{fontSize:76,lineHeight:1,marginTop:10}}>만 원</div></div>
<div style={{position:'absolute',left:-9,top:0,width:428,height:52,borderRadius:8,background:'linear-gradient(#f0584a,#c9271d 55%,#9e1a13)'}}/></div>
<div style={{position:'absolute',left:0,right:0,bottom:0,height:980,background:'linear-gradient(rgba(42,22,61,0),rgba(42,22,61,.62) 34%,rgba(36,18,58,.86) 70%,rgba(30,15,48,.9))'}}/>
<div style={{position:'absolute',left:64,top,color:'#fff',fontWeight:900,letterSpacing:'-.045em',lineHeight:1.12,whiteSpace:'pre',textShadow:'0 4px 18px rgba(0,0,0,.5)'}}>
<div style={{display:'inline-block',fontWeight:700,fontSize:44,letterSpacing:'-.02em',lineHeight:1,padding:'17px 28px 18px',borderRadius:99,background:G,color:'#221033',textShadow:'none',marginBottom:28}}>{tag}</div>
{lines.map(([s,t],i)=><div key={i} style={{fontSize:s}}><W t={t}/></div>)}</div></AbsoluteFill>};
// 3프레임 = 유튜브용 영상 끝에 붙이는 0.1초(사용자가 정함)
registerRoot(()=><Composition id="T" component={T} fps={30} durationInFrames={3} width={1080} height={1920} defaultProps={{img:'scene.png',tag:'',lines:[]}}/>);
