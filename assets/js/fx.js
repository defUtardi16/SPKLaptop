/* Efek bersama untuk semua halaman: menu, scroll halus, kursor, tombol magnet,
   transisi halaman, judul per kata, progress bar, marquee reaktif, kartu miring */
(()=>{
"use strict";
const RMx=matchMedia("(prefers-reduced-motion: reduce)").matches;
const fine=matchMedia("(hover:hover) and (pointer:fine)").matches;
const q=(s,r=document)=>r.querySelector(s),qa=(s,r=document)=>[...r.querySelectorAll(s)];
const clamp=(x,a,b)=>Math.min(Math.max(x,a),b);
const smoothOn=fine&&!RMx;
if(smoothOn)document.documentElement.classList.add("lenis");

/* ---------- Scroll halus (roda mouse) ---------- */
let target=scrollY,cur=scrollY,running=false,locked=false;
const maxY=()=>document.documentElement.scrollHeight-innerHeight;
function run(){cur+=(target-cur)*.1;if(Math.abs(target-cur)<.4){cur=target;running=false}
  scrollTo(0,cur);if(running)requestAnimationFrame(run)}
function go(y){target=clamp(y,0,maxY());if(!smoothOn){scrollTo({top:target,behavior:RMx?"auto":"smooth"});return}
  if(!running){cur=scrollY;running=true;requestAnimationFrame(run)}}
window.spkScrollTo=go;
if(smoothOn){
  addEventListener("wheel",e=>{
    if(e.ctrlKey||locked)return;
    if(Math.abs(e.deltaX)>Math.abs(e.deltaY))return;
    if(e.target.closest(".spec-body"))return;
    e.preventDefault();
    if(!running)target=scrollY;
    go(target+e.deltaY*(e.deltaMode===1?40:1))},{passive:false});
  addEventListener("scroll",()=>{if(!running){target=cur=scrollY}},{passive:true})}
document.addEventListener("click",e=>{
  const a=e.target.closest('a[href^="#"]');if(!a||e.defaultPrevented)return;
  const id=a.getAttribute("href");const el=id.length>1?q(id):document.body;if(!el)return;
  e.preventDefault();setMenu(false);go(id==="#top"?0:el.getBoundingClientRect().top+scrollY);
  history.replaceState(null,"",id)});

/* ---------- Menu ---------- */
const menu=q("#menu"),mb=q("#menuBtn"),mt=q("#menuTxt");
function setMenu(open){
  if(!menu)return;
  menu.classList.toggle("open",open);menu.inert=!open;mb.setAttribute("aria-expanded",open);
  const t=open?"Tutup":"Menu";mt.textContent=t;mt.dataset.t=t;
  document.body.style.overflow=open?"hidden":"";locked=open}
window.spkSetMenu=setMenu;
window.spkLock=v=>{document.body.style.overflow=v?"hidden":"";locked=v};
if(menu){
  mb.addEventListener("click",()=>setMenu(!menu.classList.contains("open")));
  addEventListener("keydown",e=>{if(e.key==="Escape"&&menu.classList.contains("open")){setMenu(false);mb.focus()}})}

/* ---------- Transisi antar halaman ---------- */
const cur_=document.createElement("div");cur_.className="curtain";cur_.innerHTML="<b></b>";document.body.append(cur_);
const label=href=>/metode/.test(href)?"Metode":"Beranda";
try{const from=sessionStorage.getItem("spk-pt");
  if(from&&!RMx){sessionStorage.removeItem("spk-pt");cur_.querySelector("b").textContent=from;cur_.classList.add("hold");
    requestAnimationFrame(()=>requestAnimationFrame(()=>{cur_.classList.remove("hold");cur_.classList.add("leave")}))}}catch(e){}
document.addEventListener("click",e=>{
  const a=e.target.closest("a[href]");if(!a||e.defaultPrevented||RMx)return;
  if(a.target||e.metaKey||e.ctrlKey||e.shiftKey||e.button!==0)return;
  const u=new URL(a.href,location.href);
  if(u.origin!==location.origin||u.pathname===location.pathname)return;
  e.preventDefault();setMenu(false);
  const name=label(u.pathname);cur_.querySelector("b").textContent=name;
  try{sessionStorage.setItem("spk-pt",name)}catch(_){}
  cur_.classList.remove("leave");void cur_.offsetWidth;cur_.classList.add("cover");
  setTimeout(()=>{location.href=u.href},720)});
addEventListener("pageshow",e=>{if(e.persisted)cur_.classList.remove("cover","hold")});

/* ---------- Judul besar muncul per kata ---------- */
qa(".big,.m-title .line>span").forEach(h=>{
  if(h.closest(".m-title"))return;
  let i=0;const walk=n=>{[...n.childNodes].forEach(c=>{
    if(c.nodeType===3){const parts=c.textContent.split(/(\s+)/);const frag=document.createDocumentFragment();
      parts.forEach(p=>{if(!p)return;if(/^\s+$/.test(p)){frag.append(" ");return}
        const o=document.createElement("span");o.className="wl";const s=document.createElement("span");s.textContent=p;s.style.setProperty("--i",i++);o.append(s);frag.append(o)});
      c.replaceWith(frag)}
    else if(c.nodeType===1&&c.tagName!=="BR")walk(c)})};
  walk(h);h.classList.add("split")});
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add("in");io.unobserve(e.target)}}),{threshold:.15,rootMargin:"0px 0px -5% 0px"});
qa(".big.split,[data-reveal]").forEach(el=>io.observe(el));
if(!q("#loader"))setTimeout(()=>document.body.classList.add("ready"),RMx?0:120);

/* ---------- Progress bar ---------- */
const prog=document.createElement("div");prog.className="prog";document.body.append(prog);

/* ---------- Kursor ---------- */
let cursor,curLab;
if(fine&&!RMx){
  cursor=document.createElement("div");cursor.className="cur";cursor.innerHTML="<i></i>";
  curLab=document.createElement("div");curLab.className="cur-lab";
  document.body.append(cursor,curLab);
  let x=-200,y=-200,cx=x,cy=y;
  addEventListener("pointermove",e=>{x=e.clientX;y=e.clientY;cursor.classList.add("show")},{passive:true});
  document.addEventListener("mouseout",e=>{if(!e.relatedTarget){cursor.classList.remove("show");curLab.classList.remove("show")}});
  document.addEventListener("pointerover",e=>{
    const lab=e.target.closest("[data-cursor]"),hit=e.target.closest("a,button,label,select,summary,input,[data-cursor]");
    cursor.classList.toggle("hov",!!hit&&!lab);
    cursor.classList.toggle("hide",!!lab);
    curLab.textContent=lab?lab.dataset.cursor:"";curLab.classList.toggle("show",!!lab)});
  document.addEventListener("pointerdown",()=>cursor.classList.add("down"));
  document.addEventListener("pointerup",()=>cursor.classList.remove("down"));
  (function loop(){cx+=(x-cx)*.22;cy+=(y-cy)*.22;
    cursor.style.transform=`translate(${x}px,${y}px)`;
    curLab.style.transform=`translate(${cx}px,${cy}px)`;
    requestAnimationFrame(loop)})()}

/* ---------- Tombol magnet & kartu miring ---------- */
if(fine&&!RMx){
  document.addEventListener("pointermove",e=>{
    const m=e.target.closest(".top .pill,.pill-lg,.menu-btn");
    qa(".magnet-on").forEach(el=>{if(el!==m){el.classList.remove("magnet-on");el.style.translate=""}});
    if(m){const r=m.getBoundingClientRect();m.classList.add("magnet-on");
      m.style.translate=`${((e.clientX-r.left-r.width/2)*.28).toFixed(1)}px ${((e.clientY-r.top-r.height/2)*.4).toFixed(1)}px`}
    const t=e.target.closest(".num,.m-card,.winner-img,.scard-media");
    qa(".tilt-on").forEach(el=>{if(el!==t){el.classList.remove("tilt-on");el.style.transform=""}});
    if(t){const r=t.getBoundingClientRect(),px=(e.clientX-r.left)/r.width-.5,py=(e.clientY-r.top)/r.height-.5;t.classList.add("tilt-on");
      t.style.transform=`perspective(900px) rotateX(${(-py*8).toFixed(2)}deg) rotateY(${(px*10).toFixed(2)}deg) scale(1.015)`}},{passive:true})}

/* ---------- Backsound ----------
   Taruh file lagu apa saja (.mp3/.m4a/.ogg/.wav) di folder assets/audio/.
   Judul di tombol diambil dari nama file, misalnya
   "Capital Cities - Safe And Sound.mp3" -> Capital Cities - Safe And Sound.
   Cara mencari lagunya, berurutan:
   1. daftar di window.SPK_SONGS (opsional, lihat assets/audio/README.txt)
   2. di GitHub Pages: isi folder dibaca lewat GitHub API
   3. di server lokal: dari daftar isi folder
   4. assets/audio/backsound.mp3
   5. tidak ada file sama sekali: musik ambient bawaan (Web Audio)
   Lebih dari satu lagu = diputar bergantian. Pilihan on/off dan posisi lagu
   disimpan saat pindah halaman. */
(function sound(){
  const top=q(".top-r");if(!top)return;
  const DIR="assets/audio/",EXT=/\.(mp3|m4a|aac|ogg|oga|wav|flac)$/i,VOL=.55;
  const btn=document.createElement("button");btn.type="button";btn.className="pill pill-white snd";
  btn.setAttribute("aria-pressed","false");
  btn.innerHTML='<span class="snd-bars" aria-hidden="true"><i></i><i></i><i></i><i></i></span><span class="snd-t"><span class="snd-run"></span></span>';
  top.prepend(btn);
  const run=btn.querySelector(".snd-run");
  let on=false,songs=null,idx=0,el=null,ctx=null,master=null,bus=null,timer=null,step=0,fadeT=null,mode=null;
  const ss=(k,v)=>{try{v===undefined?0:sessionStorage.setItem(k,v);return sessionStorage.getItem(k)}catch(e){return null}};
  const ls=(k,v)=>{try{if(v!==undefined)v==null?localStorage.removeItem(k):localStorage.setItem(k,v);return localStorage.getItem(k)}catch(e){return null}};

  /* --- judul dari nama file --- */
  const title=f=>{let n=f.split("/").pop();try{n=decodeURIComponent(n)}catch(e){}
    return n.replace(EXT,"").replace(/[_]+/g," ").replace(/\s+/g," ").trim()||"Tanpa judul"};
  function setLabel(t){
    if(run.dataset.t===t)return;run.dataset.t=t;
    run.innerHTML='<span></span><span aria-hidden="true"></span>';run.firstChild.textContent=run.lastChild.textContent=t;
    run.style.setProperty("--dur",Math.max(6,t.length*.32).toFixed(1)+"s");
    btn.title=t;ui()}
  const nowTitle=()=>mode==="synth"?"Ambient · spk.laptop":songs&&songs.length?title(songs[idx]):"Backsound";
  function ui(){btn.classList.toggle("on",on);btn.setAttribute("aria-pressed",on);
    btn.setAttribute("aria-label",(on?"Matikan":"Putar")+" backsound: "+(run.dataset.t||""))}

  /* --- cari daftar lagu --- */
  const uniq=a=>[...new Set(a)].sort((x,y)=>x.localeCompare(y));
  async function fromGitHub(){
    const h=location.hostname;if(!/\.github\.io$/i.test(h))return null;
    const user=h.split(".")[0],seg=location.pathname.split("/").filter(Boolean);
    const repo=seg.length&&!/\.html?$/i.test(seg[0])?seg[0]:h;
    const r=await fetch(`https://api.github.com/repos/${user}/${repo}/contents/${DIR.slice(0,-1)}`);if(!r.ok)return null;
    const j=await r.json();return Array.isArray(j)?j.filter(x=>x.type==="file"&&EXT.test(x.name)).map(x=>DIR+encodeURIComponent(x.name)):null}
  async function fromListing(){
    const r=await fetch(DIR,{cache:"no-store"});if(!r.ok)return null;
    const d=new DOMParser().parseFromString(await r.text(),"text/html");
    return [...d.querySelectorAll("a[href]")].map(a=>a.getAttribute("href")).filter(h=>EXT.test(h.split("?")[0])&&!h.includes("/")).map(h=>DIR+h)}
  async function find(){
    if(Array.isArray(window.SPK_SONGS)&&window.SPK_SONGS.length)return window.SPK_SONGS.map(s=>s.includes("/")?s:DIR+encodeURIComponent(s));
    const cache=ss("spk-songs");if(cache){try{return JSON.parse(cache)}catch(e){}}
    let list=null;
    try{list=/\.github\.io$/i.test(location.hostname)?await fromGitHub():await fromListing()}catch(e){}
    if(!list||!list.length)list=[DIR+"backsound.mp3"];
    list=uniq(list);ss("spk-songs",JSON.stringify(list));return list}

  /* --- file audio --- */
  function load(i){return new Promise(res=>{
    idx=(i+songs.length)%songs.length;
    if(!el){el=new Audio();el.preload="auto";el.addEventListener("ended",()=>{if(songs.length>1){ss("spk-snd-t",0);next()}})}
    el.loop=songs.length===1;el.volume=0;
    const ok=()=>{off();res(true)},bad=()=>{off();res(false)};
    const off=()=>{el.removeEventListener("canplay",ok);el.removeEventListener("error",bad)};
    el.addEventListener("canplay",ok,{once:true});el.addEventListener("error",bad,{once:true});
    el.src=songs[idx];el.load();setTimeout(()=>{if(el.readyState<2)bad()},4000)})}
  function fadeFile(to,ms,done){clearInterval(fadeT);const from=el.volume,t0=performance.now();
    fadeT=setInterval(()=>{const p=Math.min((performance.now()-t0)/ms,1);el.volume=from+(to-from)*p;if(p>=1){clearInterval(fadeT);done&&done()}},30)}
  async function next(){if(await load(idx+1)){ss("spk-snd-i",idx);setLabel(nowTitle());if(on)el.play().then(()=>fadeFile(VOL,800)).catch(()=>{})}}

  /* --- ambient sintetis (karya sendiri, bebas hak cipta) --- */
  const hz=m=>440*Math.pow(2,(m-69)/12);
  const CH=[[45,57,60,64,67,71],[41,53,57,60,64,69],[48,55,59,64,67,74],[43,55,59,62,66,71]];
  const PENTA=[72,74,76,79,81,84,86];
  function voice(m,t,d,g,type){
    const o=ctx.createOscillator(),o2=ctx.createOscillator(),v=ctx.createGain();
    o.type=type;o2.type="sine";o.frequency.value=hz(m);o2.frequency.value=hz(m)*1.003;
    v.gain.setValueAtTime(0,t);v.gain.linearRampToValueAtTime(g,t+Math.min(1.8,d*.4));v.gain.setTargetAtTime(0,t+d-1,.9);
    o.connect(v);o2.connect(v);v.connect(bus);o.start(t);o2.start(t);o.stop(t+d+4);o2.stop(t+d+4)}
  function bell(m,t){const o=ctx.createOscillator(),v=ctx.createGain();o.type="sine";o.frequency.value=hz(m);
    v.gain.setValueAtTime(0,t);v.gain.linearRampToValueAtTime(.035,t+.02);v.gain.exponentialRampToValueAtTime(.0001,t+2.4);
    o.connect(v);v.connect(bus);o.start(t);o.stop(t+2.6)}
  function bar(){const t=ctx.currentTime+.05,c=CH[step++%CH.length],d=5.2;
    voice(c[0]-12,t,d,.09,"sine");c.slice(1).forEach((m,i)=>voice(m,t+i*.06,d,.022,"triangle"));
    for(let k=0;k<2+Math.round(Math.random()*2);k++)bell(PENTA[Math.floor(Math.random()*PENTA.length)],t+.6+Math.random()*3.6)}
  function synthInit(){
    const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return false;
    ctx=new AC();master=ctx.createGain();master.gain.value=0;
    bus=ctx.createBiquadFilter();bus.type="lowpass";bus.frequency.value=1500;bus.Q.value=.4;
    const dl=ctx.createDelay(2),fb=ctx.createGain(),wet=ctx.createGain();dl.delayTime.value=.46;fb.gain.value=.36;wet.gain.value=.32;
    bus.connect(master);bus.connect(dl);dl.connect(fb);fb.connect(dl);dl.connect(wet);wet.connect(master);master.connect(ctx.destination);
    const lfo=ctx.createOscillator(),lg=ctx.createGain();lfo.frequency.value=.05;lg.gain.value=500;lfo.connect(lg);lg.connect(bus.frequency);lfo.start();
    return true}
  function synthPlay(){if(ctx.state!=="running")ctx.resume();bar();clearInterval(timer);timer=setInterval(bar,4800);
    master.gain.cancelScheduledValues(ctx.currentTime);master.gain.setTargetAtTime(.8,ctx.currentTime,.8)}
  function synthStop(){master.gain.cancelScheduledValues(ctx.currentTime);master.gain.setTargetAtTime(0,ctx.currentTime,.35);
    clearInterval(timer);setTimeout(()=>{if(!on&&ctx)ctx.suspend()},1600)}

  /* --- siapkan judul saat halaman dibuka --- */
  const ready=find().then(list=>{songs=list;idx=Math.min(+ss("spk-snd-i")||0,songs.length-1);
    const fail=ss("spk-snd-synth")==="1";if(fail)mode="synth";setLabel(nowTitle())});

  async function play(){
    if(!ctx&&!el){/* buat AudioContext langsung di dalam gestur klik */if(window.AudioContext||window.webkitAudioContext)synthInit()}
    await ready;
    if(!mode){
      let okIdx=-1;const start=idx;
      for(let k=0;k<songs.length;k++){if(await load(start+k)){okIdx=idx;break}}
      mode=okIdx>=0?"file":"synth";if(mode==="synth")ss("spk-snd-synth","1");setLabel(nowTitle())}
    if(!on)return;
    if(mode==="file"){
      if(!el.src)await load(idx);
      const t=+ss("spk-snd-t");if(t&&el.currentTime<1){try{el.currentTime=t}catch(e){}}
      ss("spk-snd-i",idx);
      el.play().then(()=>fadeFile(VOL,1200)).catch(()=>{on=false;ui()})}
    else{if(!ctx&&!synthInit()){on=false;ui();return}synthPlay()}}
  function stop(){if(mode==="file"&&el)fadeFile(0,500,()=>el.pause());else if(ctx)synthStop()}
  function toggle(v){on=v;ui();ls("spk-snd",on?"1":null);on?play():stop()}
  btn.addEventListener("click",()=>toggle(!on));
  // klik kanan / tekan lama untuk lagu berikutnya kalau ada lebih dari satu
  btn.addEventListener("contextmenu",e=>{if(mode==="file"&&songs&&songs.length>1){e.preventDefault();ss("spk-snd-t",0);next()}});

  // Lanjutkan kalau sebelumnya menyala (browser butuh satu interaksi dulu)
  if(ls("spk-snd")==="1"){
    btn.classList.add("wait");
    const go=e=>{off();btn.classList.remove("wait");if(e.target.closest&&e.target.closest(".snd"))return;toggle(true)};
    const off=()=>["pointerdown","keydown"].forEach(t=>removeEventListener(t,go,true));
    ["pointerdown","keydown"].forEach(t=>addEventListener(t,go,true))}
  addEventListener("pagehide",()=>{if(el&&mode==="file"){ss("spk-snd-t",el.currentTime);ss("spk-snd-i",idx)}});
  document.addEventListener("visibilitychange",()=>{if(!on)return;
    if(document.hidden){if(mode==="file"&&el)el.pause();else if(ctx){clearInterval(timer);ctx.suspend()}}
    else play()});
})();

/* ---------- Loop: progress, marquee reaktif, parallax ---------- */
const tracks=qa(".marquee-track"),par=qa("[data-speed]");
let lastY=scrollY,vel=0;
(function frame(){
  const y=scrollY,h=maxY();
  prog.style.transform=`scaleX(${h>0?(y/h).toFixed(4):0})`;
  vel+=((y-lastY)-vel)*.12;lastY=y;
  if(!RMx){
    const sp=1+Math.min(Math.abs(vel)/6,5),dir=vel<-.5?-1:1;
    tracks.forEach(t=>{const a=t.getAnimations()[0];if(a)a.playbackRate=sp*dir;
      t.style.setProperty("--sk",clamp(-vel*.35,-12,12).toFixed(2)+"deg")});
    par.forEach(el=>{const r=el.getBoundingClientRect();if(r.bottom<-200||r.top>innerHeight+200)return;
      el.style.translate=`0 ${((r.top+r.height/2-innerHeight/2)*-(+el.dataset.speed)).toFixed(1)}px`})}
  requestAnimationFrame(frame)})();
})();
