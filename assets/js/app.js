/* SPK Pemilihan Laptop - AHP & TOPSIS */
(()=>{
"use strict";
const SIG=window.spkPage?window.spkPage.signal:undefined;   // berhenti saat pindah halaman
// Pengali bobot per tujuan penggunaan
const PU={"Microsoft Office":[1,1,1,1,.6,1.3,1.2,1],"Microsoft Excel":[1,1.2,1.4,1,.6,1,1,1],"Programming":[1,1.3,1.4,1.2,.7,1,1,1],"SolidWorks":[1,1.4,1.4,1.1,2,.7,.7,1],"Desain/Editing":[1,1.3,1.3,1.2,1.6,.8,.8,1],"Lainnya":[1,1,1,1,1,1,1,1]};
const DEF_PURP=["Microsoft Office","Microsoft Excel"];
const gb=x=>x>=1024?(x/1024)+" TB":x+" GB";

let purp=new Set(DEF_PURP),last=null,catW=null;const cmp=new Set();
// jumlah laptop selalu mengikuti isi database
document.querySelectorAll("[data-nl]").forEach(e=>{if(e.closest("#manifesto")){e.replaceWith(String(L.length));return}
  const w=e.querySelector(".wl");if(w)w.innerHTML=[...String(L.length)].map((c,i)=>`<span style="--i:${i}">${c}</span>`).join("");else e.textContent=L.length});
/* Bobot pengguna: nilai 1-5 -> matriks berpasangan -> AHP -> dikali penyesuaian tujuan pakai.
   Dihitung dari kriteria yang sudah dinilai saja, jadi bisa tampil sejak jawaban pertama. */
let lk=Array(8).fill(0);
try{const v=JSON.parse(sessionStorage.getItem("spk-lk"));if(Array.isArray(v)&&v.length===8&&v.every(x=>Number.isInteger(x)&&x>=0&&x<=5))lk=v}catch(e){}
function mult(){const p=[...purp],use=p.length?p:["Lainnya"],m=Array(8).fill(0);
  use.forEach(k=>PU[k].forEach((x,j)=>m[j]+=x/use.length));return m}
function mine(){const idx=K.map((_,j)=>j).filter(j=>lk[j]);if(!idx.length)return null;
  const ah=ahp(likertM(idx.map(j=>lk[j]))),mm=mult(),m=idx.map(j=>mm[j]),a=ah.w.map((x,i)=>x*m[i]),t=a.reduce((p,c)=>p+c,0);
  return{idx,ah,m,w:a.map(x=>x/t),full:idx.length===8}}

/* ---------- Animasi kecil ---------- */
function countUp(el,to,dec=0,dur=1100){
  if(RM){el.textContent=f(to,dec);return}
  const t0=performance.now();
  const step=t=>{const p=Math.min((t-t0)/dur,1),e=1-Math.pow(1-p,3);el.textContent=f(to*e,dec);if(p<1)requestAnimationFrame(step)};
  requestAnimationFrame(step)}

// angka yang meluncur dari nilai terakhir ke nilai baru
function slide(el,to,suf="%",dec=1,dur=650){
  const from=el._c||0,id=el._id=(el._id||0)+1;
  if(RM||from===to){el._c=to;el.textContent=f(to,dec)+suf;return}
  const t0=performance.now();
  const step=t=>{if(el._id!==id)return;const p=Math.min((t-t0)/dur,1);el._c=from+(to-from)*(1-Math.pow(1-p,3));el.textContent=f(el._c,dec)+suf;if(p<1)requestAnimationFrame(step)};
  requestAnimationFrame(step)}
const blank=el=>{el._id=(el._id||0)+1;el._c=0;el.textContent="–"};
const swap=(el,t)=>{el.textContent=t;el.dataset.t=t};      // tombol dengan teks bergulir

/* ---------- Rekomendasi ---------- */
$("bud").innerHTML=[8,10,12,15,20,25,30].map(v=>`<label class="chip"><input type="radio" name="bud" value="${v}"${v===20?" checked":""}><span>Rp${v} jt</span></label>`).join("");
$("purp").innerHTML=Object.keys(PU).map(k=>`<label class="chip"><input type="checkbox" value="${k}"${purp.has(k)?" checked":""}><span>${k}</span></label>`).join("");
const readPurp=()=>{purp=new Set([...document.querySelectorAll("#purp input:checked")].map(c=>c.value))};

/* Skala 1-5 per kriteria */
const WORD=["","Tidak penting","Kurang penting","Cukup penting","Penting","Sangat penting"];
const HINT=["Semakin murah semakin baik","Kecepatan pemrosesan","Kelancaran multitasking","Kapasitas file dan aplikasi","Grafis, 3D, dan game","Daya tahan tanpa pengisian","Kemudahan dibawa","Masa garansi resmi"];
$("lk").innerHTML=K.map((k,j)=>`<div class="lk-row" role="radiogroup" aria-labelledby="lk-${j}">
    <div class="lk-name"><b id="lk-${j}">${k}</b><small>${HINT[j]}</small></div>
    <div class="lk-opts"><i class="lk-fill" aria-hidden="true"></i>${[1,2,3,4,5].map(n=>`<label><input type="radio" name="lk${j}" value="${n}" autocomplete="off" aria-label="${n}, ${WORD[n].toLowerCase()}"${lk[j]===n?" checked":""}><span>${n}</span></label>`).join("")}</div>
    <output class="lk-w" aria-hidden="true">–</output></div>`).join("");
const lkRows=[...document.querySelectorAll(".lk-row")].map(d=>({d,t:d.querySelector("small"),w:d.querySelector(".lk-w")}));

/* Syarat minimum. off = pilihan "Bebas" */
const FILT=[
  {id:"bud",n:v=>`Harga sampai Rp${v}\u00a0jt`,ok:(l,v)=>l[1]<=v},
  {id:"ram",n:v=>`RAM ${v} GB ke atas`,s:v=>`RAM ${v} GB`,ok:(l,v)=>l[3]>=v},
  {id:"gpu",n:()=>"GPU dedicated",s:()=>"GPU dedicated",ok:(l,v)=>l[5]>=v},
  {id:"ssd",n:v=>`SSD ${gb(v)} ke atas`,s:v=>`SSD ${gb(v)}`,ok:(l,v)=>l[4]>=v},
  {id:"brt",off:9,n:v=>`Berat sampai ${f(v,v%1?1:0)} kg`,s:v=>`${f(v,v%1?1:0)} kg`,ok:(l,v)=>l[7]<=v},
  {id:"bat",n:v=>`Baterai ${v} jam ke atas`,s:v=>`${v} jam`,ok:(l,v)=>l[6]>=v},
  {id:"gar",n:v=>`Garansi ${v} tahun ke atas`,s:v=>`Garansi ${v} th`,ok:(l,v)=>l[8]>=v},
  {id:"thn",off:2020,n:v=>`Rilis ${v} ke atas`,s:v=>`${v}+`,ok:(l,v)=>(l.year||0)>=v}];
const val=id=>id==="bud"?+document.querySelector("input[name=bud]:checked").value:+$(id).value;
const active=()=>FILT.map(F=>({F,v:val(F.id)})).filter(({F,v})=>v!==(F.off||0));
const key=()=>JSON.stringify([lk,[...purp].sort(),FILT.map(F=>val(F.id))]);

/* Profil kebutuhan: segi delapan yang ditarik keluar oleh setiap jawaban */
let prad=null;
function profile(){
  $("res").classList.remove("stale");
  $("res").innerHTML=`<div class="prof rise"><div class="prof-top"><p class="label">Profil kebutuhan</p><span id="profN"></span></div>
    <svg class="radar" id="profR" role="img" aria-label="Grafik nilai kebutuhan untuk 8 kriteria"></svg><p class="prof-t" id="profT"></p></div>`;
  prad=spkRadar($("profR"),["a"])}

/* Semua yang ikut berubah begitu satu jawaban diisi */
function live(){
  const M=mine(),n=M?M.idx.length:0,full=n===8;
  $("lkN").textContent=`${n}/8 terisi`;$("lkN").classList.toggle("ok",full);
  lkRows.forEach((r,j)=>{const v=lk[j];r.d.style.setProperty("--n",v);r.d.classList.toggle("on",!!v);if(v)r.d.classList.remove("miss");
    r.t.textContent=v?WORD[v]:HINT[j];v?slide(r.w,M.w[M.idx.indexOf(j)]*100):blank(r.w)});
  const old=last&&last.key!==key();
  swap($("goTxt"),!full?`${8-n} kriteria belum dinilai`:last?"Hitung ulang":"Hitung rekomendasi");
  $("res").classList.toggle("stale",!!old);
  $("reqSum").textContent=active().filter(x=>x.F.s).map(x=>x.F.s(x.v)).join(" · ")||"Bebas";
  if(prad){prad.set(0,lk.map(v=>v/5));$("profN").textContent=`${n}/8`;
    document.querySelectorAll("#profR .rd-t").forEach((t,j)=>t.classList.toggle("on",!!lk[j]));
    const o=M?M.idx.map((j,i)=>[K[j],M.w[i]]).sort((a,b)=>b[1]-a[1]):[];
    $("profT").innerHTML=!n?"Setiap nilai yang diisi membentuk satu sudut pada grafik.":full?`Bobot tertinggi: <b>${o[0][0]} ${f(o[0][1]*100)}%</b>, diikuti ${o[1][0]} ${f(o[1][1]*100)}%. Data siap dihitung.`:`Bobot tertinggi sementara: <b>${o[0][0]}</b>. Sebanyak ${8-n} kriteria belum dinilai.`}
  renderAhp(M)}

$("form").addEventListener("change",e=>{
  const m=/^lk(\d)$/.exec(e.target.name||"");
  if(m){lk[+m[1]]=+e.target.value;try{sessionStorage.setItem("spk-lk",JSON.stringify(lk))}catch(x){}
    if(!RM)e.target.nextElementSibling.animate([{transform:"scale(.7)"},{transform:"scale(1.18)"},{transform:"none"}],{duration:420,easing:"cubic-bezier(.22,1,.36,1)"});
    const r=e.target.nextElementSibling.getBoundingClientRect();spkBurst(r.left+r.width/2,r.top+r.height/2,8,44)}
  readPurp();live()});

/* Saring, hitung TOPSIS, lalu siapkan bahan untuk panel proses */
function compute(){
  const M=mine(),act=active();let left=L.slice();const out=new Map(),steps=[];
  act.forEach(({F,v},i)=>{const keep=left.filter(l=>F.ok(l,v)||(out.set(l,i),false));steps.push({n:F.n(v),cut:left.length-keep.length,left:keep.length});left=keep});
  catW=M.w;prad=null;
  if(left.length<2){last=null;return{left,act}}
  const T=topsis(left,M.w);T.rows.sort((a,b)=>b.s-a.s);last={T,M,w:M.w,lk:lk.slice(),purp:[...purp],key:key()};
  last.run={list:T.rows,out,steps,v:last.lk,ah:M.ah,m:M.m,w:M.w,purp:last.purp,ip:T.ip,im:T.im,end:to=>{showResult();toResult();if(to==="why")toggleWhy(true)}};
  return last}

function showEmpty({left,act}){
  // syarat mana yang kalau dilepas paling banyak menambah pilihan
  const alt=act.map(x=>[x.F.n(x.v),L.filter(l=>act.every(y=>y===x||y.F.ok(l,y.v))).length]).sort((a,b)=>b[1]-a[1])[0];
  $("res").innerHTML=`<div class="empty rise"><p class="label">Hasil</p><h3>${left.length?`Hanya ${left.length} laptop yang sesuai`:"Tidak ada laptop yang sesuai"}</h3>
    <p>${left.length?`Laptop yang memenuhi syarat hanya ${esc(left[0][0])} sehingga tidak tersedia pembanding. `:""}${alt&&alt[1]>left.length?`Jika syarat “${alt[0]}” dilonggarkan, sebanyak ${alt[1]} laptop dapat diikutsertakan dalam perhitungan.`:"Syarat minimum dapat dilonggarkan atau anggaran dinaikkan."}</p></div>`}

function showResult(){
  const {T}=last,t=T.rows[0],l=t.l;
  $("res").innerHTML=`<p class="stale-note" role="status">Data isian telah berubah. Hasil ini berasal dari perhitungan sebelumnya.</p>
    <article class="winner rise" data-n="${esc(l[0])}" data-cursor="Detail" tabindex="0" role="button" aria-label="Lihat spesifikasi ${esc(l[0])}">
      <div class="winner-top"><span class="tag">Peringkat 01</span><span>${T.rows.length} laptop memenuhi syarat</span></div>
      <div class="winner-txt">
        <h3>${esc(l[0])}</h3>
        <div><span class="vi" id="vi">${f(t.s,4)}</span><p class="vi-l">Nilai preferensi V<sub>i</sub></p></div>
        <p class="specs">Rp${f(l[1])} jt · ${l[3]} GB RAM · ${gb(l[4])} SSD · ${f(l[7],2)} kg · ${l[6]} jam · ${esc(l[9])}</p>
      </div>
      <div class="winner-img">${img(l)}</div>
    </article>
    <button type="button" class="whybtn rise" id="whyBtn" data-why aria-expanded="false" aria-controls="whyBox"><span>Alasan pemilihan</span><i aria-hidden="true"></i></button>
    <div class="whybox" id="whyBox" inert><div class="whybox-in"></div></div>
    <ol class="runners stagger">${T.rows.slice(1,6).map((r,i)=>`<li style="--k:${i}" data-n="${esc(r.l[0])}" data-cursor="Detail" tabindex="0" role="button">
      <span class="rn">${pad2(i+2)}</span><div class="th">${img(r.l,false)}</div>
      <div><b>${esc(r.l[0])}</b><small>Rp${f(r.l[1])} jt · ${r.l[3]} GB · ${f(r.l[7],2)} kg</small></div>
      <div class="score">${f(r.s,4)}<div class="meter"><i style="--w:${(r.s/t.s*100).toFixed(1)}%"></i></div></div></li>`).join("")}</ol>
    <div class="meta-row"><button type="button" data-replay>↻ Putar ulang proses</button><a href="#topsis">Lihat tabel lengkap →</a></div>`;
  countUp($("vi"),t.s,4);live()}
function toResult(){
  const r=$("res"),b=r.getBoundingClientRect();
  if(b.top<60||b.top>innerHeight*.45)window.spkScrollTo(b.top+scrollY-76);
  const w=r.querySelector(".winner");if(w)w.focus({preventScroll:true})}

/* Alasan: baru disusun saat tombolnya ditekan, semua dari angka TOPSIS */
const spk=(l,j)=>[`Rp${f(l[1])} jt`,`${l[2]}/100`,`${l[3]} GB`,gb(l[4]),`${l[5]}/100`,`${l[6]} jam`,`${f(l[7],2)} kg`,`${l[8]} tahun`][j];
function buildWhy(host){
  const {T,w,lk:v}=last,[a,b]=T.rows,n=T.rows.length;
  // berapa persen laptop lain yang kalah (dir=1) atau lebih baik (dir=-1) di satu kriteria
  const pct=(j,dir)=>Math.round(T.rows.filter(r=>(COST[j]?r.R[j]-a.R[j]:a.R[j]-r.R[j])*dir>0).length/(n-1)*100);
  const pos=K.map((_,j)=>a.g[j]===null?"setara":a.g[j]===1?"terbaik":a.g[j]===0?"terendah":`mengungguli ${pct(j,1)}%`);
  const nama=j=>K[j]==="RAM"||K[j]==="GPU"?K[j]:K[j].toLowerCase();
  const kuat=j=>`${nama(j)} ${spk(a.l,j)} (${a.g[j]===1?"terbaik":`lebih baik dari ${pct(j,1)}% laptop lainnya`})`,
    lemah=j=>`${nama(j)} ${spk(a.l,j)} (${pct(j,-1)}% laptop lainnya ${j===0?"lebih murah":j===6?"lebih ringan":"lebih baik"})`;
  const join=x=>x.length<2?x.join(""):x.slice(0,-1).join(", ")+" dan "+x[x.length-1];
  const J=K.map((_,j)=>j),plus=J.filter(j=>a.g[j]!==null&&a.g[j]>=.6).sort((p,q)=>a.rel[q]-a.rel[p]).slice(0,3),
    minus=J.filter(j=>a.g[j]!==null&&a.g[j]<.35).sort((p,q)=>w[q]-w[p]).slice(0,2),
    d=J.filter(j=>a.g[j]!==null).sort((p,q)=>(a.rel[q]-b.rel[q])-(a.rel[p]-b.rel[p]))[0];
  const P=[["Keunggulan utama",plus.length?`Unggul pada ${join(plus.map(kuat))}.`:"Tidak terdapat kriteria yang menonjol, tetapi nilai keseluruhannya paling seimbang."],
    ["Kekurangan",minus.length?`Kurang unggul pada ${join(minus.map(lemah))}.`:"Tidak terdapat kriteria yang tertinggal jauh."],
    ["Perbandingan dengan peringkat 2",`Skor lebih tinggi ${f(a.s-b.s,4)} dari ${esc(b.l[0])}.${d!=null&&a.rel[d]>b.rel[d]?` Perbedaan terbesar terdapat pada ${nama(d)}: ${spk(a.l,d)} berbanding ${spk(b.l,d)}.`:""}`]];
  host.innerHTML=`<div class="yw"><div class="yw-r"><svg class="radar" role="img" aria-label="Perbandingan nilai kebutuhan dengan kekuatan laptop terpilih"></svg>
      <p class="yw-l"><span class="a">Nilai kebutuhan</span><span class="b">Laptop terpilih</span></p></div>
    <div class="yw-p">${P.map((x,i)=>`<div style="--k:${i}"><h4>${x[0]}</h4><p>${x[1]}</p></div>`).join("")}</div></div>
    <ol class="yl">${J.sort((p,q)=>w[q]-w[p]).map((j,i)=>`<li style="--k:${i}"><span>${K[j]}<small>nilai ${v[j]} · bobot ${f(w[j]*100)}%</small></span><div class="yb"><i style="--w:${((a.g[j]===null?1:a.g[j])*100).toFixed(1)}%"></i></div><b>${spk(a.l,j)}<small>${pos[j]}</small></b></li>`).join("")}</ol>
    <p class="yn">Batang menunjukkan posisi laptop terpilih di antara ${n} laptop yang memenuhi syarat: kosong berarti terendah, penuh berarti terbaik.</p>`;
  return spkRadar(host.querySelector("svg"),["b","a"])}
let yrad=null;
function toggleWhy(v){
  const b=$("whyBtn"),x=$("whyBox");if(!b)return;const o=v===undefined?b.getAttribute("aria-expanded")!=="true":v;
  if(o){yrad=buildWhy(x.firstElementChild);const g=last.T.rows[0].g.map(q=>q===null?1:q);
    setTimeout(()=>{yrad.set(1,last.lk.map(q=>q/5),900);setTimeout(()=>yrad.set(0,g,1100),RM?0:380)},RM?0:260)}
  b.setAttribute("aria-expanded",o);b.firstElementChild.textContent=o?"Tutup alasan":"Alasan pemilihan";x.classList.toggle("open",o);x.inert=!o}
$("res").addEventListener("click",e=>{if(e.target.closest("[data-why]"))toggleWhy();else if(e.target.closest("[data-replay]")&&last)window.spkProses.open(last.run)});

$("form").addEventListener("submit",e=>{
  e.preventDefault();readPurp();
  const miss=lkRows.filter((_,j)=>!lk[j]);
  if(miss.length){
    miss.forEach(r=>{r.d.classList.remove("miss");void r.d.offsetWidth;r.d.classList.add("miss")});
    const r=miss[0].d.getBoundingClientRect();if(r.top<90||r.bottom>innerHeight-40)window.spkScrollTo(r.top+scrollY-innerHeight*.3);
    miss[0].d.querySelector("input").focus({preventScroll:true});return}
  const b=$("go");b.classList.add("busy");
  setTimeout(()=>{b.classList.remove("busy");const r=compute();refilter();tops();
    if(last)window.spkProses.open(last.run);else{showEmpty(r);live();toResult()}},RM?0:260)});
$("form").addEventListener("reset",()=>setTimeout(()=>{
  lk=Array(8).fill(0);try{sessionStorage.removeItem("spk-lk")}catch(e){}
  lkRows.forEach(r=>{r.d.classList.remove("miss");r.d.querySelectorAll("input").forEach(i=>i.checked=false)});
  last=null;catW=null;readPurp();profile();live();refilter();tops()},0));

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
  $("moreTxt").textContent=$("moreTxt").dataset.t=left>STEP?`Tampilkan ${STEP} lainnya · tersisa ${left}`:`Tampilkan ${left} lainnya`}
function renderCatalog(){
  const S=topsis(L,catW||W0).rows.sort((a,b)=>b.s-a.s);S.forEach((r,i)=>r.rank=i+1);
  scores=Object.fromEntries(S.map(r=>[r.l[0],r.s]));
  rankOf=Object.fromEntries(S.map(r=>[r.l[0],r.rank]));
  const q=$("q").value.trim().toLowerCase(),fb=$("fb").value,fs=$("fs").value,fk=$("fk").value,fr=+$("fr").value,fp=+$("fp").value,fy=+$("fy").value;
  catRows=S.filter(({l})=>l[0].toLowerCase().includes(q)&&(!fb||l.brand===fb)&&(!fs||l.series===fs)&&(!fk||l.cat===fk)&&l[3]>=fr&&l[1]<=fp&&(!fy||l.year===fy));
  $("tb").innerHTML=catRows.length?catRows.slice(0,lim).map(cardHtml).join(""):`<div class="empty"><p class="label">Kosong</p><h3>Model tidak ditemukan</h3><p>Filter di atas dapat disesuaikan kembali.</p></div>`;
  moreBtn();
  $("cnt").textContent=`${catRows.length} dari ${L.length} model`;
  $("catW").textContent=catW?"Urutan: bobot pengguna":"Urutan: bobot 15 responden";
  renderCompare()}
// tambah kartu berikutnya tanpa menggambar ulang yang sudah tampil
function moreCatalog(){const from=lim;lim+=STEP;
  $("tb").insertAdjacentHTML("beforeend",catRows.slice(from,lim).map((r,i)=>cardHtml(r,i)).join(""));moreBtn()}

// baki pilihan bersembunyi saat tabel perbandingannya sendiri sedang terlihat
let cmpSeen=false;
const tray=()=>$("tray").classList.toggle("show",cmp.size>0&&!cmpSeen);
new IntersectionObserver(es=>{cmpSeen=es[es.length-1].intersectionRatio>0&&cmp.size>1;tray()},{rootMargin:"0px 0px -120px 0px",threshold:[0,.01,.2]}).observe($("cmp"));
function renderCompare(){
  const C=L.filter(l=>cmp.has(l[0]));
  $("trayTxt").textContent=`${cmp.size}/3 dipilih`;
  tray();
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
    <p class="spec-note">${l.db?"Konfigurasi umum model ini, dirangkum dari spesifikasi resmi produsen. Harga adalah perkiraan saat rilis di Indonesia, dan daya tahan baterai diperkirakan dari kapasitasnya. "+(pic(l)?"Foto produk dari situs resmi produsen, hanya untuk identifikasi.":"Gambar di atas merupakan ilustrasi, bukan foto produk.")+"":"Konfigurasi umum yang beredar di pasaran, diringkas dari halaman resmi produsen. Detail dapat berbeda pada setiap varian atau SKU sehingga perlu diperiksa kembali sebelum pembelian."}</p>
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
/* Bagian "Bobot kriteria": dihitung ulang setiap kali isian berubah */
let view=null;                       // null = otomatis: 15 responden dulu, lalu pindah ke bobot pengguna
const fr=v=>v>=.999?f(v,0):"1/"+Math.round(1/v);
const wrows=K.map(k=>{const d=document.createElement("div");d.className="wrow";d.innerHTML=`<span>${k}</span><div class="wbar"><i></i></div><b></b>`;$("wb").append(d);
  return{d,i:d.querySelector("i"),b:d.querySelector("b")}});
$("ahpSeg").addEventListener("click",e=>{const b=e.target.closest("[data-v]");if(b){view=b.dataset.v;renderAhp(mine())}});
function renderAhp(M){
  const me=(view||(M?"me":"svy"))==="me",n=M?M.idx.length:0,full=n===8,w=Array(8).fill(null);
  if(!me)W0.forEach((x,j)=>w[j]=x);else if(M)M.idx.forEach((j,i)=>w[j]=M.w[i]);
  $("ahpSeg").querySelectorAll("button").forEach(b=>b.setAttribute("aria-pressed",(b.dataset.v==="me")===me));$("ahpSeg").dataset.on=me?"me":"svy";
  const top=Math.max(...w.map(x=>x||0))||1,ord=K.map((_,j)=>j).sort((a,b)=>(w[b]===null?-1:w[b])-(w[a]===null?-1:w[a])||a-b);
  const box=$("wb"),was=wrows.map(r=>r.d.offsetTop);
  ord.forEach((j,k)=>{const r=wrows[j];if(box.children[k]!==r.d)box.insertBefore(r.d,box.children[k]);
    r.d.style.setProperty("--k",k);r.i.style.setProperty("--w",((w[j]||0)/top*100).toFixed(1)+"%");r.d.classList.toggle("off",w[j]===null);w[j]===null?blank(r.b):slide(r.b,w[j]*100)});
  if(!RM)wrows.forEach((r,j)=>{const dy=was[j]-r.d.offsetTop;if(dy)r.d.animate([{transform:`translateY(${dy}px)`},{transform:"none"}],{duration:800,easing:"cubic-bezier(.22,1,.36,1)"})});
  const nm=j=>K[j]==="RAM"||K[j]==="GPU"?K[j]:K[j].toLowerCase();
  $("ahpSt").textContent=!me?"Dari kuesioner":full?"Dihitung langsung":`${n}/8 terisi`;$("ahpSt").classList.toggle("on",me&&n>0);
  $("ahpLead").textContent=!me?"Bobot berikut merupakan gabungan penilaian 15 responden. Setelah nilai diisi pada bagian Rekomendasi, bobot dihitung ulang sesuai kebutuhan pengguna."
    :!n?"Belum ada kriteria yang dinilai. Bobot akan ditampilkan setelah nilai diisi pada bagian Rekomendasi."
    :!full?`Sebanyak ${n} dari 8 kriteria telah dinilai. Bobot diperbarui setiap kali nilai ditambahkan.`
    :Math.abs(w[ord[0]]-w[ord[7]])<1e-9?"Seluruh kriteria memiliki nilai yang sama sehingga bobotnya merata."
    :`Bobot dihitung langsung dari nilai yang diisi. Kriteria paling berpengaruh adalah ${nm(ord[0])}, diikuti ${nm(ord[1])}.`;
  const adj=me&&M&&M.m.some(x=>Math.abs(x-1)>.001);
  $("ahpNote").textContent=!me?"Rata-rata geometrik dari jawaban 15 responden. Perbandingan baterai dan berat tidak tersedia dalam kuesioner sehingga nilainya diasumsikan 1 (sama penting)."
    :adj?`Termasuk penyesuaian tujuan penggunaan: ${[...purp].join(", ")}.`:n?"Tanpa penyesuaian tujuan penggunaan.":"";
  const cr=me?(full?M.ah.cr:null):A.cr;cr===null?blank($("cr")):slide($("cr"),cr,"",3);
  $("crl").textContent=cr===null?"Rasio konsistensi · dihitung setelah 8 nilai diisi":"Rasio konsistensi · "+(cr<.1?"konsisten, di bawah 0,1":"perlu ditinjau");
  $("ahpSteps").innerHTML=(me?["Nilai setiap kriteria dibandingkan secara berpasangan. Selisih 0, 1, 2, 3, dan 4 dikonversi menjadi 1, 3, 5, 7, dan 9 pada skala Saaty.","Setiap kolom matriks dibagi dengan jumlahnya, kemudian dirata-ratakan per baris untuk memperoleh bobot AHP.","Bobot AHP dikalikan dengan penyesuaian tujuan penggunaan, kemudian dinormalisasi menjadi 100%."]
    :["Setiap responden membandingkan 8 kriteria secara berpasangan dengan skala Saaty 1 sampai 9.","Jawaban 15 responden digabungkan dengan rata-rata geometrik.","Setiap kolom matriks dibagi dengan jumlahnya, kemudian dirata-ratakan per baris untuk memperoleh bobot AHP."]).map(x=>`<li>${x}</li>`).join("");
  swap($("ahpGo"),!n?"Isi nilai":full?"Ubah nilai":"Lanjutkan pengisian");
  $("mxT").textContent=me?"Matriks perbandingan pengguna":"Matriks gabungan 15 responden";
  const idx=me?(M?M.idx:[]):K.map((_,j)=>j),MM=me?(M?M.ah.M:[]):G,aw=me?(M?M.ah.w:[]):W0;
  $("mx").innerHTML=!idx.length?'<p class="note">Matriks akan ditampilkan setelah nilai diisi.</p>':`<table><thead><tr><th></th>${idx.map(j=>`<th class="r">${K[j]}</th>`).join("")}<th class="r">Bobot AHP</th>${me?'<th class="r">× tujuan</th><th class="r">Bobot akhir</th>':""}</tr></thead><tbody>${MM.map((r,i)=>`<tr><td><b>${K[idx[i]]}</b></td>${r.map(v=>`<td class="r">${me?fr(v):f(v,2)}</td>`).join("")}<td class="r">${f(aw[i],4)}</td>${me?`<td class="r">${f(M.m[i],2)}</td><td class="r"><b>${f(M.w[i],4)}</b></td>`:""}</tr>`).join("")}</tbody></table>`}
/* Survei: jumlah responden (dari 15) per jawaban, dikelompokkan per bagian */
const SV={cara:[["Membandingkan spesifikasi secara mandiri",5],["Membaca ulasan",4]],
  fitur:[["Peringkat laptop",15],["Perbandingan spesifikasi",15],["Tampilan sederhana",15],["Akses melalui ponsel",15],["Rekomendasi otomatis",14],["Input anggaran",14],["Pemilihan prioritas",14],["Detail spesifikasi",14],["Alasan rekomendasi",14]],
  hasil:[["Tabel perbandingan",7],["Peringkat dilengkapi tabel",6]]};
document.querySelectorAll("[data-bars]").forEach(e=>e.innerHTML=SV[e.dataset.bars].map((r,i)=>`<div class="nrow" style="--k:${i}"><span>${r[0]}</span><div class="wbar"><i style="--w:${(r[1]/15*100).toFixed(1)}%"></i></div><b>${r[1]}<small>/15</small></b></div>`).join(""));
// satu ikon = satu responden
document.querySelectorAll("[data-ppl]").forEach(e=>e.innerHTML=Array.from({length:15},(_,i)=>`<svg viewBox="0 0 20 28" class="${i<+e.dataset.ppl?"on":""}" style="--k:${i}"><circle cx="10" cy="6.5" r="5.2"/><path d="M.8 27.4C.8 18.6 4 13.8 10 13.8s9.2 4.8 9.2 13.6z"/></svg>`).join(""));

/* ---------- Langkah TOPSIS ---------- */
function tops(){
  const box=$("tp");
  if(!last){box.innerHTML=`<div class="empty"><p class="label">Belum ada data</p><h3>Perhitungan belum dijalankan</h3><p>Tabel akan ditampilkan setelah 8 kriteria dinilai dan perhitungan dijalankan pada bagian Rekomendasi.</p></div>`;return}
  const openIdx=[...box.querySelectorAll("details")].map((d,i)=>d.open?i:-1).filter(i=>i>=0);
  const {T,w,M,lk:v}=last,MAXR=15,R=T.rows.slice(0,MAXR),cut=T.rows.length>MAXR?` Tabel menampilkan ${MAXR} peringkat teratas dari ${T.rows.length} laptop yang memenuhi syarat.`:"";
  const tb=(h,rows)=>`<div class="tw"><table><thead><tr><th>Alternatif</th>${h.map(x=>`<th class="r">${x}</th>`).join("")}</tr></thead><tbody>${rows}</tbody></table></div>`;
  const rw=fn=>R.map(r=>`<tr><td>${esc(r.l[0])}</td>${fn(r)}</tr>`).join("");
  const B=[
    ["Bobot kriteria","Nilai kriteria diubah menjadi bobot AHP, kemudian disesuaikan dengan tujuan penggunaan yang dipilih.",tb(K,[["Nilai (1–5)",v,0],["Bobot AHP",M.ah.w,4],["× tujuan penggunaan",M.m,2],["Bobot akhir",w,4]].map(([n,a,d])=>`<tr><td>${n}</td>${a.map(x=>`<td class="r">${f(x,d)}</td>`).join("")}</tr>`).join(""))],
    ["Matriks terbobot","Nilai ternormalisasi dikalikan dengan bobot (y = w · r). Harga dan berat merupakan kriteria biaya, sedangkan kriteria lainnya merupakan kriteria manfaat."+cut,tb(K,rw(r=>r.V.map(v=>`<td class="r">${f(v,4)}</td>`).join("")))],
    ["Solusi ideal","A⁺ berisi nilai terbaik setiap kriteria, sedangkan A⁻ berisi nilai terburuk.",tb(K,`<tr><td>A⁺ ideal positif</td>${T.ip.map(v=>`<td class="r">${f(v,4)}</td>`).join("")}</tr><tr><td>A⁻ ideal negatif</td>${T.im.map(v=>`<td class="r">${f(v,4)}</td>`).join("")}</tr>`)],
    ["Jarak dan preferensi","V = D⁻ / (D⁺ + D⁻). Semakin mendekati 1, semakin dekat dengan solusi ideal."+cut,tb(["D⁺","D⁻","V","Peringkat"],R.map((r,i)=>`<tr><td>${esc(r.l[0])}</td><td class="r">${f(r.dp,4)}</td><td class="r">${f(r.dn,4)}</td><td class="r"><b>${f(r.s,4)}</b></td><td class="r">${i+1}</td></tr>`).join(""))]];
  const open=openIdx.length?openIdx:[3];
  box.innerHTML=B.map((b,i)=>`<details class="acc"${open.includes(i)?" open":""}><summary><span class="acc-n">${pad2(i+1)}</span><span class="acc-t">${b[0]}</span></summary><p class="acc-d">${b[1]}</p>${b[2]}</details>`).join("")}

/* ---------- Hero, marquee, teks ---------- */
/* Foto melayang di pembuka. Tempatnya dihitung dari ruang kosong di atas dan di bawah judul,
   jadi tidak pernah menyentuh judul, header, atau teks bawah di ukuran layar mana pun. */
const FL=[["Dell XPS 13",-7,.7],["Apple MacBook Air M3",5,1],["Lenovo ThinkPad X1 Carbon Gen 11",-5,.8],["Lenovo Legion 5",6,1.1],["ASUS ROG Zephyrus G14",-6,1.1],["HP OMEN 16",4,.8],["Samsung Galaxy Book3 Pro",-5,1],["MSI Prestige 14",7,.7]];
$("floatField").innerHTML=FL.map(([n,r],i)=>`<div class="float" style="--in:${(.15+i*.07).toFixed(2)}s"><div class="float-in" style="--dur:${6+i%3*1.5}s;--dl:-${i*1.3}s"><img src="${IMG[n]}" alt="" style="--r:${r}deg"></div></div>`).join("");
const floats=[...document.querySelectorAll(".float")].map((el,i)=>({el,im:el.querySelector("img"),r:FL[i][1],d:FL[i][2],up:i<4,k:0}));
function placeFloats(){
  const hero=document.querySelector(".hero");if(!hero)return;
  const ti=hero.querySelector(".hero-title"),ft=hero.querySelector(".hero-foot"),W=hero.clientWidth,GAP=14;
  const line=[...ti.querySelectorAll(".line")].map(l=>{const s=l.firstElementChild;return{t:ti.offsetTop+l.offsetTop,b:ti.offsetTop+l.offsetTop+l.offsetHeight,x:ti.offsetLeft+s.offsetLeft,w:s.offsetWidth}});
  const head=document.querySelector(".top").offsetHeight,foot=ft.offsetTop+Math.min(...[...ft.children].filter(p=>p.offsetHeight).map(p=>p.offsetTop));
  const hit=(l,x0,x1)=>x0<l.x+l.w+GAP&&x1>l.x-GAP;
  // batas atas dan bawah yang bebas teks untuk satu kolom
  const room=(up,x0,x1)=>{if(up){const l=line.find(l=>hit(l,x0,x1));return[head,l?l.t:foot-GAP]}
    const l=[...line].reverse().find(l=>hit(l,x0,x1));return[l?l.b:head,foot-GAP]};
  [true,false].forEach(up=>{
    const F=floats.filter(f=>f.up===up),near=up?line[0]:line[line.length-1],side=Math.max(near.x-GAP,0),opts=[];
    const cell=(x0,x1,y0,y1,f)=>{const a=(f.im.naturalWidth/f.im.naturalHeight)||1.45,q=(Math.abs(f.r)+1.2)*Math.PI/180;
      return{x0,x1,y0,y1,q,a,w:Math.max(0,Math.min((x1-x0)*.9/(Math.cos(q)+Math.sin(q)/a),(y1-y0-24)/(Math.sin(q)+Math.cos(q)/a),W*.21))}};
    // pilihan susunan: 4 sejajar, 4 dengan sisi luar di samping judul, atau 2 x 2
    [W/4,side].forEach(o=>{if(o<60)return;const m=(W-2*o)/2,X=[0,o,o+m,o+2*m,W];opts.push(F.map((f,i)=>cell(X[i],X[i+1],...room(up,X[i],X[i+1]),f)))});
    {const [y0,y1]=room(up,0,W),h=(y1-y0)/2;opts.push(F.map((f,i)=>cell(W/2*(i%2),W/2*(i%2+1),y0+h*(i>>1),y0+h*((i>>1)+1),f)))}
    const best=opts.sort((a,b)=>b.reduce((s,c)=>s+c.w,0)-a.reduce((s,c)=>s+c.w,0))[0];
    const big=Math.max(...best.map(c=>c.w));      // foto yang jatuhnya jauh lebih kecil dari tetangganya disembunyikan
    F.forEach((f,i)=>{const c=best[i],bw=c.w*(Math.cos(c.q)+Math.sin(c.q)/c.a),bh=c.w*(Math.sin(c.q)+Math.cos(c.q)/c.a),fx=c.x1-c.x0-bw,fy=c.y1-c.y0-bh-24;
      const cx_=c.x0+bw/2+fx*[.62,.3,.7,.38][i],cy_=c.y0+12+bh/2+Math.max(fy,0)*(i%2?.25:.75);
      f.k=(cx_-W/2)/W;f.el.style.display=c.w<Math.max(56,big*.6)?"none":"";
      f.el.style.setProperty("--w",c.w.toFixed(1)+"px");f.el.style.setProperty("--x",(cx_-c.w/2).toFixed(1)+"px");f.el.style.setProperty("--y",(cy_-c.w/c.a/2).toFixed(1)+"px")})})}
placeFloats();floats.forEach(f=>f.im.addEventListener("load",placeFloats));
document.fonts&&document.fonts.ready.then(placeFloats);addEventListener("resize",placeFloats,{signal:SIG});

const words=BR.map(b=>`<span>${b}</span>`).join("");
$("marquee").innerHTML=words+words;[...$("marquee").children].forEach(s=>spkWord.observe(s));

(function splitWords(el){
  const out=[];
  el.childNodes.forEach(n=>{const hl=n.nodeType===1;n.textContent.split(/(\s+)/).forEach(p=>{if(!p)return;out.push(/^\s+$/.test(p)?" ":`<span class="w${hl?" hl":""}">${esc(p)}</span>`)})});
  el.innerHTML=out.join("")})($("manifesto"));
const mWords=[...document.querySelectorAll("#manifesto .w")];

$("year").textContent="© "+new Date().getFullYear();

/* ---------- Kelompok: baris di tengah layar menyala, kursor mengambil alih ---------- */
const crew=[...$("crew").children];let crewHov=null;
$("crew").addEventListener("pointerover",e=>{if(e.pointerType==="mouse"){crewHov=e.target.closest("li");crewLight()}});
$("crew").addEventListener("pointerleave",()=>{crewHov=null;crewLight()});
function crewLight(){
  const a=$("crew").getBoundingClientRect();if(a.top>vh||a.bottom<0)return;
  let act=crewHov;if(!act){const y=vh*.52;act=crew.find(e=>{const r=e.getBoundingClientRect();return r.top<=y&&r.bottom>y})||null}
  crew.forEach(e=>e.classList.toggle("act",e===act))}
// NIM teracak sebentar lalu berhenti di angka aslinya
function decode(el){
  if(RM)return;const t=el.textContent,t0=performance.now();
  const step=n=>{const p=(n-t0)/900;el.textContent=[...t].map((c,i)=>p*t.length>i+1?c:String(Math.floor(Math.random()*10))).join("");if(p<1.1)requestAnimationFrame(step);else el.textContent=t};
  requestAnimationFrame(step)}

/* ---------- Muncul saat di-scroll ---------- */
const io=new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting)return;const t=e.target;t.classList.add("in");
  t.querySelectorAll("[data-count]").forEach(c=>countUp(c,+c.dataset.count,0,1300));
  const id=t.querySelector(".crew-id");if(id)decode(id);io.unobserve(t)}),{threshold:.12,rootMargin:"0px 0px -6% 0px"});
document.querySelectorAll("[data-reveal],#footWord").forEach(el=>io.observe(el));

/* ---------- Loop scroll & parallax ---------- */
const cards=[...document.querySelectorAll(".scard")];
let mx=0,my=0,cx=0,cy=0,vh=innerHeight,px=-1,py=-1;
addEventListener("resize",()=>{vh=innerHeight},{signal:SIG});
addEventListener("pointermove",e=>{if(e.pointerType!=="mouse")return;px=e.clientX;py=e.clientY;mx=px/innerWidth-.5;my=py/innerHeight-.5},{passive:true,signal:SIG});
const clampN=(x,a,b)=>Math.min(Math.max(x,a),b);
function frame(){
  if(SIG&&SIG.aborted)return;
  const sy=scrollY;
  if(sy<vh*1.2){cx+=(mx-cx)*.06;cy+=(my-cy)*.06;
    // saat digulir foto menyebar ke luar, menjauhi judul
    floats.forEach(({el,d,k,up})=>{el.style.translate=`${(-cx*16*d+k*sy*.5).toFixed(1)}px ${(-cy*8*d-(up?sy*.1:0)).toFixed(1)}px`});
    // laptop menghadap ke arah kursor
    if(px>=0)floats.forEach(f=>{const {el}=f,w=innerWidth,X=clampN((px-el.offsetLeft-el.offsetWidth/2)/w*46,-20,20),Y=clampN((py+sy-el.offsetTop-el.offsetHeight/2)/vh*-34,-16,16);
      f.a=(f.a||0)+(X-(f.a||0))*.08;f.b=(f.b||0)+(Y-(f.b||0))*.08;el.style.transform=`perspective(700px) rotateY(${f.a.toFixed(2)}deg) rotateX(${f.b.toFixed(2)}deg)`})}
  // kata manifesto menyala satu per satu
  const mr=$("manifesto").getBoundingClientRect();
  if(mr.top<vh&&mr.bottom>0){const p=Math.min(Math.max((vh*.82-mr.top)/(mr.height+vh*.25),0),1),n=Math.round(p*mWords.length);
    mWords.forEach((w,i)=>w.classList.toggle("on",i<n))}
  crewLight();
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
profile();live();renderCatalog();tops();
function start(){document.body.classList.remove("is-loading");document.body.classList.add("ready")}
if(RM){if(window.spkSoft){$("loader").remove();start()}else window.spkSplash(start);
  mWords.forEach(w=>w.classList.add("on"));document.querySelectorAll("[data-reveal],#footWord").forEach(el=>el.classList.add("in"))}
else if(window.spkSoft){$("loader").remove();start();requestAnimationFrame(frame)}   // datang dari halaman lain tanpa reload: loader dilewati
else{requestAnimationFrame(frame);window.spkSplash(start)}

})();
