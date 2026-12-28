/* Efek bersama untuk semua halaman: menu, scroll halus, kursor, tombol magnet,
   transisi halaman, judul per kata, progress bar, marquee reaktif, kartu miring */
(()=>{
"use strict";
const RMx=matchMedia("(prefers-reduced-motion: reduce)").matches;
const fine=matchMedia("(hover:hover) and (pointer:fine)").matches;
const q=(s,r=document)=>r.querySelector(s),qa=(s,r=document)=>[...r.querySelectorAll(s)];
const clamp=(x,a,b)=>Math.min(Math.max(x,a),b);
const smoothOn=fine&&!RMx;
/* Setiap "halaman" punya AbortController sendiri; listener & loop milik halaman
   dimatikan saat pindah halaman tanpa reload. */
window.spkPage=new AbortController();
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
    if(e.target.closest(".spec-body,.proc"))return;
    e.preventDefault();
    if(!running)target=scrollY;
    go(target+e.deltaY*(e.deltaMode===1?40:1))},{passive:false});
  addEventListener("scroll",()=>{if(!running){target=cur=scrollY}},{passive:true})}
document.addEventListener("click",e=>{
  const a=e.target.closest('a[href^="#"]');if(!a||e.defaultPrevented)return;
  const id=a.getAttribute("href");const el=id.length>1?q(id):document.body;if(!el)return;
  e.preventDefault();setMenu(false);go(id==="#top"?0:el.getBoundingClientRect().top+scrollY-(parseFloat(getComputedStyle(el).scrollMarginTop)||0));
  history.replaceState(null,"",id)});

/* ---------- Menu ---------- */
function setMenu(open){
  const menu=q("#menu"),mb=q("#menuBtn"),mt=q("#menuTxt");
  if(!menu||!mb||!mt)return;
  menu.classList.toggle("open",open);menu.inert=!open;mb.setAttribute("aria-expanded",open);const hd=q(".top");hd&&hd.classList.toggle("menu-on",open);
  const t=open?"Tutup":"Menu";mt.textContent=t;mt.dataset.t=t;
  document.body.style.overflow=open?"hidden":"";locked=open}
window.spkSetMenu=setMenu;
window.spkLock=v=>{document.body.style.overflow=v?"hidden":"";locked=v};
const menuOpen=()=>{const m=q("#menu");return!!m&&m.classList.contains("open")};
document.addEventListener("click",e=>{if(e.target.closest("#menuBtn"))setMenu(!menuOpen())});
addEventListener("keydown",e=>{if(e.key==="Escape"&&menuOpen()){setMenu(false);const b=q("#menuBtn");b&&b.focus()}});

/* ---------- Transisi antar halaman ---------- */
const cur_=document.createElement("div");cur_.className="curtain";cur_.dataset.keep="";cur_.innerHTML="<b></b>";document.body.append(cur_);
const label=href=>/metode/.test(href)?"Metode":"Beranda";
try{const from=sessionStorage.getItem("spk-pt");
  if(from&&!RMx){sessionStorage.removeItem("spk-pt");cur_.querySelector("b").textContent=from;cur_.classList.add("hold");
    requestAnimationFrame(()=>requestAnimationFrame(()=>{cur_.classList.remove("hold");cur_.classList.add("leave")}))}}catch(e){}
/* Pindah halaman tanpa reload: isi <body> diganti, skrip halaman dijalankan ulang,
   sedangkan pemutar lagu, kursor, dan tirai tetap hidup. Lagu tidak terputus. */
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const ONCE=/\/assets\/js\/(data|specs|catalog|photos|radar|fx)\.js(\?.*)?$/;
const loadedJs=new Set(qa("script[src]").map(x=>x.src));
let navBusy=false,curPath=location.pathname;
const pageOf=u=>u.pathname.replace(/\/index\.html?$/,"/");
function loadScript(src){return new Promise((res,rej)=>{const x=document.createElement("script");x.src=src;x.async=false;
  x.onload=()=>res();x.onerror=rej;document.body.append(x)})}
function loadCss(href){return new Promise(res=>{const l=document.createElement("link");l.rel="stylesheet";l.href=href;
  l.onload=l.onerror=()=>res();document.head.append(l)})}
async function softNav(u,push){
  if(navBusy)return;navBusy=true;
  const name=label(u.pathname);cur_.querySelector("b").textContent=name;
  setMenu(false);
  if(!RMx){cur_.classList.remove("leave","hold");void cur_.offsetWidth;cur_.classList.add("cover")}
  try{
    const [html]=await Promise.all([fetch(u.href,{cache:"no-cache"}).then(r=>{if(!r.ok)throw new Error(r.status);return r.text()}),wait(RMx?0:720)]);
    const doc=new DOMParser().parseFromString(html,"text/html");
    const abs=x=>new URL(x,u.href).href;
    // stylesheet khusus halaman
    const want=[...doc.querySelectorAll('link[rel="stylesheet"]')].map(l=>abs(l.getAttribute("href")));
    const have=qa('link[rel="stylesheet"]');
    await Promise.all(want.filter(h=>!have.some(l=>l.href===h)).map(loadCss));
    have.forEach(l=>{if(!want.includes(l.href))l.remove()});
    // bongkar halaman lama
    window.spkPage.abort();window.spkPage=new AbortController();window.spkLock(false);
    [...document.body.children].forEach(el=>{if(!("keep" in el.dataset))el.remove()});
    // pasang halaman baru
    document.title=doc.title;document.body.className=doc.body.className;
    const frag=document.createDocumentFragment();
    [...doc.body.children].forEach(el=>{if(el.tagName!=="SCRIPT")frag.append(document.importNode(el,true))});
    document.body.prepend(frag);
    if(push)history.pushState({spk:1},"",u.href);
    curPath=location.pathname;
    target=cur=0;scrollTo(0,0);
    window.spkSoft=true;initPage();
    for(const sc of doc.querySelectorAll("script[src]")){const src=abs(sc.getAttribute("src"));
      if(ONCE.test(src)&&loadedJs.has(src))continue;
      await loadScript(src);loadedJs.add(src)}
    if(u.hash){const t=q(u.hash);if(t)scrollTo(0,t.getBoundingClientRect().top+scrollY)}
    target=cur=scrollY;
  }catch(err){location.href=u.href;return}
  if(!RMx){cur_.classList.add("hold");cur_.classList.remove("cover");void cur_.offsetWidth;
    cur_.classList.remove("hold");cur_.classList.add("leave")}
  navBusy=false}
document.addEventListener("click",e=>{
  const a=e.target.closest("a[href]");if(!a||e.defaultPrevented)return;
  if(a.target||a.hasAttribute("download")||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||e.button!==0)return;
  const u=new URL(a.href,location.href);
  if(u.origin!==location.origin||pageOf(u)===pageOf(location))return;
  if(!/(\/|\.html?)$/i.test(u.pathname))return;
  e.preventDefault();softNav(u,true)});
history.scrollRestoration="manual";
addEventListener("popstate",()=>{if(location.pathname!==curPath)softNav(new URL(location.href),false)});
addEventListener("pageshow",e=>{if(e.persisted)cur_.classList.remove("cover","hold")});

/* ---------- Bagian per halaman (dijalankan ulang setiap pindah halaman) ---------- */
let tracks=[],par=[];
// teks satu baris dipecah per huruf; pembaca layar tetap mendapat teks utuh
function chars(el){if(el.dataset.split)return;el.dataset.split="1";const t=el.textContent;let i=0;
  el.innerHTML=`<span class="sr">${t}</span><span aria-hidden="true">${t.split(" ").map(w=>`<span class="wd">${[...w].map(c=>`<span class="lt" style="--i:${i++}">${c}</span>`).join("")}</span>`).join(" ")}</span>`}
// label bagian teracak sebentar sebelum terbaca
function scramble(el){const t=el.textContent,t0=performance.now(),A="ABCDEFGHKLMNOPRSTUVXYZ0123456789";
  const step=n=>{const p=(n-t0)/750;el.textContent=[...t].map((c,i)=>p*t.length>i+1||/[\s()]/.test(c)?c:A[Math.random()*A.length|0]).join("");if(p<1.1&&el.isConnected)requestAnimationFrame(step);else el.textContent=t};
  requestAnimationFrame(step)}
function initPage(){
qa("[data-chars]").forEach(chars);
qa(".big,.hero-title,.m-title").forEach(h=>{const W=h.matches(".big")?"wl":"wd";
  let i=0;const walk=n=>{[...n.childNodes].forEach(c=>{
    if(c.nodeType===3){const parts=c.textContent.split(/(\s+)/);const frag=document.createDocumentFragment();
      parts.forEach(p=>{if(!p)return;if(/^\s+$/.test(p)){frag.append(" ");return}
        const o=document.createElement("span");o.className=W;
        [...p].forEach(c=>{const s=document.createElement("span");s.className="lt";s.textContent=c;s.style.setProperty("--i",i++);o.append(s)});frag.append(o)});
      c.replaceWith(frag)}
    else if(c.nodeType===1&&c.tagName!=="BR")walk(c)})};
  const t=h.innerHTML.replace(/<br>/g," ").replace(/<[^>]+>/g,"").replace(/\s+/g," ").trim();walk(h);h.classList.add("split");
  h.setAttribute("aria-label",t);[...h.children].forEach(c=>c.setAttribute("aria-hidden","true"))});   // pembaca layar membaca kalimat utuh, bukan per huruf
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add("in");if(!RMx&&e.target.matches(".sec-head .label"))scramble(e.target);io.unobserve(e.target)}}),{threshold:.15,rootMargin:"0px 0px -5% 0px"});
qa(".big.split,[data-reveal],.foot-word,.sig").forEach(el=>io.observe(el));
// animasi berulang hanya berjalan selama bagiannya terlihat di layar
const see=new IntersectionObserver(es=>es.forEach(e=>e.target.classList.toggle("vis",e.isIntersecting)));
qa(".marquee,.sig,.big").forEach(el=>see.observe(el));
const word=new IntersectionObserver(es=>es.forEach(e=>{const c=e.target;if(e.isIntersecting)c.style.setProperty("--o",-Math.round(performance.now())+"ms");c.classList.toggle("on",e.isIntersecting)}));
window.spkWord=word;qa(".marquee-track span").forEach(el=>word.observe(el));
if(!q("#loader"))setTimeout(()=>document.body.classList.add("ready"),RMx?0:120);
tracks=qa(".marquee-track");par=qa("[data-speed]");
const sb=window.spkSoundBtn,tr=q(".top-r");if(sb&&tr&&sb.parentNode!==tr)tr.prepend(sb)}
initPage();

/* ---------- Progress bar ---------- */
const prog=document.createElement("div");prog.className="prog";prog.dataset.keep="";document.body.append(prog);

/* ---------- Kursor ---------- */
let cursor,curLab;
if(fine&&!RMx){
  cursor=document.createElement("div");cursor.className="cur";cursor.innerHTML="<i></i>";
  curLab=document.createElement("div");curLab.className="cur-lab";cursor.dataset.keep="";curLab.dataset.keep="";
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
    const t=e.target.closest(".m-card,.winner-img,.scard-media,.card");
    qa(".tilt-on").forEach(el=>{if(el!==t){el.classList.remove("tilt-on");el.style.transform=""}});
    if(t){const r=t.getBoundingClientRect(),px=(e.clientX-r.left)/r.width-.5,py=(e.clientY-r.top)/r.height-.5;t.classList.add("tilt-on");
      t.style.transform=`perspective(900px) rotateX(${(-py*8).toFixed(2)}deg) rotateY(${(px*10).toFixed(2)}deg) scale(1.015)`}},{passive:true})}

/* ---------- Huruf besar terangkat di dekat kursor ---------- */
if(fine&&!RMx){let on=null;
  const drop=h=>h&&qa(".lt",h).forEach(s=>s.style.translate="");
  document.addEventListener("pointermove",e=>{
    const h=e.target.closest(".big.split,.foot-word,.sig-n");if(on&&on!==h)drop(on);on=h;if(!h)return;
    const R=parseFloat(getComputedStyle(h).fontSize)*1.5;
    qa(".lt",h).map(s=>[s,s.getBoundingClientRect()]).forEach(([s,r])=>{const d=Math.hypot(e.clientX-r.left-r.width/2,(e.clientY-r.top-r.height/2)*.8)/R,k=d<1?(1-d)*(1-d):0;
      s.style.translate=k>.01?`0 ${(-k*.17).toFixed(3)}em`:""})},{passive:true})}

/* ---------- Percikan bentuk & cincin klik ---------- */
window.spkBurst=(x,y,n=14,far=90)=>{if(RMx)return;
  const box=document.createElement("div");box.className="burst";box.dataset.keep="";box.style.left=x+"px";box.style.top=y+"px";
  const C=["var(--lime)","var(--pink)","var(--violet)","#fff","var(--ink)"];
  for(let i=0;i<n;i++){const s=document.createElement("i"),a=i/n*6.283+Math.random()*.5,d=far*(.45+Math.random()*.75),z=Math.max(9,far*.13)*(.7+Math.random()*.9),X=Math.cos(a)*d,Y=Math.sin(a)*d,r=Math.random()*320-160;
    s.className="msh";s.style.cssText=`--d:${Math.random()*12|0};width:${z.toFixed(0)}px;height:${z.toFixed(0)}px;background:${C[i%5]}`;box.append(s);
    s.animate([{transform:"translate(-50%,-50%) scale(0)"},{transform:`translate(calc(-50% + ${X.toFixed(0)}px),calc(-50% + ${Y.toFixed(0)}px)) scale(1) rotate(${r.toFixed(0)}deg)`,offset:.45,easing:"ease-in"},{transform:`translate(calc(-50% + ${(X*1.12).toFixed(0)}px),calc(-50% + ${(Y*1.12+far*.55).toFixed(0)}px)) scale(0) rotate(${(r*1.8).toFixed(0)}deg)`}],{duration:750+Math.random()*450,easing:"cubic-bezier(.12,.8,.3,1)",fill:"both"})}
  document.body.append(box);setTimeout(()=>box.remove(),1300)};
if(!RMx){
  document.addEventListener("pointerdown",e=>{if(e.button)return;const r=document.createElement("i");r.className="ring";r.dataset.keep="";r.style.left=e.clientX+"px";r.style.top=e.clientY+"px";
    document.body.append(r);r.animate([{transform:"translate(-50%,-50%) scale(.2)",opacity:1},{transform:"translate(-50%,-50%) scale(1)",opacity:0}],{duration:520,easing:"cubic-bezier(.2,.7,.2,1)",fill:"both"}).finished.then(()=>r.remove(),()=>r.remove())},{passive:true});
  document.addEventListener("click",e=>{const g=e.target.closest(".sig");if(g){const r=q(".msh",g).getBoundingClientRect();spkBurst(e.clientX||r.left+r.width/2,e.clientY||r.top,26,170);
    qa(".lt",g).forEach((s,i)=>s.animate([{transform:"none"},{transform:"translateY(-.16em) rotate(-6deg)",offset:.35},{transform:"none"}],{duration:620,delay:i*45,easing:"cubic-bezier(.3,1.4,.5,1)"}))}})}

/* ---------- Backsound ----------
   Taruh file lagu apa saja (.mp3/.m4a/.ogg/.wav) di folder assets/audio/.
   Judul di tombol diambil dari nama file, misalnya
   "Capital Cities - Safe And Sound.mp3" -> Capital Cities - Safe And Sound.
   Cara mencari lagunya, berurutan:
   1. daftar di window.SPK_SONGS (opsional, lihat assets/audio/README.txt)
   2. di GitHub Pages: isi folder dibaca lewat GitHub API
   3. di server lokal: dari daftar isi folder
   4. kalau cara 2/3 gagal: assets/audio/backsound.mp3
   Tidak ada lagu yang bisa diputar = tombol suara tidak ditampilkan.
   Lebih dari satu lagu = diputar bergantian. Pilihan on/off dan posisi lagu
   disimpan saat pindah halaman. */
(function sound(){
  const top=q(".top-r");if(!top)return;
  const DIR="assets/audio/",EXT=/\.(mp3|m4a|aac|ogg|oga|wav|flac)$/i,VOL=.55;
  const btn=document.createElement("button");btn.type="button";btn.className="pill pill-white snd";btn.hidden=true;
  btn.setAttribute("aria-pressed","false");
  btn.innerHTML='<span class="snd-bars" aria-hidden="true"><i></i><i></i><i></i><i></i></span><span class="snd-t"><span class="snd-run"></span></span>';
  top.prepend(btn);window.spkSoundBtn=btn;
  const run=btn.querySelector(".snd-run");
  let on=false,songs=[],idx=0,el=null,fadeT=null,ok=false;
  const ss=(k,v)=>{try{if(v!==undefined)sessionStorage.setItem(k,v);return sessionStorage.getItem(k)}catch(e){return null}};
  const ls=(k,v)=>{try{if(v!==undefined)v==null?localStorage.removeItem(k):localStorage.setItem(k,v);return localStorage.getItem(k)}catch(e){return null}};

  /* --- judul dari nama file --- */
  const title=f=>{let n=f.split("/").pop();try{n=decodeURIComponent(n)}catch(e){}
    return n.replace(EXT,"").replace(/_+/g," ").replace(/\s+/g," ").trim()||"Tanpa judul"};
  function setLabel(t){
    if(run.dataset.t===t)return;run.dataset.t=t;
    run.innerHTML='<span></span><span aria-hidden="true"></span>';run.firstChild.textContent=run.lastChild.textContent=t;
    run.style.setProperty("--dur",Math.max(6,t.length*.32).toFixed(1)+"s");
    btn.title=t;ui()}
  function ui(){btn.classList.toggle("on",on);btn.setAttribute("aria-pressed",on);
    btn.setAttribute("aria-label",(on?"Matikan":"Putar")+" backsound: "+(run.dataset.t||""))}

  /* --- cari daftar lagu --- */
  const uniq=a=>[...new Set(a)].sort((x,y)=>x.localeCompare(y));
  async function fromGitHub(){
    const h=location.hostname,user=h.split(".")[0],seg=location.pathname.split("/").filter(Boolean);
    const repo=seg.length&&!/\.html?$/i.test(seg[0])?seg[0]:h;
    const r=await fetch(`https://api.github.com/repos/${user}/${repo}/contents/${DIR.slice(0,-1)}`);
    if(r.status===404)return [];if(!r.ok)return null;
    const j=await r.json();return Array.isArray(j)?j.filter(x=>x.type==="file"&&EXT.test(x.name)).map(x=>DIR+encodeURIComponent(x.name)):null}
  async function fromListing(){
    const r=await fetch(DIR,{cache:"no-store"});if(!r.ok)return null;
    const d=new DOMParser().parseFromString(await r.text(),"text/html");
    return [...d.querySelectorAll("a[href]")].map(a=>a.getAttribute("href")).filter(h=>EXT.test(h.split("?")[0])&&!h.includes("/")).map(h=>DIR+h)}
  async function find(){
    if(Array.isArray(window.SPK_SONGS))return window.SPK_SONGS.map(s=>s.includes("/")?s:DIR+encodeURIComponent(s));
    const cache=ss("spk-songs");if(cache){try{return JSON.parse(cache)}catch(e){}}
    let list=null;
    try{list=/\.github\.io$/i.test(location.hostname)?await fromGitHub():await fromListing()}catch(e){}
    if(list==null)list=[DIR+"backsound.mp3"];   // daftar folder tidak bisa dibaca, coba nama standar
    list=uniq(list);ss("spk-songs",JSON.stringify(list));return list}

  /* --- pemutar --- */
  function load(i){return new Promise(res=>{
    idx=(i+songs.length)%songs.length;
    if(!el){el=new Audio();el.preload="metadata";el.addEventListener("ended",()=>{if(songs.length>1){ss("spk-snd-t",0);next()}})}
    el.loop=songs.length===1;
    const good=()=>{off();res(true)},bad=()=>{off();res(false)};
    const off=()=>{el.removeEventListener("loadedmetadata",good);el.removeEventListener("error",bad)};
    el.addEventListener("loadedmetadata",good,{once:true});el.addEventListener("error",bad,{once:true});
    el.src=songs[idx];el.load();setTimeout(()=>{if(el.readyState<1)bad()},5000)})}
  function fade(to,ms,done){clearInterval(fadeT);const from=el.volume,t0=performance.now();
    fadeT=setInterval(()=>{const p=Math.min((performance.now()-t0)/ms,1);el.volume=from+(to-from)*p;if(p>=1){clearInterval(fadeT);done&&done()}},30)}
  async function next(){if(await load(idx+1)){ss("spk-snd-i",idx);setLabel(title(songs[idx]));if(on){el.volume=0;el.play().then(()=>fade(VOL,800)).catch(()=>{})}}}

  /* --- siapkan saat halaman dibuka: cari lagu yang benar-benar bisa diputar --- */
  const ready=find().then(async list=>{
    songs=list;if(!songs.length){btn.remove();window.spkSoundBtn=null;return}
    const start=Math.min(+ss("spk-snd-i")||0,songs.length-1);
    for(let k=0;k<songs.length;k++){if(await load(start+k)){ok=true;break}}
    if(!ok){btn.remove();window.spkSoundBtn=null;return}
    setLabel(title(songs[idx]));btn.hidden=false;
    const t=+ss("spk-snd-t");if(t){try{el.currentTime=t}catch(e){}}
    if(ls("spk-snd")==="1")resume()});

  function play(){if(!ok||!on)return;ss("spk-snd-i",idx);el.volume=0;
    el.play().then(()=>fade(VOL,1200)).catch(()=>{on=false;ui()})}
  function stop(){if(el)fade(0,500,()=>el.pause())}
  function toggle(v){on=v;ui();ls("spk-snd",on?"1":null);on?play():stop()}
  btn.addEventListener("click",()=>{btn.classList.remove("wait");toggle(!on)});
  // klik kanan untuk lagu berikutnya kalau ada lebih dari satu
  btn.addEventListener("contextmenu",e=>{if(ok&&songs.length>1){e.preventDefault();ss("spk-snd-t",0);next()}});

  // Lanjutkan kalau sebelumnya menyala (browser butuh satu interaksi dulu)
  function resume(){
    btn.classList.add("wait");
    const go=e=>{off();btn.classList.remove("wait");if(e.target.closest&&e.target.closest(".snd"))return;toggle(true)};
    const off=()=>["pointerdown","keydown"].forEach(t=>removeEventListener(t,go,true));
    ["pointerdown","keydown"].forEach(t=>addEventListener(t,go,true))}
  addEventListener("pagehide",()=>{if(el&&ok){ss("spk-snd-t",el.currentTime);ss("spk-snd-i",idx)}});
  // Sengaja tidak dijeda saat tab disembunyikan / jendela di-minimize: lagu tetap berputar.
  void ready;
})();

/* ---------- Loop: progress, marquee reaktif, parallax ---------- */
let lastY=scrollY,vel=0;
(function frame(){
  const y=scrollY,h=maxY();
  prog.style.transform=`scaleX(${h>0?(y/h).toFixed(4):0})`;
  const hd=q(".top");
  if(hd){hd.classList.toggle("bar",y>24);
    if(y<160||y<lastY-1)hd.classList.remove("away");else if(y>lastY+1)hd.classList.add("away")}
  vel+=((y-lastY)-vel)*.12;lastY=y;
  if(!RMx){
    const sp=1+Math.min(Math.abs(vel)/6,5),dir=vel<-.5?-1:1;
    tracks.forEach(t=>{if(!t.parentNode.classList.contains("vis"))return;const a=t.getAnimations()[0];if(a)a.playbackRate=sp*dir;
      t.style.setProperty("--sk",clamp(-vel*.35,-12,12).toFixed(2)+"deg")});
    par.forEach(el=>{const r=el.getBoundingClientRect();if(r.bottom<-200||r.top>innerHeight+200)return;
      el.style.translate=`0 ${((r.top+r.height/2-innerHeight/2)*-(+el.dataset.speed)).toFixed(1)}px`})}
  requestAnimationFrame(frame)})();
})();
