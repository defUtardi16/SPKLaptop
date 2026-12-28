/* Panel "Proses hitung": memutar perhitungan AHP-TOPSIS langkah demi langkah
   dengan angka asli dari isian pengguna. Setiap adegan adalah fungsi dari p (0..1),
   jadi bisa dijeda, diulang, atau dilompati. Dibuka lewat window.spkProses.open(run). */
(()=>{
"use strict";
const SIG=window.spkPage?window.spkPage.signal:undefined;
const clamp=(x,a=0,b=1)=>Math.min(Math.max(x,a),b),ease=t=>1-Math.pow(1-t,3),lerp=(a,b,t)=>a+(b-a)*t;
const AB=["Hrg","CPU","RAM","SSD","GPU","Bat","Brt","Gar"];
const WORD=["","tidak penting","kurang penting","cukup penting","penting","sangat penting"];
const frac=v=>v>=.999?f(v,0):"1/"+Math.round(1/v);
const STEPS=[
  ["Nilai kriteria","Delapan nilai berikut merupakan data masukan. Seluruh angka pada langkah selanjutnya diturunkan dari nilai ini."],
  ["Perbandingan","Nilai setiap kriteria dibandingkan secara berpasangan. Selisih nilai dikonversi ke skala Saaty: nilai yang sama menjadi 1, selisih satu menjadi 3, kemudian 5, 7, dan 9. Perbandingan sebaliknya menggunakan nilai kebalikannya."],
  ["Pembobotan","Setiap kolom matriks dibagi dengan jumlahnya, kemudian dirata-ratakan per baris. Hasilnya adalah bobot setiap kriteria dengan total 100%."],
  ["Penyaringan","Satu titik mewakili satu laptop. Laptop yang tidak memenuhi syarat dikeluarkan dari perhitungan."],
  ["Normalisasi","Rupiah, GB, jam, dan kg tidak dapat dijumlahkan secara langsung. Setiap nilai dibagi akar jumlah kuadrat kolomnya, kemudian dikalikan dengan bobot."],
  ["Jarak ideal","Setiap laptop diukur jaraknya terhadap solusi ideal positif (A⁺) dan negatif (A⁻). Posisi terbaik berada di pojok kanan atas."],
  ["Hasil",""]];
const DUR=[2300,3900,4000,4000,5000,4400,0];

/* ---------- Kerangka ---------- */
const box=document.createElement("div");
box.className="proc";box.id="proc";box.setAttribute("role","dialog");box.setAttribute("aria-modal","true");box.setAttribute("aria-labelledby","procT");box.inert=true;
box.innerHTML=`<i class="proc-wipe" aria-hidden="true"></i>
<div class="proc-head"><span class="label">Proses<span> perhitungan</span></span><div>
  <button type="button" class="pill pill-line" id="procPlay">Jeda</button>
  <button type="button" class="pill pill-line" id="procSkip">Lewati</button>
  <button type="button" class="pill pill-white" id="procX">Tutup<i class="x" aria-hidden="true"></i></button></div></div>
<div class="proc-body">
  <div class="proc-txt"><p class="proc-k" id="procK"></p><h2 id="procT"></h2><p class="proc-d" id="procD"></p><div class="proc-cap" id="procC"></div></div>
  <div class="proc-vis"><canvas id="procCv" aria-hidden="true"></canvas><span class="proc-tip" id="procTip"></span>
    ${STEPS.map((_,i)=>`<div class="ps" data-s="${i}"></div>`).join("")}</div>
</div>
<div class="proc-nav" role="group" aria-label="Langkah">${STEPS.map((s,i)=>`<button type="button" data-go="${i}"><i><b></b></i><span>${i+1}. ${s[0]}</span></button>`).join("")}</div>`;
document.body.append(box);
const S=[...box.querySelectorAll(".ps")],nav=[...box.querySelectorAll("[data-go]")],cap=$("procC"),cv=$("procCv"),ctx=cv.getContext("2d"),tip=$("procTip");
let run=null,cur=-1,p=0,playing=false,speed=1,raf=0,last=0,back=null,opened=0,stamp="";

/* ---------- 718 titik ---------- */
const D={pts:[],stage:0,mode:"grid",W:0,H:0,hot:0,hover:-1};
const LIME="#d7f45a",WHITE="#f1f1f1";
function size(){const r=cv.getBoundingClientRect(),d=Math.min(devicePixelRatio||1,2);D.W=r.width;D.H=r.height;cv.width=Math.round(r.width*d);cv.height=Math.round(r.height*d);ctx.setTransform(d,0,0,d,0,0)}
function seed(){
  const idx=new Map(run.list.map((r,i)=>[r.l,i]));
  D.pts=L.map(l=>({l,cut:run.out.has(l)?run.out.get(l):99,i:idx.has(l)?idx.get(l):-1,x:0,y:0,r:0,a:0,g:0,sp:6+Math.random()*8,ph:Math.random()}));
  const R=run.list,mm=k=>[Math.min(...R.map(r=>r[k])),Math.max(...R.map(r=>r[k]))];D.dp=mm("dp");D.dn=mm("dn");D.fresh=true}
function pad(){const s=D.W<520;return{l:s?18:34,r:s?22:38,t:s?34:46,b:s?34:44}}
function targets(){
  const {W,H,pts}=D;if(!W)return;
  if(D.mode==="grid"){
    const top=W<520?92:118,h=H-top,n=pts.length,c=Math.max(1,Math.ceil(Math.sqrt(n*W/h))),g=Math.min(W/c,h/Math.ceil(n/c)),x0=(W-g*c)/2;
    pts.forEach((q,i)=>{const dead=q.cut<D.stage;q.tx=x0+g*(i%c+.5);q.ty=top+g*(Math.floor(i/c)+.5);
      q.tr=g*(dead?.1:.34);q.ta=dead?.3:1;q.tg=!dead&&D.stage>=run.steps.length?1:0})}
  else{const m=pad(),w=W-m.l-m.r,h=H-m.t-m.b,few=run.list.length<60;
    pts.forEach(q=>{if(q.i<0){q.tr=0;q.ta=0;q.ty=q.y+30;q.tx=q.x;return}
      const r=run.list[q.i];q.tx=m.l+w*(D.dp[1]-r.dp)/((D.dp[1]-D.dp[0])||1);q.ty=m.t+h*(D.dn[1]-r.dn)/((D.dn[1]-D.dn[0])||1);
      q.tr=q.i===0?(few?8:7):few?5:3.4;q.ta=q.i===0?1:q.i<5?.95:.5;q.tg=q.i===0?D.hot:0})}}
const mix=(a,b,t)=>{const h=(s,i)=>parseInt(s.slice(i,i+2),16);return`rgb(${[1,3,5].map(i=>Math.round(lerp(h(a,i),h(b,i),t))).join(",")})`};
function drawDots(dt,t){
  if(!D.W)return;targets();const {W,H}=D;ctx.clearRect(0,0,W,H);
  if(D.mode==="map"){const m=pad();
    ctx.strokeStyle="rgba(255,255,255,.16)";ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(m.l,m.t-10);ctx.lineTo(m.l,H-m.b);ctx.lineTo(W-m.r+10,H-m.b);ctx.stroke();
    ctx.fillStyle="#8d8d92";ctx.font='700 12px "Inter Tight",Arial';ctx.textAlign="right";ctx.fillText("semakin dekat ke A⁺ →",W-m.r+10,H-m.b+22);
    ctx.textAlign="left";ctx.fillText("↑ semakin jauh dari A⁻",m.l,m.t-18)}
  D.pts.forEach(q=>{
    if(D.fresh){q.x=q.tx;q.y=q.ty;q.r=0;q.a=0}
    const k=RM?1:1-Math.exp(-dt*q.sp);q.x+=(q.tx-q.x)*k;q.y+=(q.ty-q.y)*k;q.r+=(q.tr-q.r)*k;q.a+=(q.ta-q.a)*k;q.g+=(q.tg-q.g)*k;
    if(q.a<.02||q.r<.1)return;
    ctx.globalAlpha=q.a;ctx.fillStyle=q.g>.02?mix(WHITE,LIME,q.g):WHITE;ctx.beginPath();ctx.arc(q.x,q.y,q.r,0,7);ctx.fill()});
  D.fresh=false;ctx.globalAlpha=1;
  if(D.mode==="map"){const q=D.pts.find(x=>x.i===0);
    if(q&&q.g>.3){const u=RM?.5:(t/1400)%1;ctx.strokeStyle=LIME;ctx.lineWidth=1.5;ctx.globalAlpha=(1-u)*q.g;ctx.beginPath();ctx.arc(q.x,q.y,q.r+4+u*22,0,7);ctx.stroke();ctx.globalAlpha=q.g;
      ctx.font='800 15px "Inter Tight",Arial';const tx=run.list[0].l[0],w=ctx.measureText(tx).width,right=q.x+16+w>W-4;
      const lx=right?Math.max(q.x-14,w+4)-w:q.x+16,ly=Math.max(q.y+5,16);ctx.fillStyle="rgba(11,11,12,.86)";ctx.fillRect(lx-5,ly-16,w+10,22);
      ctx.fillStyle=LIME;ctx.textAlign=right?"right":"left";ctx.fillText(tx,right?Math.max(q.x-14,w+4):q.x+16,Math.max(q.y+5,16));ctx.globalAlpha=1}
    if(D.hover>0){const h=D.pts.find(x=>x.i===D.hover);if(h){ctx.strokeStyle="#fff";ctx.lineWidth=1.5;ctx.beginPath();ctx.arc(h.x,h.y,h.r+4,0,7);ctx.stroke()}}}}
cv.addEventListener("pointermove",e=>{
  if(D.mode!=="map"){return}const r=cv.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;let b=-1,d=18;
  D.pts.forEach(q=>{if(q.i<0)return;const k=Math.hypot(q.x-x,q.y-y);if(k<d){d=k;b=q.i}});D.hover=b;
  if(b>=0){const q=run.list[b];tip.textContent=`#${b+1} ${q.l[0]} · V ${f(q.s,4)}`;tip.style.transform=`translate(${clamp(x,90,D.W-90)}px,${y-14}px)`}
  tip.classList.toggle("on",b>=0)});
cv.addEventListener("pointerleave",()=>{D.hover=-1;tip.classList.remove("on")});

/* ---------- Isi tiap adegan ---------- */
const fmt=(v,j)=>j===0?f(v,1):j===6?f(v,2):f(v,0);
let R={};
function build(){
  const {v,ah,m,w,purp,list,steps}=run;R={};
  S[0].innerHTML=`<div class="p-in">${K.map((k,j)=>`<div class="p-inr"><span>${k}</span><div class="p-pips">${[1,2,3,4,5].map(n=>`<i data-n="${n}"></i>`).join("")}</div><b>${v[j]}</b></div>`).join("")}</div>`;
  R.in=[...S[0].querySelectorAll(".p-inr")];
  // matriks
  S[1].innerHTML=`<div class="pmx"><span></span>${AB.map(a=>`<span class="h">${a}</span>`).join("")}${ah.M.map((r,i)=>`<span class="h">${AB[i]}</span>`+r.map((x,j)=>`<button type="button" tabindex="-1" class="c ${i===j?"d":x>1?"hi":x<1?"lo":"eq"}" style="--o:${x>1?(.3+.7*(x-1)/8).toFixed(2):1}" data-i="${i}" data-j="${j}">${frac(x)}</button>`).join("")).join("")}</div>`;
  R.mx=[...S[1].querySelectorAll(".c")];
  const pr=[];for(let i=0;i<8;i++)for(let j=0;j<8;j++)if(v[i]>v[j])pr.push([i,j,v[i]-v[j]]);
  pr.sort((a,b)=>b[2]-a[2]);R.pairs=pr.length?[pr[0],pr[Math.floor(pr.length/2)],pr[pr.length-1]]:[[0,1,0]];R.pin=null;
  // bobot
  R.adj=m.some(x=>Math.abs(x-1)>.001);
  const o=K.map((_,j)=>j).sort((a,b)=>w[b]-w[a]),mxw=Math.max(...w,...ah.w);R.ord=o;R.mxw=mxw;
  const hi=Math.max(...ah.w),big=K.filter((_,j)=>hi-ah.w[j]<1e-9);
  R.big=big.length===8?`Seluruh kriteria berbobot sama, ${f(hi*100)}%.`:`Bobot terbesar: <b>${big.join(", ")}</b>, ${big.length>1?"masing-masing ":""}${f(hi*100)}%.`;
  S[2].innerHTML=`<div class="p-w">${o.map(j=>`<div class="p-wr"><span>${K[j]}</span><div class="p-wb"><i></i></div><em>${R.adj?"×"+f(m[j],2):""}</em><b></b></div>`).join("")}</div>
    <div class="p-cr"><div><small>λ maks</small><b data-c="lam"></b></div><div><small>CI</small><b data-c="ci"></b></div><div class="on"><small>CR</small><b data-c="cr"></b></div><p>CR di bawah 0,1 menunjukkan penilaian konsisten.</p></div>`;
  R.wr=[...S[2].querySelectorAll(".p-wr")].map(e=>({i:e.querySelector("i"),m:e.querySelector("em"),b:e.querySelector("b")}));
  R.cr=Object.fromEntries([...S[2].querySelectorAll("[data-c]")].map(e=>[e.dataset.c,e]));
  // saringan
  S[3].innerHTML=`<div class="p-n"><b></b><span>laptop tersisa</span></div>`;R.n=S[3].querySelector("b");
  // tabel
  const T=list.slice(0,6);R.T=T;
  S[4].innerHTML=`<div class="tw"><table class="p-t"><thead><tr><th>Laptop</th>${AB.map((a,j)=>`<th class="r">${a}<small>${COST[j]?"biaya":"manfaat"}</small></th>`).join("")}</tr></thead><tbody>
    <tr class="wt"><td>Bobot</td>${w.map(x=>`<td class="r">${f(x,3)}</td>`).join("")}</tr>
    ${T.map(r=>`<tr class="v"><td>${esc(r.l[0].slice(r.l.brand.length+1))}</td>${AB.map(()=>'<td class="r"></td>').join("")}</tr>`).join("")}
    <tr class="id a"><td>A⁺ terbaik</td>${run.ip.map(x=>`<td class="r">${f(x,4)}</td>`).join("")}</tr><tr class="id b"><td>A⁻ terburuk</td>${run.im.map(x=>`<td class="r">${f(x,4)}</td>`).join("")}</tr></tbody></table></div>`;
  R.td=[...S[4].querySelectorAll("tr.v")].map(tr=>[...tr.children].slice(1));R.tb=S[4].querySelector("table");
  R.raw=T.map(({l})=>[l[1],l[2],Math.min(l[3],32),Math.min(l[4],1024),l[5],l[6],l[7],l[8]]);
  // hasil
  const a=list[0];
  S[6].innerHTML=`<div class="p-win"><div class="p-img">${img(a.l)}</div>
    <div class="p-res"><p class="label">Peringkat 1 dari ${list.length}</p><h3>${esc(a.l[0])}</h3><p class="p-v">V = <b></b></p>
    <ol>${list.slice(1,4).map((r,i)=>`<li style="--k:${i}"><span>${i+2}. ${esc(r.l[0])}</span><b>${f(r.s,4)}</b></li>`).join("")}</ol>
    <div class="p-act"><button type="button" class="pill pill-ink pill-lg" data-end="res">Lihat hasil</button><button type="button" class="pill pill-line pill-lg" data-end="why">Alasan pemilihan</button></div></div></div>`;
  R.v=S[6].querySelector(".p-v b");
  R.why=purp.length?`Bobot AHP dikalikan dengan penyesuaian tujuan penggunaan (${esc(purp.join(", "))}), kemudian dinormalisasi menjadi 100%.`:""}

function pairCap(i,j){
  const {v,ah}=run;if(i===j)return`${K[i]} dibandingkan dengan dirinya sendiri selalu bernilai <b>1</b>.`;
  const d=v[i]-v[j],x=ah.M[i][j];
  return d===0?`${K[i]} (${v[i]}) dan ${K[j]} (${v[j]}) sama penting, sehingga bernilai <b>1</b>.`
    :d>0?`${K[i]} (${v[i]}) terhadap ${K[j]} (${v[j]}): selisih ${d}, sehingga bernilai <b>${frac(x)}</b>.`
    :`${K[i]} (${v[i]}) terhadap ${K[j]} (${v[j]}): nilai kebalikan, sehingga bernilai <b>${frac(x)}</b>.`}
const setCap=h=>{if(stamp===h)return;stamp=h;cap.innerHTML=h;if(!RM)cap.animate([{opacity:0,transform:"translateY(8px)"},{opacity:1,transform:"none"}],{duration:380,easing:"cubic-bezier(.22,1,.36,1)"})};

/* ---------- Gambar adegan pada posisi p ---------- */
const DRAW=[
  p=>{R.in.forEach((e,j)=>{const n=Math.round(clamp(p*1.5*8-j,0,1)*run.v[j]);e.style.setProperty("--n",n);e.classList.toggle("on",n>=run.v[j]);
      [...e.querySelectorAll("i")].forEach((x,k)=>x.classList.toggle("on",k<n))});
    const t=Math.max(...run.v),g=K.filter((_,j)=>run.v[j]===t);
    setCap(g.length===8?`Seluruh kriteria bernilai ${t} sehingga bobot awalnya merata.`:`Nilai tertinggi <b>${t}</b> (${WORD[t]}): ${g.join(", ")}.`)},
  p=>{const n=Math.ceil(clamp(p*1.7)*64);R.mx.forEach((c,i)=>c.classList.toggle("on",i<n));
    const [i,j]=R.pin||R.pairs[Math.min(2,Math.floor(p*3))];R.mx.forEach(c=>c.classList.toggle("pick",+c.dataset.i===i&&+c.dataset.j===j));setCap(pairCap(i,j))},
  p=>{const {ah,w}=run,a=ease(clamp(p*3.2)),b=R.adj?ease(clamp((p-.52)*3.6)):0;
    R.ord.forEach((j,n)=>{const x=lerp(ah.w[j]*a,w[j],b),e=R.wr[n];e.i.style.width=(x/R.mxw*100).toFixed(2)+"%";e.b.textContent=f(x*100)+"%";e.m.style.opacity=R.adj&&p>.46?1:0});
    R.cr.lam.textContent=f(ah.lam*a,3);R.cr.ci.textContent=f(Math.max(ah.ci,0)*a,3);R.cr.cr.textContent=f(ah.cr*a,3);
    setCap(R.adj&&p>.46?R.why:R.big)},
  p=>{const st=run.steps,n=st.length,k=Math.min(n,Math.floor(p*1.25*(n+1)));D.mode="grid";D.stage=k;
    const now=k?st[k-1].left:L.length;if(R.k!==k){R.from=R.k==null||k<R.k?L.length:R.show;R.k=k;R.t0=performance.now()}
    const q=RM?1:clamp((performance.now()-R.t0)/420);R.show=Math.round(lerp(R.from,now,ease(q)));R.n.textContent=R.show;
    setCap(n?`<ul class="p-rules">${st.map((s,i)=>`<li class="${i<k?"on":""}"><span>${s.n}</span><b>${i<k?"−"+s.cut:""}</b></li>`).join("")}</ul>`:"Tidak ada syarat tambahan. Seluruh laptop diikutsertakan dalam perhitungan.")},
  p=>{const ph=p<.2?0:p<.46?1:p<.74?2:3,q=ph===1?ease(clamp((p-.2)*5)):ph===2?ease(clamp((p-.46)*5)):1;
    R.tb.dataset.ph=ph;
    R.td.forEach((r,i)=>r.forEach((td,j)=>{const x=R.raw[i][j],rr=R.T[i].R[j],y=R.T[i].V[j];
      td.textContent=ph===0?fmt(x,j):ph===1?(q<1?f(lerp(x,rr,q),x>2&&q<.9?1:3):f(rr,3)):f(lerp(rr,y,ph===2?q:1),4);
      td.classList.toggle("best",ph===3&&run.ip[j]!==run.im[j]&&y===run.ip[j])}));
    setCap(["Nilai asli dari spesifikasi dengan satuan yang berbeda-beda.","r = x ÷ √(jumlah x² satu kolom). Seluruh kriteria kini berskala sama.","y = bobot × r. Kriteria dengan nilai tinggi memiliki pengaruh lebih besar.",`A⁺ dan A⁻ ditentukan dari ${run.list.length} laptop yang memenuhi syarat. Untuk harga dan berat, nilai terkecil adalah yang terbaik.`][ph])},
  p=>{D.mode="map";D.stage=99;D.hot=p>.42?1:0;const a=run.list[0];
    setCap(p>.42?`V = D⁻ ÷ (D⁺ + D⁻)<br>${f(a.dn,6)} ÷ (${f(a.dp,6)} + ${f(a.dn,6)}) = <b>${f(a.s,4)}</b>`:`${run.list.length} laptop dipetakan menurut D⁺ dan D⁻.`)},
  ()=>{const q=RM?1:clamp((performance.now()-R.w0)/1200);R.v.textContent=f(run.list[0].s*ease(q),4);setCap(`Dari ${L.length} laptop, ${run.list.length} memenuhi syarat. Laptop ini memiliki nilai preferensi tertinggi.`)}];
box.addEventListener("pointerover",e=>{const c=e.target.closest(".pmx .c");R.pin=c?[+c.dataset.i,+c.dataset.j]:null;if(cur===1)DRAW[1](p)});

/* ---------- Pemutar ---------- */
function show(i,at=0){
  i=clamp(i,0,6);const first=i!==cur;cur=i;p=RM?1:at;stamp=null;R.k=null;R.pin=null;D.hover=-1;tip.classList.remove("on");
  box.dataset.s=i;S.forEach((s,k)=>{s.classList.toggle("on",k===i);s.inert=k!==i});cv.classList.toggle("on",i===3||i===5);
  $("procK").textContent=`Langkah ${i+1} dari 7`;$("procT").textContent=i===6?"Laptop terpilih":STEPS[i][0];$("procD").textContent=STEPS[i][1];
  if(first&&!RM)[$("procT"),$("procD")].forEach((e,k)=>e.animate([{opacity:0,transform:"translateY(34px)"},{opacity:1,transform:"none"}],{duration:760,delay:k*80,easing:"cubic-bezier(.22,1,.36,1)",fill:"backwards"}));
  if(i===5||i===3)D.mode=i===3?"grid":"map";
  if(i===6){R.w0=performance.now();setPlay(false);setTimeout(()=>{const e=S[6].querySelector(".p-img");if(!e||!box.classList.contains("open"))return;const r=e.getBoundingClientRect();spkBurst(r.left+r.width/2,r.top+r.height/2,34,Math.min(r.width*.75,300))},620)}
  nav.forEach((b,k)=>{b.classList.toggle("done",k<i);b.classList.toggle("on",k===i);b.setAttribute("aria-current",k===i?"step":"false");b.querySelector("b").style.transform=`scaleX(${k<i||i===6?1:0})`});
  $("procSkip").hidden=i===6;$("procPlay").hidden=RM;
  if(i<6){const n=nav[i];n.parentNode.scrollTo({left:n.offsetLeft-20,behavior:RM?"auto":"smooth"})}
  DRAW[i](p)}
function setPlay(v){playing=v&&!RM;$("procPlay").textContent=playing?"Jeda":cur===6?"Ulangi":"Putar"}
function loop(t){
  if(!box.classList.contains("open")||(SIG&&SIG.aborted)){raf=0;return}
  const dt=Math.min((t-last)/1000,.12);last=t;
  if(playing&&cur<6){p+=dt*1000/(DUR[cur]*speed);
    if(p>=1){p=1;DRAW[cur](1);show(cur+1);if(cur<6)playing=true}
    else nav[cur].querySelector("b").style.transform=`scaleX(${p.toFixed(3)})`}
  DRAW[cur](p);if(cur===3||cur===5)drawDots(dt,t);
  raf=requestAnimationFrame(loop)}

function open(r){
  run=r;build();seed();back=document.activeElement;
  box._off=[...document.body.children].filter(e=>e!==box&&!e.inert&&!("keep" in e.dataset));box._off.forEach(e=>e.inert=true);
  box.inert=false;box.classList.add("open");window.spkLock&&window.spkLock(true);
  speed=opened++?.62:1;                       // putaran berikutnya lebih cepat
  size();cur=-1;show(0);setPlay(true);last=performance.now();if(!raf)raf=requestAnimationFrame(loop);
  setTimeout(()=>{size();$(RM?"procSkip":"procPlay").focus({preventScroll:true})},80)}
function close(to){
  if(!box.classList.contains("open"))return;box.classList.remove("open");box.inert=true;(box._off||[]).forEach(e=>e.inert=false);window.spkLock&&window.spkLock(false);
  if(to&&run&&run.end)run.end(to);else if(back&&back.isConnected)back.focus({preventScroll:true})}
$("procX").addEventListener("click",()=>close("res"));
$("procSkip").addEventListener("click",()=>show(6));
$("procPlay").addEventListener("click",()=>{if(cur===6){show(0);setPlay(true)}else setPlay(!playing)});
nav.forEach(b=>b.addEventListener("click",()=>{const was=playing;show(+b.dataset.go);if(cur<6)setPlay(was||false)}));
box.addEventListener("click",e=>{const b=e.target.closest("[data-end]");if(b)close(b.dataset.end)});
addEventListener("keydown",e=>{if(!box.classList.contains("open"))return;
  if(e.key==="Escape"){e.preventDefault();close("res")}
  else if(e.key==="ArrowRight"){show(cur+1)}else if(e.key==="ArrowLeft"){show(cur-1);setPlay(playing)}},{signal:SIG});
addEventListener("resize",()=>{if(box.classList.contains("open"))size()},{signal:SIG});
window.spkProses={open,close};
})();
