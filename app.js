
(()=>{'use strict';
const W=720,H=1280,PIXEL_SCALE=3,TAU=Math.PI*2,c=document.getElementById('tree'),g=c.getContext('2d',{alpha:false});
c.width=W*PIXEL_SCALE;c.height=H*PIXEL_SCALE;g.setTransform(PIXEL_SCALE,0,0,PIXEL_SCALE,0,0);g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';
const capture=new URLSearchParams(location.search).has('capture');if(capture)document.body.classList.add('capture');
let seed=251225;function rnd(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}function mix(a,b,v){return a+(b-a)*v}
const flakes=Array.from({length:105},()=>({x:rnd()*W,y:rnd()*H,r:.55+rnd()*1.7,a:.12+rnd()*.48,p:rnd()*TAU,d:6+rnd()*18}));
const stars=Array.from({length:70},()=>({x:24+rnd()*(W-48),y:40+rnd()*1010,r:.35+rnd()*.75,p:rnd()*TAU}));
const points=[];
for(let i=0;i<4100;i++){
 let u=.028+rnd()*.972,th=rnd()*TAU;let tier=(u*9)%1;
 let r=238*Math.pow(u,.91)*(.76+.24*tier)*Math.sqrt(.12+.88*rnd());
 points.push({x:Math.cos(th)*r,z:Math.sin(th)*r,y:355+u*625,s:.48+rnd()*1.05,p:rnd()*TAU,k:rnd(),kind:0});
}
// Individual branch tips create the broken silhouette of a fir tree.
for(let level=1;level<=10;level++){
 let u=level/10;for(let arm=0;arm<17;arm++){let th=arm*TAU/17+level*.53;for(let j=0;j<21;j++){
 let d=j/20,r=u*232*d,y=355+u*622-22*Math.sin(d*Math.PI)+rnd()*5;
 points.push({x:Math.cos(th)*r,z:Math.sin(th)*r,y,s:.48+rnd()*.65,p:rnd()*TAU,k:.22+rnd()*.5,kind:0});
 }}
}
// A continuous ribbon of warm fairy lights winds around the tree.
for(let i=0;i<950;i++){
 let u=i/949,th=u*TAU*5.25+.65,r=239*Math.pow(u,.93)+3;
 points.push({x:Math.cos(th)*r,z:Math.sin(th)*r,y:355+u*626,s:.85+rnd()*.8,p:rnd()*TAU,k:.94,kind:1});
}
for(let i=0;i<63;i++){
 let u=.13+rnd()*.87,th=rnd()*TAU,r=232*Math.pow(u,.92)*(.86+.13*rnd());
 points.push({x:Math.cos(th)*r,z:Math.sin(th)*r,y:355+u*625,s:2+rnd()*1.7,p:rnd()*TAU,k:rnd(),kind:2});
}
const dust=Array.from({length:140},()=>({a:rnd()*TAU,r:Math.sqrt(rnd())*285,p:rnd()*TAU,s:.5+rnd()*1.3}));
const bursts=[];
const sprites={};function sprite(rgb){if(sprites[rgb])return sprites[rgb];const v=document.createElement('canvas');v.width=v.height=64*PIXEL_SCALE;let q=v.getContext('2d');q.scale(PIXEL_SCALE,PIXEL_SCALE);let d=q.createRadialGradient(32,32,0,32,32,32);d.addColorStop(0,`rgba(${rgb},.95)`);d.addColorStop(.1,`rgba(${rgb},.8)`);d.addColorStop(.35,`rgba(${rgb},.17)`);d.addColorStop(1,`rgba(${rgb},0)`);q.fillStyle=d;q.fillRect(0,0,64,64);return sprites[rgb]=v}
const warm=sprite('255,210,122'),white=sprite('255,245,210'),teal=sprite('133,211,193');
function glow(x,y,size,alpha,img=warm){g.globalAlpha=alpha;g.drawImage(img,x-size,y-size,size*2,size*2);g.globalAlpha=1}
function star(x,y,r,t){
 glow(x,y,r*4.8,.42+.12*Math.sin(t*TAU/12),warm);
 g.save();g.translate(x,y);g.rotate(.035*Math.sin(t*TAU/12));g.beginPath();for(let j=0;j<10;j++){let a=-Math.PI/2+j*Math.PI/5,rr=j%2?r*.43:r;let x=Math.cos(a)*rr,y=Math.sin(a)*rr;j?g.lineTo(x,y):g.moveTo(x,y)}g.closePath();let gd=g.createLinearGradient(-r,-r,r,r);gd.addColorStop(0,'#fff8db');gd.addColorStop(.42,'#ffdfa0');gd.addColorStop(1,'#bf893c');g.fillStyle=gd;g.fill();g.strokeStyle='#fff6d4';g.lineWidth=.8;g.stroke();g.restore();
}
function twinkle(x,y,size,a){g.globalAlpha=a;g.strokeStyle='#fff0c9';g.lineWidth=.7;g.beginPath();g.moveTo(x-size,y);g.lineTo(x+size,y);g.moveTo(x,y-size*1.65);g.lineTo(x,y+size*1.65);g.stroke();g.globalAlpha=1}
function spaced(text,y,size,color,gap){g.font=`${size}px Georgia,serif`;const a=[...text],width=a.reduce((s,ch)=>s+g.measureText(ch).width,0)+(a.length-1)*gap;let x=(W-width)/2;g.fillStyle=color;g.textAlign='left';a.forEach(ch=>{g.fillText(ch,x,y);x+=g.measureText(ch).width+gap})}
const bg=document.createElement('canvas');bg.width=W*PIXEL_SCALE;bg.height=H*PIXEL_SCALE;let b=bg.getContext('2d');b.scale(PIXEL_SCALE,PIXEL_SCALE);let base=b.createLinearGradient(0,0,0,H);base.addColorStop(0,'#040a13');base.addColorStop(.6,'#081520');base.addColorStop(1,'#040b13');b.fillStyle=base;b.fillRect(0,0,W,H);let halo=b.createRadialGradient(360,690,15,360,690,510);halo.addColorStop(0,'rgba(35,65,59,.5)');halo.addColorStop(.55,'rgba(19,44,43,.2)');halo.addColorStop(1,'rgba(2,9,17,0)');b.fillStyle=halo;b.fillRect(0,0,W,H);
// Native transparent character art; all assets are served with this page.
const art=Array.from({length:4},()=>new Image());
const artReady=Promise.all(art.map((img,i)=>new Promise(resolve=>{
 img.onload=()=>resolve(true);
 img.onerror=()=>{if(img.src.endsWith('.webp'))img.src='assets/nailong_'+(i+1)+'.png';else resolve(false)};
 img.src='assets/nailong_'+(i+1)+'.webp';
})));
window.christmasAssetsReady=artReady;
const ornaments=[];
const rows=[{y:506,x:[360],w:63},{y:597,x:[298,360,422],w:54},{y:688,x:[251,324,397,470],w:56},{y:779,x:[222,291,360,429,498],w:56},{y:870,x:[186,255,324,393,462,531],w:56},{y:961,x:[162,228,294,360,426,492,558],w:56}];
rows.forEach((row,ri)=>row.x.forEach((x,ci)=>ornaments.push({x,y:row.y+(ci%2?4:-3),w:row.w,art:(ri+ci)%4,p:ri*1.17+ci*1.51,phase:ri*.8+ci*.5})));
const hitboxes=[];
function drawNailongOrnaments(t){
 hitboxes.length=0;
 ornaments.forEach(o=>{
  const img=art[o.art];if(!img.complete||!img.naturalWidth)return;
  const width=Math.min(o.w,88*img.naturalWidth/img.naturalHeight),height=width*img.naturalHeight/img.naturalWidth;
  const wave=Math.sin(t*TAU/12+o.p),x=o.x+wave*2.7,y=o.y+Math.sin(t*TAU/6+o.phase)*1.7;
  g.strokeStyle='rgba(236,204,131,.78)';g.lineWidth=.8;g.beginPath();g.moveTo(o.x,o.y-height/2-17);g.lineTo(x,y-height/2+2);g.stroke();
  g.fillStyle='#f6d992';g.beginPath();g.arc(o.x,o.y-height/2-17,1.6,0,TAU);g.fill();
  g.save();g.translate(x,y);g.rotate(wave*.045);
  g.shadowColor='rgba(0,5,10,.6)';g.shadowBlur=3*PIXEL_SCALE;g.shadowOffsetY=2*PIXEL_SCALE;
  g.drawImage(img,-width/2,-height/2,width,height);g.restore();
  hitboxes.push({x,y,w:width,h:height});
 });
}
function render(t){
 g.drawImage(bg,0,0,W,H);const phase=t*TAU/12,rot=phase;
 for(const s of stars){let a=.15+.25*(.5+.5*Math.sin(phase+s.p));g.fillStyle=`rgba(206,226,235,${a})`;g.beginPath();g.arc(s.x,s.y,s.r,0,TAU);g.fill()}
 // Hairline frame and restrained editorial lettering.
 g.strokeStyle='rgba(203,171,112,.22)';g.lineWidth=.7;g.strokeRect(28.5,29.5,663,1221);
 for(const x of [28,692])for(const y of [30,1250]){g.fillStyle='#a88d59';g.beginPath();g.arc(x,y,1.7,0,TAU);g.fill()}
 spaced('A TREE FULL OF LITTLE JOYS',104,14,'#b19d78',3.6);
 g.textAlign='center';g.font='italic 65px "Bitstream Charter",Georgia,serif';let tg=g.createLinearGradient(0,140,0,210);tg.addColorStop(0,'#fff3d6');tg.addColorStop(1,'#d4ac68');g.fillStyle=tg;g.fillText('Merry Christmas',360,186);
 g.fillStyle='#aab5b7';g.font='21px "Noto Serif CJK SC","Songti SC",serif';g.fillText('满树奶龙，满满快乐',360,237);
 g.strokeStyle='rgba(211,180,120,.35)';g.beginPath();g.moveTo(282,271);g.lineTo(343,271);g.moveTo(377,271);g.lineTo(438,271);g.stroke();g.save();g.translate(360,271);g.rotate(Math.PI/4);g.fillStyle='#d9ba7e';g.fillRect(-2,-2,4,4);g.restore();
 // The tree floats over a delicate pool of reflected light.
 g.save();g.translate(360,1013);g.scale(1,.18);let floor=g.createRadialGradient(0,0,0,0,0,310);floor.addColorStop(0,'rgba(209,166,82,.19)');floor.addColorStop(.4,'rgba(159,123,55,.09)');floor.addColorStop(1,'rgba(160,130,60,0)');g.fillStyle=floor;g.beginPath();g.arc(0,0,310,0,TAU);g.fill();g.restore();
 g.strokeStyle='rgba(197,164,96,.13)';g.lineWidth=.8;g.beginPath();g.ellipse(360,1014,273,40,0,0,TAU);g.stroke();
 for(const p of dust){let a=p.a+Math.sin(rot)*.15,x=360+Math.cos(a)*p.r,y=1015+Math.sin(a)*p.r*.16;glow(x,y,p.s*2.9,.22+.18*Math.sin(phase+p.p),warm)}
 for(let j=0;j<40;j++){glow(360+Math.sin(j*2.1)*6,953+j*1.3,2.3,.45,warm)}
 const sr=Math.sin(rot),cr=Math.cos(rot);let sorted=points.map(p=>{let x=p.x*cr+p.z*sr,z=-p.x*sr+p.z*cr;return {...p,xx:360+x,yy:p.y-z*.16,zz:z}}).sort((a,b)=>a.zz-b.zz);
 for(const p of sorted){
  const depth=.43+.57*(p.zz+245)/490,pulse=.72+.28*Math.sin(phase*2+p.p);
  if(p.kind===0){let a=(.23+.53*depth)*pulse;g.fillStyle=p.k<.27?`rgba(139,178,156,${a*.72})`:p.k<.72?`rgba(220,187,115,${a})`:`rgba(255,226,162,${a})`;g.beginPath();g.arc(p.xx,p.yy,p.s*(.73+.27*depth),0,TAU);g.fill();if(p.k>.985)glow(p.xx,p.yy,6,.35*pulse)}
  else if(p.kind===1){glow(p.xx,p.yy,p.s*3.6,depth*.32,warm);g.fillStyle=`rgba(255,225,161,${depth*.88})`;g.beginPath();g.arc(p.xx,p.yy,p.s*.7,0,TAU);g.fill()}
  else{let alpha=(.45+.55*depth)*(.7+.3*Math.sin(phase*2+p.p));glow(p.xx,p.yy,p.s*5.5,alpha,p.k<.2?teal:warm);g.fillStyle=p.k<.2?'#c3f0df':'#fff4cb';g.globalAlpha=alpha;g.beginPath();g.arc(p.xx,p.yy,p.s*.75,0,TAU);g.fill();g.globalAlpha=1;if(Math.sin(phase*2+p.p)>.86)twinkle(p.xx,p.yy,p.s*2.2,(Math.sin(phase*2+p.p)-.86)*5)}
 }
 star(360,337,29,t);twinkle(360,337,37,.33+.15*Math.sin(phase));
 drawNailongOrnaments(t);
 // Snow follows a 12 second cycle, matching the rotation seamlessly.
 for(const f of flakes){let y=(f.y+t*H/12)%H,x=f.x+f.d*Math.sin(phase+f.p);g.fillStyle=`rgba(226,239,243,${f.a})`;g.beginPath();g.arc(x,y,f.r,0,TAU);g.fill();if(f.r>1.8)glow(x,y,f.r*3.4,.08,white)}
 for(let i=bursts.length-1;i>=0;i--){let e=bursts[i],life=t-e.t;if(life>2.4){bursts.splice(i,1);continue}for(let j=0;j<32;j++){let a=j*TAU/32,rr=life*(35+((j*13)%29));glow(e.x+Math.cos(a)*rr,e.y+Math.sin(a)*rr+life*life*13,4,(1-life/2.4)*.9,white)}}
 g.textAlign='center';g.fillStyle='#eed9ad';g.font='31px "Noto Serif CJK SC","Songti SC",serif';g.fillText('愿你平安喜乐，岁岁有光',360,1114);
 spaced('M A Y  Y O U R  W I S H E S  S P A R K L E',1160,11,'#9d927c',.7);
 g.fillStyle='#7a888e';g.font='13px Georgia,serif';g.fillText('✦',360,1200);
}
window.renderFrame=render;window.christmasScene={width:W*PIXEL_SCALE,height:H*PIXEL_SCALE,logicalWidth:W,logicalHeight:H,pixelScale:PIXEL_SCALE,duration:12};
let start=performance.now(),currentTime=0,lastFrame=-1000;
const reduceMotion=matchMedia('(prefers-reduced-motion: reduce)').matches;
function loop(now){
 if(now-lastFrame>=1000/30&&!document.hidden){currentTime=(now-start)/1000;render(reduceMotion?currentTime*.55:currentTime);lastFrame=now}
 requestAnimationFrame(loop);
}
if(!capture)requestAnimationFrame(loop);else render(0);
artReady.then(()=>{render(currentTime);document.getElementById('loading').classList.add('done')});
window.installChristmasViewport(c,document.getElementById('stage'));
let toastTimer;
function toast(message){const n=document.getElementById('toast');n.textContent=message;n.classList.add('shown');clearTimeout(toastTimer);toastTimer=setTimeout(()=>n.classList.remove('shown'),3800)}
const wishes=['奶龙把快乐送给你！','愿你今天也被温柔以待。','圣诞快乐，平安喜乐！','所有美好，都在悄悄靠近。','收下一整棵树的好运吧！'];
c.addEventListener('pointerdown',e=>{
 const r=c.getBoundingClientRect();if(!r.width||!r.height)return;
 const x=(e.clientX-r.left)*W/r.width,y=(e.clientY-r.top)*H/r.height;
 bursts.push({x,y,t:reduceMotion?currentTime*.55:currentTime});
 if(hitboxes.some(b=>Math.abs(x-b.x)<b.w*.6&&Math.abs(y-b.y)<b.h*.6))toast(wishes[Math.floor(Math.random()*wishes.length)]);
});
document.getElementById('wish').addEventListener('click',()=>{
 for(let i=0;i<6;i++)bursts.push({x:150+Math.random()*420,y:390+Math.random()*550,t:reduceMotion?currentTime*.55:currentTime});
 toast('愿你所愿，皆有回响。');
});
const share=document.getElementById('share');
share.addEventListener('click',async()=>{
 const url=location.origin+location.pathname;
 if(navigator.share){try{await navigator.share({title:'送你一棵挂满奶龙的圣诞树',text:'愿你平安喜乐，岁岁有光。',url});return}catch(e){if(e.name==='AbortError')return}}
 try{await navigator.clipboard.writeText(url);toast('链接已复制，去微信发给喜欢的人吧。')}
 catch(e){const sheet=document.getElementById('share-sheet'),input=document.getElementById('share-url');input.value=url;sheet.hidden=false;input.focus();input.select()}
});
document.getElementById('close-share').addEventListener('click',()=>document.getElementById('share-sheet').hidden=true);
let ctx,music=false,timer;const button=document.getElementById('music');
function note(freq,t,duration,amp){let o=ctx.createOscillator(),gain=ctx.createGain();o.type='sine';o.frequency.value=freq;gain.gain.setValueAtTime(0,t);gain.gain.linearRampToValueAtTime(amp,t+.012);gain.gain.exponentialRampToValueAtTime(.0001,t+duration);o.connect(gain);gain.connect(ctx.destination);o.start(t);o.stop(t+duration+.05)}
function phrase(){if(!music)return;let at=ctx.currentTime+.04;const melody=[76,79,83,81,79,76,74,71,72,76,79,83,81,79,76,74];melody.forEach((m,i)=>note(440*Math.pow(2,(m-69)/12),at+i*.75,1.6,.095));[48,53,57,55].forEach((m,i)=>[0,4,7].forEach(k=>note(440*Math.pow(2,(m+k-69)/12),at+i*3,2.8,.025)));timer=setTimeout(phrase,12000)}
button.addEventListener('click',async()=>{button.disabled=true;try{if(!ctx)ctx=new(window.AudioContext||window.webkitAudioContext)();if(!music){await ctx.resume();music=true;button.textContent='♫ 音乐开';button.setAttribute('aria-pressed','true');phrase()}else{music=false;clearTimeout(timer);await ctx.close();ctx=null;button.textContent='♫ 音乐';button.setAttribute('aria-pressed','false')}}catch(e){music=false;toast('轻点音乐按钮即可开启铃声。')}finally{button.disabled=false}});
})();
