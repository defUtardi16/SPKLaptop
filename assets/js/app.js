/* SPK Pemilihan Laptop - AHP & TOPSIS */
(()=>{
"use strict";
const SIG=window.spkPage?window.spkPage.signal:undefined;   // berhenti saat pindah halaman
// Pengali bobot per tujuan penggunaan
const PU={"Microsoft Office":[1,1,1,1,.6,1.3,1.2,1],"Microsoft Excel":[1,1.2,1.4,1,.6,1,1,1],"Programming":[1,1.3,1.4,1.2,.7,1,1,1],"SolidWorks":[1,1.4,1.4,1.1,2,.7,.7,1],"Desain/Editing":[1,1.3,1.3,1.2,1.6,.8,.8,1],"Lainnya":[1,1,1,1,1,1,1,1]};
const DEF_PURP=["Microsoft Office","Microsoft Excel"];
const gb=x=>x>=1024?(x/1024)+" TB":x+" GB";

let purp=new Set(DEF_PURP),last=null;const cmp=new Set();
// jumlah laptop selalu mengikuti isi database
document.querySelectorAll("[data-nl]").forEach(e=>{if(e.closest("#manifesto")){e.replaceWith(String(L.length));return}
  const t=e.querySelector(".wl>span")||e;t.textContent=L.length});
function weights(){const p=[...purp],use=p.length?p:["Lainnya"],m=Array(8).fill(0);
  use.forEach(k=>PU[k].forEach((x,j)=>m[j]+=x/use.length));
  const w=W0.map((x,j)=>x*m[j]),s=w.reduce((a,b)=>a+b);return w.map(x=>x/s)}

/* ---------- Animasi kecil ---------- */
function countUp(el,to,dec=0,dur=1100){
  if(RM){el.textContent=f(to,dec);return}
  const t0=performance.now();
  const step=t=>{const p=Math.min((t-t0)/dur,1),e=1-Math.pow(1-p,3);el.textContent=f(to*e,dec);if(p<1)requestAnimationFrame(step)};
  requestAnimationFrame(step)}

/* ---------- Rekomendasi ---------- */
$("bud").innerHTML=[8,10,12,15,20,25,30].map(v=>`<label class="chip"><input type="radio" name="bud" value="${v}"${v===20?" checked":""}><span>Rp${v} jt</span></label>`).join("");
$("purp").innerHTML=Object.keys(PU).map(k=>`<label class="chip"><input type="checkbox" value="${k}"${purp.has(k)?" checked":""}><span>${k}</span></label>`).join("");
const readPurp=()=>{purp=new Set([...document.querySelectorAll("#purp input:checked")].map(c=>c.value))};
$("purp").addEventListener("change",readPurp);

function why(r){const c=r.rel.map((x,j)=>[x,j]).sort((a,b)=>b[0]-a[0]).slice(0,2).map(a=>K[a[1]].toLowerCase());
  return`Unggul di ${c[0]} dan ${c[1]}. ${r.l[9]}.`}

function search(){
  const g=id=>+$(id).value,bud=+document.querySelector("input[name=bud]:checked").value;
  const list=L.filter(l=>l[1]<=bud&&l[3]>=g("ram")&&l[4]>=g("ssd")&&l[7]<=g("brt")&&l[6]>=g("bat")&&l[8]>=g("gar")&&l[5]>=g("gpu")&&(l.year||0)>=g("thn"));
  if(list.length<2){
    last=null;
    $("res").innerHTML=`<div class="empty rise"><p class="label">Hasil</p><h3>Hanya ${list.length} laptop yang cocok</h3><p>Longgarkan syarat minimum, misalnya RAM, berat, atau baterai, atau naikkan anggaranmu.</p></div>`;
    tops();return}
  const w=weights(),T=topsis(list,w);T.rows.sort((a,b)=>b.s-a.s);last={T,w};
  const t=T.rows[0],l=t.l;
  $("res").innerHTML=`<article class="winner rise" data-n="${esc(l[0])}" data-cursor="Detail" tabindex="0" role="button" aria-label="Lihat spesifikasi ${esc(l[0])}">
      <div class="winner-top"><span class="tag">Peringkat 01</span><span>${list.length} laptop lolos syarat</span></div>
      <div class="winner-txt">
        <h3>${esc(l[0])}</h3>
        <div><span class="vi" id="vi">${f(t.s,4)}</span><p class="vi-l">Nilai preferensi V<sub>i</sub></p></div>
        <p class="specs">Rp${f(l[1])} jt · ${l[3]} GB RAM · ${gb(l[4])} SSD · ${f(l[7],2)} kg · ${l[6]} jam</p>
        <p class="why">${why(t)}</p>
      </div>
      <div class="winner-img">${img(l)}</div>
    </article>
    <ol class="runners stagger">${T.rows.slice(1,6).map((r,i)=>`<li style="--k:${i}" data-n="${esc(r.l[0])}" data-cursor="Detail" tabindex="0" role="button">
      <span class="rn">${pad2(i+2)}</span><div class="th">${img(r.l,false)}</div>
      <div><b>${esc(r.l[0])}</b><small>Rp${f(r.l[1])} jt · ${r.l[3]} GB · ${f(r.l[7],2)} kg</small></div>
      <div class="score">${f(r.s,4)}<div class="meter"><i style="--w:${(r.s/t.s*100).toFixed(1)}%"></i></div></div></li>`).join("")}</ol>
    <div class="meta-row"><span>AHP–TOPSIS · 8 kriteria</span><a href="#topsis">Lihat perhitungannya →</a></div>`;
  countUp($("vi"),t.s,4);
  tops()}

$("form").addEventListener("submit",e=>{
  e.preventDefault();readPurp();
  const b=$("go"),r=$("res");b.classList.add("busy");r.classList.add("busy");
  setTimeout(()=>{search();renderCatalog();r.classList.remove("busy");b.classList.remove("busy");
    if(innerWidth<900)r.scrollIntoView({behavior:RM?"auto":"smooth",block:"start"})},RM?0:480)});
$("form").addEventListener("reset",()=>setTimeout(()=>{readPurp();search();renderCatalog()},0));

/* ---------- Katalog ---------- */
$("fb").innerHTML='<option value="">Semua merek</option>'+BR.map(b=>`<option>${b}</option>`).join("");
$("fk").innerHTML='<option value="">Semua kategori</option>'+[...new Set(L.map(l=>l.cat))].map(k=>`<option>${k}</option>`).join("");
function fillSeries(){const b=$("fb").value;
  $("fs").innerHTML='<option value="">Semua seri</option>'+[...new Set(L.filter(l=>!b||l.brand===b).map(l=>l.series))].map(x=>`<option>${x}</option>`).join("")}
fillSeries();
$("fy").innerHTML='<option value="">Semua tahun</option>'+[...new Set(L.map(l=>l.year))].sort((a,b)=>b-a).map(y=>`<option value="${y}">Rilis ${y}</option>`).join("");
const STEP=24;let scores={},lim=12;
let catRows=[];
const cardHtml=(r,i)=>{const l=r.l,on=cmp.has(l[0]);
  return`<article class="card${on?" on":""}" style="--k:${Math.min(i,10)}" data-n="${esc(l[0])}" data-cursor="Detail" tabindex="0">
      <div class="card-img"><span class="card-rank">#${pad2(r.rank)}</span>${img(l)}</div>
      <div class="card-tags"><span>${l.brand}</span><span>${l.cat}</span>${l.year?`<span>${l.year}</span>`:""}</div>
      <h3>${esc(l[0].slice(l.brand.length+1))}</h3>
      <p class="card-spec">${l[3]} GB · ${gb(l[4])} · ${f(l[7],2)} kg · ${l[6]} jam</p>
      <div class="card-foot"><div class="price"><small>Rp</small>${f(l[1])}<small> jt</small></div><div class="sc">Skor<b>${f(r.s,2)}</b></div></div>
      <button type="button" class="pill ${on?"pill-ink":"pill-ghost"} cmpbtn" data-cursor="Pilih" data-n="${esc(l[0])}" aria-pressed="${on}">${on?"Dipilih":"Bandingkan"}</button>
    </article>`};
function moreBtn(){const left=catRows.length-Math.min(lim,catRows.length);
  $("more").hidden=left<=0;
  $("moreTxt").textContent=$("moreTxt").dataset.t=left>STEP?`Tampilkan ${STEP} lagi · sisa ${left}`:`Tampilkan ${left} lagi`}
function renderCatalog(){
  const S=topsis(L,weights()).rows.sort((a,b)=>b.s-a.s);S.forEach((r,i)=>r.rank=i+1);
  scores=Object.fromEntries(S.map(r=>[r.l[0],r.s]));
  rankOf=Object.fromEntries(S.map(r=>[r.l[0],r.rank]));
  const q=$("q").value.trim().toLowerCase(),fb=$("fb").value,fs=$("fs").value,fk=$("fk").value,fr=+$("fr").value,fp=+$("fp").value,fy=+$("fy").value;
  catRows=S.filter(({l})=>l[0].toLowerCase().includes(q)&&(!fb||l.brand===fb)&&(!fs||l.series===fs)&&(!fk||l.cat===fk)&&l[3]>=fr&&l[1]<=fp&&(!fy||l.year===fy));
  $("tb").innerHTML=catRows.length?catRows.slice(0,lim).map(cardHtml).join(""):`<div class="empty"><p class="label">Kosong</p><h3>Tidak ada yang cocok</h3><p>Coba longgarkan filter di atas.</p></div>`;
  moreBtn();
  $("cnt").textContent=`${catRows.length} dari ${L.length} model`;
  renderCompare()}
// tambah kartu berikutnya tanpa menggambar ulang yang sudah tampil
function moreCatalog(){const from=lim;lim+=STEP;
  $("tb").insertAdjacentHTML("beforeend",catRows.slice(from,lim).map((r,i)=>cardHtml(r,i)).join(""));moreBtn()}

function renderCompare(){
  const C=L.filter(l=>cmp.has(l[0]));
  $("trayTxt").textContent=`${cmp.size}/3 dipilih`;
  $("tray").classList.toggle("show",cmp.size>0);
  if(C.length<2){$("cmp").innerHTML="";return}
  const rows=K.map((k,j)=>{const v=C.map(c=>c[j+1]),b=COST[j]?Math.min(...v):Math.max(...v);
    return`<tr><td>${k}</td>${v.map(x=>`<td class="r${x===b?" best":""}">${f(x,x%1?2:0)}</td>`).join("")}</tr>`}).join("");
  $("cmp").innerHTML=`<div class="cmp-panel rise"><div class="cmp-head"><p class="label">Perbandingan ${C.length} laptop</p><button type="button" class="pill pill-white" data-clear>Kosongkan</button></div>
    <div class="tw"><table><thead><tr><th>Kriteria</th>${C.map(c=>`<th class="r">${esc(c[0])}</th>`).join("")}</tr></thead>
    <tbody>${rows}<tr><td><b>Skor TOPSIS</b></td>${C.map(c=>`<td class="r"><b>${f(scores[c[0]],4)}</b></td>`).join("")}</tr></tbody></table></div></div>`}

function clearCmp(){cmp.clear();document.querySelectorAll(".card.on").forEach(c=>{c.classList.remove("on");const b=c.querySelector(".cmpbtn");b.className="pill pill-ghost cmpbtn";b.textContent="Bandingkan";b.setAttribute("aria-pressed","false")});renderCompare()}
$("tb").addEventListener("click",e=>{
  const b=e.target.closest(".cmpbtn");if(!b)return;const n=b.dataset.n;
  if(cmp.has(n))cmp.delete(n);
  else if(cmp.size<3)cmp.add(n);
  else{$("trayTxt").textContent="Maksimal 3";setTimeout(()=>$("trayTxt").textContent=`${cmp.size}/3 dipilih`,1400);return}
  const on=cmp.has(n);b.closest(".card").classList.toggle("on",on);
  b.className=`pill ${on?"pill-ink":"pill-ghost"} cmpbtn`;b.textContent=on?"Dipilih":"Bandingkan";b.setAttribute("aria-pressed",on);
  renderCompare()});
$("cmp").addEventListener("click",e=>{if(e.target.closest("[data-clear]"))clearCmp()});
$("trayClear").addEventListener("click",clearCmp);
$("more").addEventListener("click",moreCatalog);
let qt;const refilter=()=>{lim=12;renderCatalog()};
$("q").addEventListener("input",()=>{clearTimeout(qt);qt=setTimeout(refilter,180)});
["fs","fk","fr","fp","fy"].forEach(i=>$(i).addEventListener("change",refilter));
$("fb").addEventListener("change",()=>{fillSeries();refilter()});

/* ---------- Panel spesifikasi ---------- */
const spec=$("spec"),sb=$("specBody");let lastFocus=null,rankOf={};
function openSpec(n){
  const l=L.find(x=>x[0]===n);if(!l)return;const s=SPEC[n]||{};
  const host=s.url?new URL(s.url).hostname.replace(/^www\./,""):"";
  const R=[["Tahun rilis",s.year&&String(s.year)],["Prosesor",s.cpu],["Grafis",s.gpu],["Layar",s.scr],["RAM",`${l[3]} GB`],["Penyimpanan",`SSD ${gb(l[4])}`],
    ["Port",s.port],["Konektivitas",s.net],["Baterai",`${s.bat?s.bat+" · ":""}sekitar ${l[6]} jam pemakaian`],["Berat",`${f(l[7],2)} kg`],
    ["Sistem operasi",s.os],["Upgrade",l[9]],["Garansi",`${l[8]} tahun`],["Lainnya",s.more]].filter(r=>r[1]);
  const sc=scores[n];
  sb.innerHTML=`<div class="spec-hero"><div class="spec-img">${img(l)}</div>
      <div class="spec-tags"><span>${l.brand}</span><span>${l.cat}</span>${s.year?`<span>Rilis ${s.year}</span>`:""}${rankOf[n]?`<span>Peringkat #${pad2(rankOf[n])}</span>`:""}</div>
      <h2 id="specTitle" class="spec-title">${esc(l[0])}</h2></div>
    <div class="spec-kpi">
      <div><small>${l.db?"Harga rilis, perkiraan":"Harga kisaran"}</small><b>Rp${f(l[1])}<em> jt</em></b></div>
      <div><small>Skor TOPSIS</small><b>${sc!=null?f(sc,4):"–"}</b></div>
      <div><small>Skor prosesor</small><b>${l[2]}<em>/100</em></b></div>
      <div><small>Skor GPU</small><b>${l[5]}<em>/100</em></b></div></div>
    <dl class="spec-list">${R.map((r,i)=>`<div style="--i:${i}"><dt>${r[0]}</dt><dd>${esc(r[1])}</dd></div>`).join("")}</dl>
    <p class="spec-note">${l.db?"Konfigurasi umum model ini, dirangkum dari spesifikasi resmi produsen. Harga adalah perkiraan saat rilis di Indonesia, dan jam baterai ditaksir dari kapasitas baterai. "+(pic(l)?"Foto produk dari situs resmi produsen, hanya untuk identifikasi.":"Gambar di atas ilustrasi, bukan foto produk.")+"":"Konfigurasi umum yang beredar di pasaran, diringkas dari halaman resmi produsen. Detail bisa berbeda per varian atau SKU, jadi cek lagi sebelum membeli."}</p>
    ${s.url?`<a class="spec-link" href="${esc(s.url)}" target="_blank" rel="noopener noreferrer" data-cursor="Buka">
      <span><small>Situs resmi produk</small><b>${esc(host)}</b></span><span class="spec-arrow" aria-hidden="true">↗</span></a>`:""}`;
  sb.scrollTop=0;lastFocus=document.activeElement;
  spec.inert=false;spec.setAttribute("aria-hidden","false");spec.classList.add("open");window.spkLock&&window.spkLock(true);
  setTimeout(()=>$("specClose").focus({preventScroll:true}),60)}
function closeSpec(){if(!spec.classList.contains("open"))return;
  spec.classList.remove("open");spec.setAttribute("aria-hidden","true");spec.inert=true;window.spkLock&&window.spkLock(false);
  if(lastFocus&&lastFocus.focus)lastFocus.focus({preventScroll:true})}
spec.addEventListener("click",e=>{if(e.target.closest("[data-close]"))closeSpec()});
addEventListener("keydown",e=>{if(e.key==="Escape")closeSpec()},{signal:SIG});
function bindOpen(root){
  root.addEventListener("click",e=>{if(e.target.closest(".cmpbtn,a"))return;const t=e.target.closest("[data-n]");if(t&&!t.classList.contains("cmpbtn"))openSpec(t.dataset.n)});
  root.addEventListener("keydown",e=>{if(e.key!=="Enter"&&e.key!==" ")return;const t=e.target;if(t.matches&&t.matches("[data-n]:not(.cmpbtn)")){e.preventDefault();openSpec(t.dataset.n)}})}
bindOpen($("tb"));bindOpen($("res"));

/* ---------- AHP & survei ---------- */
const order=K.map((k,i)=>[k,W0[i]]).sort((a,b)=>b[1]-a[1]),mxw=order[0][1];
$("wb").innerHTML=order.map(([k,w],i)=>`<div class="wrow" style="--k:${i}"><span>${k}</span><div class="wbar"><i style="--w:${(w/mxw*100).toFixed(1)}%"></i></div><b>${f(w*100)}%</b></div>`).join("");
$("cr").textContent=f(A.cr,3);
$("crl").textContent="Rasio konsistensi · "+(A.cr<.1?"konsisten, di bawah 0,1":"perlu ditinjau");
$("mx").innerHTML=`<table><thead><tr><th></th>${K.map(k=>`<th class="r">${k}</th>`).join("")}</tr></thead><tbody>${G.map((r,i)=>`<tr><td><b>${K[i]}</b></td>${r.map(v=>`<td class="r">${f(v,2)}</td>`).join("")}</tr>`).join("")}</tbody></table>`;
const N=[["Ranking laptop",15],["Perbandingan spek",15],["Tampilan sederhana",15],["Akses lewat ponsel",15],["Rekomendasi otomatis",14],["Input anggaran",14],["Pilih prioritas",14],["Detail spesifikasi",14],["Alasan rekomendasi",14]];
$("need").innerHTML=N.map((r,i)=>`<div class="nrow" style="--k:${i}"><span>${r[0]}</span><div class="wbar"><i style="--w:${(r[1]/15*100).toFixed(1)}%"></i></div><b>${f(r[1]/15*100,0)}%</b></div>`).join("");

/* ---------- Langkah TOPSIS ---------- */
function tops(){
  const box=$("tp");
  if(!last){box.innerHTML=`<div class="empty"><p class="label">Belum ada data</p><h3>Jalankan pencarian dulu</h3><p>Isi kebutuhan di bagian Rekomendasi, lalu tekan Cari rekomendasi.</p></div>`;return}
  const openIdx=[...box.querySelectorAll("details")].map((d,i)=>d.open?i:-1).filter(i=>i>=0);
  const {T,w}=last,MAXR=15,R=T.rows.slice(0,MAXR),cut=T.rows.length>MAXR?` Tabel menampilkan ${MAXR} teratas dari ${T.rows.length} laptop yang lolos syarat.`:"";
  const tb=(h,rows)=>`<div class="tw"><table><thead><tr><th>Alternatif</th>${h.map(x=>`<th class="r">${x}</th>`).join("")}</tr></thead><tbody>${rows}</tbody></table></div>`;
  const rw=fn=>R.map(r=>`<tr><td>${esc(r.l[0])}</td>${fn(r)}</tr>`).join("");
  const B=[
    ["Bobot kriteria","Bobot AHP yang sudah disesuaikan dengan tujuan penggunaan pilihanmu.",tb(K,`<tr><td>Bobot</td>${w.map(x=>`<td class="r">${f(x,4)}</td>`).join("")}</tr>`)],
    ["Matriks terbobot","Nilai ternormalisasi dikali bobot (y = w · r). Harga dan berat adalah kriteria biaya, sisanya kriteria manfaat."+cut,tb(K,rw(r=>r.V.map(v=>`<td class="r">${f(v,4)}</td>`).join("")))],
    ["Solusi ideal","A⁺ berisi nilai terbaik tiap kriteria, A⁻ berisi nilai terburuk.",tb(K,`<tr><td>A⁺ ideal positif</td>${T.ip.map(v=>`<td class="r">${f(v,4)}</td>`).join("")}</tr><tr><td>A⁻ ideal negatif</td>${T.im.map(v=>`<td class="r">${f(v,4)}</td>`).join("")}</tr>`)],
    ["Jarak dan preferensi","V = D⁻ / (D⁺ + D⁻). Semakin mendekati 1, semakin dekat ke solusi ideal."+cut,tb(["D⁺","D⁻","V","Peringkat"],R.map((r,i)=>`<tr><td>${esc(r.l[0])}</td><td class="r">${f(r.dp,4)}</td><td class="r">${f(r.dn,4)}</td><td class="r"><b>${f(r.s,4)}</b></td><td class="r">${i+1}</td></tr>`).join(""))]];
  const open=openIdx.length?openIdx:[3];
  box.innerHTML=B.map((b,i)=>`<details class="acc"${open.includes(i)?" open":""}><summary><span class="acc-n">${pad2(i+1)}</span><span class="acc-t">${b[0]}</span></summary><p class="acc-d">${b[1]}</p>${b[2]}</details>`).join("")}

/* ---------- Hero, marquee, teks ---------- */
const FL=[["Apple MacBook Air M3",3,13,17,-8,.6],["Lenovo Legion 5",71,8,21,6,1.2],["ASUS ROG Zephyrus G14",77,57,18,-5,.9],["Lenovo ThinkPad X1 Carbon Gen 11",15,60,16,7,1.1],["Dell XPS 13",43,3,12,3,.5],["HP OMEN 16",51,67,15,-4,1.4],["MSI Prestige 14",-3,42,12,10,.8],["Samsung Galaxy Book3 Pro",88,34,11,-9,.7]];
$("floatField").innerHTML=FL.map(([n,x,y,w,r],i)=>`<div class="float" style="--x:${x}%;--y:${y}%;--w:${w}vw;--r:${r}deg;--in:${(.15+i*.07).toFixed(2)}s"><div class="float-in" style="--dur:${6+i%3*1.5}s;--dl:-${i*1.3}s"><img src="${IMG[n]}" alt=""></div></div>`).join("");
const floats=[...document.querySelectorAll(".float")].map((el,i)=>({el,d:FL[i][5]}));

const words=BR.map(b=>`<span>${b}</span>`).join("");
$("marquee").innerHTML=words+words;

(function splitWords(el){
  const out=[];
  el.childNodes.forEach(n=>{const hl=n.nodeType===1;n.textContent.split(/(\s+)/).forEach(p=>{if(!p)return;out.push(/^\s+$/.test(p)?" ":`<span class="w${hl?" hl":""}">${esc(p)}</span>`)})});
  el.innerHTML=out.join("")})($("manifesto"));
const mWords=[...document.querySelectorAll("#manifesto .w")];

const fw=$("footWord");fw.innerHTML=[...fw.textContent].map((c,i)=>`<span style="--k:${i}" aria-hidden="true">${c}</span>`).join("");
$("year").textContent="© "+new Date().getFullYear();

/* ---------- Muncul saat di-scroll ---------- */
const io=new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting)return;const t=e.target;t.classList.add("in");
  t.querySelectorAll("[data-count]").forEach(c=>countUp(c,+c.dataset.count,0,1300));io.unobserve(t)}),{threshold:.12,rootMargin:"0px 0px -6% 0px"});
document.querySelectorAll("[data-reveal],#footWord").forEach(el=>io.observe(el));

/* ---------- Loop scroll & parallax ---------- */
const cards=[...document.querySelectorAll(".scard")];
let mx=0,my=0,cx=0,cy=0,vh=innerHeight;
addEventListener("resize",()=>{vh=innerHeight},{signal:SIG});
addEventListener("pointermove",e=>{if(e.pointerType!=="mouse")return;mx=e.clientX/innerWidth-.5;my=e.clientY/innerHeight-.5},{passive:true,signal:SIG});
function frame(){
  if(SIG&&SIG.aborted)return;
  const sy=scrollY;
  if(sy<vh*1.2){cx+=(mx-cx)*.06;cy+=(my-cy)*.06;
    floats.forEach(({el,d})=>{el.style.translate=`${(-cx*40*d).toFixed(1)}px ${(-cy*30*d-sy*.22*d).toFixed(1)}px`})}
  // kata manifesto menyala satu per satu
  const mr=$("manifesto").getBoundingClientRect();
  if(mr.top<vh&&mr.bottom>0){const p=Math.min(Math.max((vh*.82-mr.top)/(mr.height+vh*.25),0),1),n=Math.round(p*mWords.length);
    mWords.forEach((w,i)=>w.classList.toggle("on",i<n))}
  // kartu bertumpuk
  cards.forEach((c,i)=>{
    const r=c.getBoundingClientRect();if(r.bottom<-50||r.top>vh+50)return;
    const st=parseFloat(getComputedStyle(c).top)||0,d=r.top-st;
    let rot=0,tx=0,sc=1,dim=0;
    if(d>1){const t=Math.min(d/vh,1);rot=t*(i%2?-8:8);tx=t*(i%2?-5:5)}
    const nx=cards[i+1];
    if(nx){const nr=nx.getBoundingClientRect(),nst=parseFloat(getComputedStyle(nx).top)||0,t=1-Math.min(Math.max((nr.top-nst)/vh,0),1);sc=1-t*.07;dim=t}
    const inner=c.firstElementChild;
    inner.style.transform=`translateX(${tx.toFixed(2)}%) rotate(${rot.toFixed(2)}deg) scale(${sc.toFixed(3)})`;
    inner.style.filter=dim>.01?`brightness(${(1-dim*.35).toFixed(3)})`:""});
  requestAnimationFrame(frame)}

/* ---------- Mulai ---------- */
search();renderCatalog();
function start(){document.body.classList.remove("is-loading");document.body.classList.add("ready")}
if(RM){$("loader").remove();start();
  mWords.forEach(w=>w.classList.add("on"));document.querySelectorAll("[data-reveal],#footWord").forEach(el=>el.classList.add("in"))}
else if(window.spkSoft){$("loader").remove();start();requestAnimationFrame(frame)}   // datang dari halaman lain tanpa reload: loader dilewati
else{
  requestAnimationFrame(frame);
  const ln=$("loaderNum"),t0=performance.now(),dur=1300;
  const tick=t=>{const p=Math.min((t-t0)/dur,1);ln.textContent=Math.round((1-Math.pow(1-p,2.2))*100);
    if(p<1)requestAnimationFrame(tick);
    else{$("loader").classList.add("done");setTimeout(start,250);setTimeout(()=>$("loader").remove(),1200)}};
  requestAnimationFrame(tick)}

})();
