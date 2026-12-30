// 여러 장면을 브라우저 하나로 빠르게 뽑는다: node qa/stills.mjs 프로젝트 폴더 배율 프레임...
import {createRequire} from 'module';import path from 'path';
const [,,proj,dir,scale,br,...fr]=process.argv,q=createRequire(path.resolve(proj,'x.js'));
const {selectComposition,renderStill,openBrowser}=q('@remotion/renderer');
const serveUrl=path.resolve(proj,'build'),b=await openBrowser('chrome',{browserExecutable:br});
const composition=await selectComposition({serveUrl,id:'Leader',puppeteerInstance:b,browserExecutable:br});const Q=[...fr];
await Promise.all([0,1,2,3].map(async()=>{for(let f;(f=Q.shift())!==undefined;)await renderStill({serveUrl,composition,frame:+f,scale:+scale,output:path.resolve(dir,f.padStart(4,'0')+'.png'),puppeteerInstance:b,browserExecutable:br})}));
await b.close({silent:true});
