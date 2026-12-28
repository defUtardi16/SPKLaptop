/* Simulasi AHP–TOPSIS yang bergerak mengikuti scroll */
(()=>{
"use strict";
const SIG=window.spkPage?window.spkPage.signal:undefined;   // berhenti saat pindah halaman
const ABBR=["Hrg","CPU","RAM","SSD","GPU","Bat","Brt","Gar"];
const clamp=(x,a=0,b=1)=>Math.min(Math.max(x,a),b);
const ease=t=>1-Math.pow(1-t,3);
const lerp=(a,b,t)=>a+(b-a)*t;
function countTo(el,to,dec,dur=1200){
  if(RM){el.textContent=f(to,dec);return}
  const t0=performance.now();
  const s=t=>{const p=Math.min((t-t0)/dur,1);el.textContent=f(to*ease(p),dec);if(p<1)requestAnimationFrame(s)};
  requestAnimationFrame(s)}

// isi tiap langkah dibungkus supaya di HP bisa menempel di bawah kartu simulasi
document.querySelectorAll(".step").forEach(st=>{const d=document.createElement("div");d.className="step-in";d.append(...st.childNodes);st.append(d)});

/* ===== AHP ===== */
// 1. awan kriteria, ukuran sesuai bobot
const SPOTS=[[24,15,-6],[71,13,5],[25,40,4],[36,65,-4],[70,38,-6],[30,89,4],[74,88,-5],[82,63,6]];
const byW=K.map((k,i)=>({k,i,w:W0[i]})).sort((a,b)=>b.w-a.w);
$("critCloud").innerHTML=byW.map((c,n)=>{const a=Math.round(16+c.w*150),[x,y,r]=SPOTS[n];
  const bg=COST[c.i]?"var(--pink)":n<3?"var(--lime)":"#fff";
  return`<span class="chip-f" style="--x:${x}%;--y:${y}%;--r:${r}deg;--k:${n};--bg:${bg};--fs:clamp(${Math.round(a*.62)}px,${(a/13).toFixed(2)}vw,${a}px)">${c.k}</span>`}).join("");

// chip saling mendorong sampai tidak ada yang bertumpuk atau terpotong tepi kartu
function fitChips(z=1){const box=$("critCloud"),W=box.clientWidth,H=box.clientHeight;if(!W||!H)return;
  const gx=8,gy=W<420?9:22;      // gy menyisakan ruang untuk gerak mengambang
  box.style.setProperty("--z",z);
  let hit;
  const c=[...box.querySelectorAll(".chip-f")].map((e,n)=>{const [x,y,r]=SPOTS[n],a=Math.abs(r)*Math.PI/180,w=e.offsetWidth,h=e.offsetHeight;
    return{e,x:x/100*W,y:y/100*H,w:(w*Math.cos(a)+h*Math.sin(a))/2,h:(w*Math.sin(a)+h*Math.cos(a))/2}});
  for(let k=0;k<400;k++){hit=false;
    c.forEach((p,i)=>c.slice(i+1).forEach(q=>{const dx=q.x-p.x,dy=q.y-p.y,ox=p.w+q.w+gx-Math.abs(dx),oy=p.h+q.h+gy-Math.abs(dy);
      if(ox<=0||oy<=0)return;hit=true;
      if(ox<oy){const m=ox/2*(dx<0?-1:1);p.x-=m;q.x+=m}else{const m=oy/2*(dy<0?-1:1);p.y-=m;q.y+=m}}));
    c.forEach(p=>{p.x=Math.min(Math.max(p.x,p.w),W-p.w);p.y=Math.min(Math.max(p.y,p.h),H-p.h)});
    if(!hit)break}
  if(hit&&z>.7)return fitChips(z-.06);      // kartu terlalu sempit: kecilkan sedikit lalu coba lagi
  c.forEach(p=>{p.e.style.setProperty("--x",p.x.toFixed(1)+"px");p.e.style.setProperty("--y",p.y.toFixed(1)+"px")})}
fitChips();document.fonts&&document.fonts.ready.then(()=>fitChips());addEventListener("resize",()=>fitChips(),{signal:SIG});

// 2. perbandingan berpasangan
const PAIRS=[[2,0],[1,6],[3,0],[5,7]];
$("saatyTicks").innerHTML=Array.from({length:17},(_,i)=>{const v=Math.abs(8-i)+1;return`<span class="${v%2?"odd":""}">${v%2?v:""}</span>`}).join("");
let pairShown=-1;
function showPair(n){
  if(n===pairShown)return;pairShown=n;
  const [a,b]=PAIRS[n],v=G[a][b],left=v>=1,m=left?v:1/v;
  $("pairN").textContent=`Contoh ${n+1} dari 4 · total 28 pasangan`;
  $("pairA").textContent=K[a];$("pairB").textContent=K[b];
  $("pairA").classList.toggle("win",left);$("pairB").classList.toggle("win",!left);
  const idx=left?8-(m-1):8+(m-1);
  $("saatyDot").style.setProperty("--p",((idx+.5)/17*100).toFixed(2)+"%");
  $("pairCap").innerHTML=`Rata-rata 15 responden: <b>${left?K[a]:K[b]}</b> ${f(m,2)} kali lebih penting dari ${(left?K[b]:K[a]).toLowerCase()}.`}

// 3. matriks
const cells=[];
(function(){let h='<span class="mh"></span>'+ABBR.map(a=>`<span class="mh">${a}</span>`).join("");
  G.forEach((r,i)=>{h+=`<span class="mh">${ABBR[i]}</span>`;r.forEach((v,j)=>{
    const cls=i===j?"d":v<1?"lo":"",l=i===j?100:v<1?Math.round(16+v*16):Math.round(88-Math.min(v-1,1.2)*26);
    h+=`<span class="mc ${cls}" style="--l:${l}">${f(v,2)}</span>`})});
  $("mtx").innerHTML=h;cells.push(...document.querySelectorAll("#mtx .mc"))})();
let mtxN=-1;
function fillMatrix(p){const n=Math.ceil(clamp(p*1.4)*64);if(n===mtxN)return;mtxN=n;cells.forEach((c,i)=>c.classList.toggle("on",i<n))}

// 4. bobot
const mx=byW[0].w;
$("simW").innerHTML=byW.map((c,n)=>`<div class="wrow" style="--k:${n}"><span>${c.k}</span><div class="wbar"><i style="--w:${(c.w/mx*100).toFixed(1)}%"></i></div><b>${f(c.w*100)}%</b></div>`).join("");

/* ===== TOPSIS ===== */
const SAMPLE=[["Lenovo IdeaPad Slim 5","Murah"],["ASUS TUF Gaming A15","Gaming"],["Apple MacBook Air M3","Ringan"],["Lenovo ThinkPad T14 Gen 4","Bisnis"]];
const list=SAMPLE.map(s=>L.find(l=>l[0]===s[0]));
const T=topsis(list,W0);
const short=l=>l[0].slice(l.brand.length+1).replace(" Gen 4","");
const COL=["var(--lime)","var(--pink)","var(--violet)","var(--lilac)"];

// 1. alternatif
$("alts").innerHTML=list.map((l,i)=>`<div class="alt" style="--k:${i};--r:${[-4,3,-2,5][i]}deg"><div class="alt-img">${img(l)}</div><small>${l.brand}</small><b>${esc(short(l))}</b><span class="alt-tag">${SAMPLE[i][1]}</span></div>`).join("");

// 2–5. tabel yang berubah
const RAW=list.map(l=>[l[1],l[2],l[3],l[4],l[5],l[6],l[7],l[8]]);
const fmtRaw=(v,j)=>j===0?f(v,1):j===6?f(v,2):f(v,0);
$("dm").innerHTML=`<thead><tr><th>Alternatif</th>${ABBR.map((a,j)=>`<th class="${COST[j]?"cost":""}">${a}<small>${COST[j]?"biaya":"manfaat"}</small></th>`).join("")}</tr></thead>
<tbody><tr class="wr"><td>Bobot</td>${W0.map(w=>`<td>${f(w,3)}</td>`).join("")}</tr>
${list.map((l,i)=>`<tr><td>${esc(short(l))}</td>${ABBR.map(()=>"<td></td>").join("")}</tr>`).join("")}
<tr class="ideal p"><td>A⁺ terbaik</td>${T.ip.map(v=>`<td>${f(v,4)}</td>`).join("")}</tr>
<tr class="ideal n"><td>A⁻ terburuk</td>${T.im.map(v=>`<td>${f(v,4)}</td>`).join("")}</tr></tbody>`;
const dmRows=[...document.querySelectorAll("#dm tbody tr:not(.wr):not(.ideal)")].map(tr=>[...tr.children].slice(1));
const wRow=document.querySelector("#dm .wr");
const CAP=["","Satuannya campur aduk: juta rupiah, skor, GB, jam, kg, tahun.","r = x ÷ √(jumlah x² satu kolom)","y = bobot × r","Hijau = terbaik (A⁺), merah muda = terburuk (A⁻)"];
let dmKey="";
function table(s,p){
  const e=ease(clamp(p*1.7)),key=s+":"+e.toFixed(3);if(key===dmKey)return;dmKey=key;
  $("dmCap").textContent=CAP[s];
  wRow.style.display=s>=3?"":"none";
  $("dm").classList.toggle("show-ideal",s>=4);
  dmRows.forEach((tds,i)=>tds.forEach((td,j)=>{
    let v,txt;
    if(s===1){txt=fmtRaw(RAW[i][j],j)}
    else if(s===2){v=lerp(RAW[i][j],T.rows[i].R[j],e);txt=e<1?f(v,v>2?1:3):f(T.rows[i].R[j],3)}
    else{v=s===3?lerp(T.rows[i].R[j],T.rows[i].V[j],e):T.rows[i].V[j];txt=f(v,4)}
    td.textContent=txt;
    const diff=T.ip[j]!==T.im[j];
    td.classList.toggle("hi",s>=4&&diff&&T.rows[i].V[j]===T.ip[j]);
    td.classList.toggle("lo",s>=4&&diff&&T.rows[i].V[j]===T.im[j])}))}

// 6. jarak
const dmax=Math.max(...T.rows.flatMap(r=>[r.dp,r.dn]));
$("dist").innerHTML=T.rows.map(r=>`<div class="drow"><b>${esc(short(r.l))}</b>
  <div class="dbar"><span>D⁺</span><i style="--w:${(r.dp/dmax*100).toFixed(1)}%;--bc:var(--pink)"></i><span>${f(r.dp,4)}</span></div>
  <div class="dbar"><span>D⁻</span><i style="--w:${(r.dn/dmax*100).toFixed(1)}%;--bc:var(--ink)"></i><span>${f(r.dn,4)}</span></div></div>`).join("");
let distT=-1;
function dist(p){const t=ease(clamp(p*1.8));if(Math.abs(t-distT)<.002)return;distT=t;$("dist").style.setProperty("--t",t.toFixed(3))}

// 7. garis 0–1
$("track").innerHTML=`<div class="trk-axis"></div><span class="trk-end a">0 · A⁻</span><span class="trk-end b">A⁺ · 1</span>`+
  T.rows.map((r,i)=>`<div class="trk-lane" style="top:${10+i*19}%"><div class="trk-pin" style="--c:${COL[i]};--x:.5"><span>${esc(short(r.l))}<b></b></span><i></i><em></em></div></div>`).join("");
const pins=[...document.querySelectorAll(".trk-pin")];
let trkT=-1;
function track(p){const t=ease(clamp(p*1.6));if(Math.abs(t-trkT)<.002)return;trkT=t;
  const h=$("track").clientHeight;
  pins.forEach((pin,i)=>{const v=lerp(.5,T.rows[i].s,t),y=h*(.1+i*.19);
    pin.style.setProperty("--x",v.toFixed(4));pin.style.setProperty("--h",Math.max(h-30-y,0)+"px");
    pin.querySelector("b").textContent=f(v,3)})}

// 8. peringkat
const sorted=[...T.rows].sort((a,b)=>b.s-a.s);
$("rank").innerHTML=sorted.map((r,i)=>`<li style="--k:${i}"><span class="rn">${i+1}</span><div class="th">${img(r.l,false)}</div><div><b>${esc(r.l[0])}</b><small>Rp${f(r.l[1])} jt · ${r.l[3]} GB · ${f(r.l[7],2)} kg</small></div><span class="v">${f(r.s,3)}</span></li>`).join("");

/* ===== Mesin scroll ===== */
const TITLES={ahp:["Kriteria","Berpasangan","Matriks","Bobot","Konsistensi"],topsis:["Alternatif","Matriks keputusan","Normalisasi","Pembobotan","Solusi ideal","Jarak","Preferensi","Peringkat"]};
const MAP={ahp:["crit","pair","matrix","weights","cr"],topsis:["alts","table","table","table","table","dist","track","rank"]};
const sims=[...document.querySelectorAll(".scrolly")].map(sec=>{
  const id=sec.dataset.sim,steps=[...sec.querySelectorAll(".step")],scenes={};
  sec.querySelectorAll(".scene").forEach(s=>scenes[s.dataset.scene]=s);
  const dots=sec.querySelector("[data-dots]");dots.innerHTML=steps.map(()=>"<i></i>").join("");
  return{id,sec,steps,scenes,dots:[...dots.children],k:sec.querySelector("[data-k]"),cur:-1,lastP:-1}});

function enter(sim,i){
  const name=MAP[sim.id][i];
  Object.entries(sim.scenes).forEach(([n,s])=>s.classList.toggle("on",n===name));
  sim.steps.forEach((s,k)=>s.classList.toggle("on",k===i));
  sim.dots.forEach((d,k)=>d.classList.toggle("on",k<=i));
  sim.k.textContent=`${sim.id.toUpperCase()} · ${pad2(i+1)}/${pad2(sim.steps.length)} · ${TITLES[sim.id][i]}`;
  if(name==="cr"){countTo($("crNum"),A.cr,3);$("crFill").style.width=(A.cr/.2*100).toFixed(1)+"%"}
  else{$("crFill").style.width="0"}
  if(name!=="pair")pairShown=-1}

function render(sim,i,p){
  const name=MAP[sim.id][i];
  if(name==="pair")showPair(Math.min(Math.floor(p*4),3));
  else if(name==="matrix")fillMatrix(p);
  else if(name==="table")table(i,p);
  else if(name==="dist")dist(p);
  else if(name==="track")track(p)}

function frame(){
  if(SIG&&SIG.aborted)return;
  const vh=innerHeight,mob=innerWidth<=900,thr=vh*(mob?.86:.55);
  sims.forEach(sim=>{
    const r=sim.sec.getBoundingClientRect();if(r.bottom<0||r.top>vh)return;
    let i=0;sim.steps.forEach((s,k)=>{if(s.getBoundingClientRect().top<thr)i=k});
    const sr=sim.steps[i].getBoundingClientRect(),p=clamp((thr-sr.top)/sr.height);
    if(i!==sim.cur){sim.cur=i;enter(sim,i);sim.lastP=-1}
    if(Math.abs(p-sim.lastP)>.001){sim.lastP=p;render(sim,i,p)}});
  requestAnimationFrame(frame)}
requestAnimationFrame(frame);
addEventListener("resize",()=>{trkT=-1;sims.forEach(s=>s.lastP=-1)},{signal:SIG});
})();
