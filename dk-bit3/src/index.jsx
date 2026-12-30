import React from 'react';
import {AbsoluteFill,Audio,Composition,Easing,Freeze,Img,OffthreadVideo,Sequence,continueRender,delayRender,interpolate,registerRoot,staticFile,useCurrentFrame} from 'remotion';
import edl from '../edl.json';
import {Broll,DROP,Deco,Ext,Shade,Title,Underline} from './deco.jsx';
import {Art} from './art.jsx'; // 이 편만의 그림
const FPS=edl.fps,V=edl.speed||1,TITLE=(edl.deco||{}).title; // speed = 말 속도. 시간은 원래 속도의 녹취록 초로 적는다
if(typeof document!=='undefined')for(const w of ['Bold','Black']){const h=delayRender(w);new FontFace('Pre'+w,`url(${staticFile(`fonts/Pretendard-${w}.otf`)})`).load().then(f=>{document.fonts.add(f);continueRender(h)})}
let at=0;const segs=edl.segments.map(s=>{const n=Math.round((s.out-s.in)*FPS/V);const o={...s,from:at,n};at+=n;return o});
const T=t=>{const s=segs.find(s=>t>=s.in-.001&&t<=s.out+.001);if(!s)throw new Error('그림 시간이 컷 밖: '+t);return Math.round(s.from+(t-s.in)*FPS/V)}; // 녹취록 초 → 완성본 프레임
const BODY=at,HOLD=Math.round(edl.endHold*FPS);
// 자막은 원본 시간으로 적고 여기서 완성본 시간으로 바꾼다
const caps=edl.captions.map(([a,b,text])=>{const s=segs.find(s=>a>=s.in-.001&&a<s.out);const to=segs.find(s=>b>s.in&&b<=s.out+.001);if(!s||!to)throw new Error('자막이 컷 밖: '+text);return{text,from:Math.round(s.from+(a-s.in)*FPS/V),end:Math.min(to.from+to.n,Math.round(to.from+(b-to.in)*FPS/V))}});
// 줄 앞 "# " = 큰 글씨, "## " = 첫 장면용 아주 큰 글씨, {단어} = 브랜드 색, {_단어} = 브랜드 색 + 손글씨 밑줄
const SIZE=[{fontSize:66,fontFamily:'PreBold',letterSpacing:-1.5,lineHeight:1.28},{fontSize:124,fontFamily:'PreBlack',letterSpacing:-5,wordSpacing:10,lineHeight:1.14},{fontSize:176,fontFamily:'PreBlack',letterSpacing:-9,wordSpacing:14,lineHeight:1.12}];
const shadow='0 2px 5px rgba(0,0,0,.55), 0 0 22px rgba(0,0,0,.55)';
// brand가 색 하나면 단색, 쉼표로 이은 두세 색이면 왼쪽에서 오른쪽으로 번지는 그라데이션
const paint=b=>!b.includes(',')?{color:b}:{backgroundImage:`linear-gradient(100deg,${b})`,WebkitBackgroundClip:'text',backgroundClip:'text',color:'transparent',textShadow:'none',filter:'drop-shadow(0 2px 4px rgba(0,0,0,.55)) drop-shadow(0 0 12px rgba(0,0,0,.45))',paddingRight:'.08em',marginRight:'-.08em'};
const Words=({t,brand})=>{const f=useCurrentFrame();return t.split(/(\{[^}]*\})/).filter(Boolean).map((p,i)=>p.startsWith('{_')?<span key={i} style={{position:'relative',display:'inline-block'}}><span style={paint(brand)}>{p.slice(2,-1)}</span><Underline f={f} brand={brand}/></span>:p[0]==='{'?<span key={i} style={paint(brand)}>{p.slice(1,-1)}</span>:p)};
const Num=({n,brand})=><span style={{display:'inline-flex',alignItems:'center',justifyContent:'center',width:88,height:88,borderRadius:'50%',background:`linear-gradient(100deg,${brand})`,color:'#1d1030',fontFamily:'PreBlack',fontSize:60,letterSpacing:0,lineHeight:1,textShadow:'none',marginRight:20,verticalAlign:'1px',boxShadow:'0 4px 16px rgba(0,0,0,.4)'}}>{n}</span>;
const Cap=({text:raw,brand})=>{const m=raw.match(/^([0-9?])\) /),text=m?raw.slice(3):raw;return <div style={{position:'absolute',left:30,right:30,bottom:400,textAlign:'center',whiteSpace:'pre',color:'#fff',textShadow:shadow}}>{text.split('\n').map((l,i)=>{const k=l.startsWith('## ')?2:l.startsWith('# ')?1:0;return <div key={i} style={SIZE[k]}>{m&&i===0?<Num n={m[1]} brand={brand}/>:null}<Words t={k?l.slice(k+1):l} brand={brand}/></div>})}</div>};
// push = 컷이 흐르는 동안 천천히 다가간다. cover = 슬라이드 속 책 표지가 떠올라 커진다 (public/cover.jpg, 시작 위치는 coverFrom=[왼쪽,위,너비])
const bookAt=(s,f)=>{const o={extrapolateLeft:'clamp',extrapolateRight:'clamp'},[x0,y0,w0]=s.coverFrom||[268,545,545],p=interpolate(f,[4,22],[0,1],{...o,easing:Easing.out(Easing.cubic)}),q=interpolate(f,[22,s.n-1],[0,1],o);const [x1,y1,w1]=TITLE?[260,292,560]:[160,150,760],k=w1/760;return[x0+(x1-x0)*p-22*k*q,y0+(y1-y0)*p-34*k*q*(TITLE?.3:1),w0+(w1-w0)*p+44*k*q,p]};
const Up=({children})=>TITLE?<><Ext>{children}</Ext></>:children; // 제목이 있으면 강의 화면을 위까지 잇는다
const Dim=()=>TITLE?<Shade y={-DROP}/>:null; // 그림과 떠오르는 책보다 아래에 둔다
const Shot=({s})=>{const f=useCurrentFrame(),o={extrapolateLeft:'clamp',extrapolateRight:'clamp'};const z=interpolate(f,[0,s.n-1],[1,s.push||1],o);const v=<OffthreadVideo muted src={staticFile(`clips/${s.id}.mp4`)} style={s.blur?{filter:`blur(${s.blur}px) brightness(.62)`,transform:'scale(1.08)'}:undefined}/>;
if(!s.cover)return <AbsoluteFill><AbsoluteFill style={{transform:`scale(${z})`,transformOrigin:'50% 34%'}}><Up>{v}</Up></AbsoluteFill><Dim/></AbsoluteFill>;
const [x,y,w,p]=bookAt(s,f);
return <AbsoluteFill><Up>{v}</Up><Dim/><AbsoluteFill style={{top:TITLE?-DROP:0,background:`rgba(0,0,0,${.5*p})`}}/><Img src={staticFile('cover.jpg')} style={{position:'absolute',left:x,top:y,width:w,opacity:interpolate(f,[1,6],[0,1],o),borderRadius:6,boxShadow:`0 ${30*p}px ${80*p}px rgba(0,0,0,.6)`}}/></AbsoluteFill>};
// 시기 표시: edl.json의 "labels": [[첫 컷 id, 마지막 컷 id, "글자"]]. 시리즈 이름표가 나오는 첫 컷에는 겹쳐 쓰지 않는다
const labs=(edl.labels||[]).map(([a,b,text,till])=>{const p=segs.find(s=>s.id===a),q=segs.find(s=>s.id===b);if(!p||!q)throw new Error('시기 표시의 컷이 없음: '+text);const end=till?T(till):q.from+q.n,ic=[].concat(edl.deco&&edl.deco.icons||[]).map(g=>{const t=g.items[0][0],s=segs.find(s=>t>=s.in-.001&&t<=s.out+.001);return Math.round(s.from+(t-s.in)*FPS/V)}).filter(x=>x>p.from+20&&x<end);return{text,from:p.from,n:Math.min(end,...ic)-p.from}}); // 아이콘이 나오면 시기 표시는 자리를 비킨다
const Lab=({text})=>{const f=useCurrentFrame();return <div style={{position:'absolute',top:TITLE?396:236,left:0,right:0,textAlign:'center',opacity:interpolate(f,[0,8],[0,1],{extrapolateRight:'clamp'})}}><span style={{display:'inline-block',padding:'14px 38px 16px',borderRadius:60,background:'rgba(0,0,0,.62)',color:'#fff',fontFamily:'PreBold',fontSize:50,letterSpacing:-1}}>{text}</span></div>};
const Main=({brand=edl.brand,ending=edl.ending})=>{const f=useCurrentFrame();const last=segs[segs.length-1];const o={extrapolateLeft:'clamp',extrapolateRight:'clamp'};
return <AbsoluteFill style={{background:'#000'}}>
<AbsoluteFill style={{transform:TITLE?`translateY(${DROP}px)`:undefined,filter:'contrast(1.07) saturate(1.1)'}}>
{segs.map(s=><Sequence key={s.id} from={s.from} durationInFrames={s.n}><Shot s={s}/></Sequence>)}
<Sequence from={BODY} durationInFrames={HOLD}><Freeze frame={last.n-1}><Up><OffthreadVideo muted src={staticFile(`clips/${last.id}.mp4`)}/></Up></Freeze><Dim/></Sequence></AbsoluteFill>
<Broll f={f} segs={segs} brand={brand} deco={edl.deco} V={V}/>
<AbsoluteFill style={{background:'linear-gradient(rgba(0,0,0,0) 57%,rgba(0,0,0,.4) 67%,rgba(0,0,0,.42) 79%,rgba(0,0,0,.2) 100%)'}}/>
<Art f={f} T={T} segs={segs} brand={brand} BODY={BODY} V={V}/>
{/* 그림이 화면을 채워도 제목이 가려지지 않게 그림 위에 둔다 */}
{TITLE?<Title f={f} title={TITLE} brand={brand} BODY={BODY}/>:null}
{caps.map((c,i)=><Sequence key={i} from={c.from} durationInFrames={Math.max(1,c.end-c.from)}><Cap text={c.text} brand={brand}/></Sequence>)}
{labs.map((l,i)=><Sequence key={'l'+i} from={l.from} durationInFrames={l.n}><Lab text={l.text}/></Sequence>)}
<AbsoluteFill style={{background:`rgba(0,0,0,${interpolate(f,[BODY,BODY+10],[0,.66],o)})`}}/>
{f>=BODY?<AbsoluteFill style={{justifyContent:'center',alignItems:'center',color:'#fff',opacity:interpolate(f,[BODY,BODY+12],[0,1],o)}}><div style={{whiteSpace:'pre',textAlign:'center'}}>{ending.split('\n').map((l,i)=>{const k=l.startsWith('# ')?1:l.startsWith('- ')?0:2;return <div key={i} style={SIZE[k]}><Words t={k<2?l.slice(2):l} brand={brand}/></div>})}</div></AbsoluteFill>:null}
<Deco f={f} segs={segs} brand={brand} BODY={BODY} bookAt={bookAt} deco={edl.deco} V={V}/>
<Audio src={staticFile('voice.wav')}/></AbsoluteFill>};
registerRoot(()=><Composition id="Leader" component={Main} width={1080} height={1920} fps={FPS} durationInFrames={BODY+HOLD} defaultProps={{brand:edl.brand,ending:edl.ending}}/>);
