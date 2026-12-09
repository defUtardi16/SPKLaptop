/* SPK Pemilihan Laptop - AHP & TOPSIS */
(()=>{
"use strict";
/* ---------- Data ---------- */
const K=["Harga","Prosesor","RAM","Penyimpanan","GPU","Baterai","Berat","Garansi"],COST=[1,0,0,0,0,0,1,0];
const G=[[1,0.599,0.569,0.494,0.582,0.898,1.597,1.082],[1.671,1,0.831,1.318,1.1,1.184,1.553,1.87],[1.758,1.204,1,2.035,1.076,1.615,2.19,1.274],[2.025,0.759,0.491,1,0.929,1.364,1.225,1.318],[1.719,0.909,0.929,1.076,1,1.204,1.526,1.435],[1.113,0.845,0.619,0.733,0.831,1,1,1.326],[0.626,0.644,0.457,0.816,0.655,1,1,0.849],[0.924,0.535,0.785,0.759,0.697,0.754,1.177,1]];
// [nama, harga jt, prosesor, RAM, SSD, GPU, baterai, berat, garansi, upgrade, warna]
const L=[
// [nama, harga(jt), prosesor, RAM, SSD, GPU, baterai(jam), berat(kg), garansi(th), upgrade, kategori]
["Lenovo ThinkPad E14 Gen 5",12.9,66,16,512,22,10,1.41,1,"RAM & SSD bisa upgrade","Bisnis"],
["Lenovo ThinkPad L14 Gen 4",14.5,68,16,512,24,11,1.4,3,"RAM & SSD bisa upgrade","Bisnis"],
["Lenovo ThinkPad T14 Gen 4",24.9,82,16,512,30,12,1.4,3,"RAM & SSD bisa upgrade","Bisnis"],
["Lenovo ThinkPad X1 Carbon Gen 11",38,88,32,1024,35,14,1.12,3,"RAM onboard","Bisnis"],
["Lenovo IdeaPad Slim 3",8.9,62,8,512,20,9,1.62,2,"RAM & SSD bisa upgrade","Reguler"],
["Lenovo IdeaPad Slim 5",10.2,63,16,512,20,10,1.62,2,"RAM bisa upgrade","Reguler"],
["Lenovo Yoga Slim 7",17.9,80,16,512,34,13,1.3,2,"RAM onboard","Ultrabook"],
["Lenovo LOQ 15",16.5,76,16,512,74,6,2.4,2,"RAM & SSD bisa upgrade","Gaming"],
["Lenovo Legion 5",24.9,88,32,1024,88,6,2.4,2,"RAM & SSD bisa upgrade","Gaming"],
["Lenovo Legion Pro 5",31.9,90,32,512,92,6,2.5,2,"RAM & SSD bisa upgrade","Gaming"],
["ASUS Vivobook Go 14",7.9,58,8,512,20,8,1.38,2,"SSD bisa upgrade","Reguler"],
["ASUS Vivobook 14",8.8,60,16,512,22,9,1.4,2,"SSD bisa upgrade","Reguler"],
["ASUS ExpertBook B1",11.5,64,16,512,22,10,1.4,3,"RAM & SSD bisa upgrade","Bisnis"],
["ASUS Zenbook 14 OLED",19.9,85,32,1024,38,13,1.2,2,"RAM onboard","Ultrabook"],
["ASUS Zenbook S 13 OLED",23.9,84,16,512,36,13,1.0,2,"RAM onboard","Ultrabook"],
["ASUS TUF Gaming A15",13.9,72,16,512,62,6,2.3,2,"RAM & SSD bisa upgrade","Gaming"],
["ASUS ROG Strix G16",27.9,89,16,1024,88,6,2.5,2,"RAM & SSD bisa upgrade","Gaming"],
["ASUS ROG Zephyrus G14",31.5,91,16,1024,87,8,1.5,2,"SSD bisa upgrade","Gaming"],
["Acer Aspire Lite 14",7.5,57,8,512,20,8,1.4,2,"RAM & SSD bisa upgrade","Reguler"],
["Acer Aspire 5",9.5,62,16,512,20,8,1.75,2,"RAM & SSD bisa upgrade","Reguler"],
["Acer Swift Go 14",15.5,78,16,512,30,11,1.3,2,"RAM onboard","Ultrabook"],
["Acer Swift X 14",19.5,84,16,512,70,8,1.5,2,"SSD bisa upgrade","Kreator"],
["Acer TravelMate P2",12.0,65,16,512,22,10,1.7,3,"RAM & SSD bisa upgrade","Bisnis"],
["Acer Nitro V 15",15.9,74,16,512,72,6,2.1,1,"RAM & SSD bisa upgrade","Gaming"],
["Acer Predator Helios Neo 16",22.9,86,16,1024,86,5,2.6,2,"RAM & SSD bisa upgrade","Gaming"],
["HP Pavilion 14",12.5,66,16,512,24,10,1.4,1,"SSD bisa upgrade","Reguler"],
["HP Envy x360 14",16.5,80,16,512,28,12,1.4,1,"RAM onboard","Ultrabook"],
["HP ProBook 440 G10",12.9,66,16,512,22,10,1.4,1,"RAM & SSD bisa upgrade","Bisnis"],
["HP EliteBook 840 G10",29.9,84,16,512,30,13,1.4,3,"RAM & SSD bisa upgrade","Bisnis"],
["HP Victus 16",20.5,82,16,1024,86,6,2.3,1,"RAM & SSD bisa upgrade","Gaming"],
["HP OMEN 16",25.5,86,16,1024,86,6,2.3,1,"RAM & SSD bisa upgrade","Gaming"],
["Dell Inspiron 14",14.9,80,16,512,26,9,1.5,1,"RAM & SSD bisa upgrade","Reguler"],
["Dell Inspiron 15",9.7,60,8,512,20,8,1.65,1,"RAM & SSD bisa upgrade","Reguler"],
["Dell Latitude 5440",18.5,68,16,512,24,11,1.5,3,"RAM & SSD bisa upgrade","Bisnis"],
["Dell XPS 13",29.9,86,16,512,36,13,1.17,1,"RAM onboard","Ultrabook"],
["Dell G15",17.5,74,16,512,72,5,2.6,1,"RAM & SSD bisa upgrade","Gaming"],
["MSI Modern 14",11.9,64,16,512,22,9,1.4,2,"RAM & SSD bisa upgrade","Reguler"],
["MSI Prestige 14",21.9,84,16,1024,34,13,1.3,2,"SSD bisa upgrade","Ultrabook"],
["MSI Thin 15",15.9,74,16,512,72,6,1.86,2,"RAM & SSD bisa upgrade","Gaming"],
["MSI Katana 15",22.5,84,16,1024,86,5,2.25,2,"RAM & SSD bisa upgrade","Gaming"],
["Apple MacBook Air M2",16.9,82,8,256,40,15,1.24,1,"Tidak bisa upgrade","Ultrabook"],
["Apple MacBook Air M3",19.9,86,16,512,45,15,1.24,1,"Tidak bisa upgrade","Ultrabook"],
["Apple MacBook Pro 14 M3 Pro",36.9,93,16,512,70,16,1.6,1,"Tidak bisa upgrade","Kreator"],
["Samsung Galaxy Book4",12.9,66,16,512,22,12,1.55,1,"SSD bisa upgrade","Reguler"],
["Samsung Galaxy Book3 Pro",17.9,80,16,512,30,13,1.17,1,"RAM onboard","Ultrabook"],
["Huawei MateBook D 14",9.9,62,16,512,22,10,1.4,2,"RAM onboard","Reguler"],
["Huawei MateBook 14",16.9,78,16,512,28,12,1.4,2,"RAM onboard","Ultrabook"],
["Axioo Hype 5",6.9,54,8,256,18,8,1.5,1,"RAM & SSD bisa upgrade","Reguler"],
["Axioo MyBook 14",7.9,56,16,512,18,8,1.4,1,"RAM & SSD bisa upgrade","Reguler"]];
const IMG={"Lenovo Legion 5": "assets/images/laptop-001.webp", "ASUS Zenbook 14 OLED": "assets/images/laptop-002.webp", "Lenovo Legion Pro 5": "assets/images/laptop-003.webp", "Lenovo ThinkPad X1 Carbon Gen 11": "assets/images/laptop-004.webp", "ASUS ROG Zephyrus G14": "assets/images/laptop-005.webp", "MSI Katana 15": "assets/images/laptop-006.webp", "Acer Predator Helios Neo 16": "assets/images/laptop-007.webp", "ASUS ROG Strix G16": "assets/images/laptop-008.webp", "HP Victus 16": "assets/images/laptop-009.webp", "HP OMEN 16": "assets/images/laptop-010.webp", "Acer Swift X 14": "assets/images/laptop-011.webp", "MSI Prestige 14": "assets/images/laptop-012.webp", "MSI Thin 15": "assets/images/laptop-013.webp", "Lenovo LOQ 15": "assets/images/laptop-014.webp", "Apple MacBook Pro 14 M3 Pro": "assets/images/laptop-015.webp", "Acer Nitro V 15": "assets/images/laptop-016.webp", "ASUS TUF Gaming A15": "assets/images/laptop-017.webp", "Apple MacBook Air M3": "assets/images/laptop-018.webp", "Dell G15": "assets/images/laptop-019.webp", "Lenovo Yoga Slim 7": "assets/images/laptop-020.webp", "Lenovo ThinkPad L14 Gen 4": "assets/images/laptop-021.webp", "ASUS ExpertBook B1": "assets/images/laptop-022.webp", "ASUS Zenbook S 13 OLED": "assets/images/laptop-023.webp", "Acer TravelMate P2": "assets/images/laptop-024.webp", "Lenovo ThinkPad T14 Gen 4": "assets/images/laptop-025.webp", "Acer Swift Go 14": "assets/images/laptop-026.webp", "HP EliteBook 840 G10": "assets/images/laptop-027.webp", "Huawei MateBook 14": "assets/images/laptop-028.webp", "Dell Latitude 5440": "assets/images/laptop-029.webp", "Huawei MateBook D 14": "assets/images/laptop-030.webp", "Samsung Galaxy Book3 Pro": "assets/images/laptop-031.webp", "ASUS Vivobook 14": "assets/images/laptop-032.webp", "Lenovo IdeaPad Slim 5": "assets/images/laptop-033.webp", "HP Envy x360 14": "assets/images/laptop-034.webp", "MSI Modern 14": "assets/images/laptop-035.webp", "Acer Aspire 5": "assets/images/laptop-036.webp", "Samsung Galaxy Book4": "assets/images/laptop-037.webp", "Dell XPS 13": "assets/images/laptop-038.webp", "HP Pavilion 14": "assets/images/laptop-039.webp", "Axioo MyBook 14": "assets/images/laptop-040.webp", "HP ProBook 440 G10": "assets/images/laptop-041.webp", "Lenovo ThinkPad E14 Gen 5": "assets/images/laptop-042.webp", "Dell Inspiron 14": "assets/images/laptop-043.webp", "Apple MacBook Air M2": "assets/images/laptop-044.webp", "Acer Aspire Lite 14": "assets/images/laptop-045.webp", "ASUS Vivobook Go 14": "assets/images/laptop-046.webp", "Lenovo IdeaPad Slim 3": "assets/images/laptop-047.webp", "Dell Inspiron 15": "assets/images/laptop-048.webp", "Axioo Hype 5": "assets/images/laptop-049.webp"};
const BR=["Lenovo","ASUS","Acer","HP","Dell","MSI","Apple","Samsung","Huawei","Axioo"];
L.forEach(l=>{l.cat=l[10];l.brand=BR.find(x=>l[0].startsWith(x+" "));l.series=l[0].split(" ")[1]});
// Pengali bobot per tujuan penggunaan
const PU={"Microsoft Office":[1,1,1,1,.6,1.3,1.2,1],"Microsoft Excel":[1,1.2,1.4,1,.6,1,1,1],"Programming":[1,1.3,1.4,1.2,.7,1,1,1],"SolidWorks":[1,1.4,1.4,1.1,2,.7,.7,1],"Desain/Editing":[1,1.3,1.3,1.2,1.6,.8,.8,1],"Lainnya":[1,1,1,1,1,1,1,1]};
const DEF_PURP=["Microsoft Office","Microsoft Excel"];

const $=id=>document.getElementById(id);
const f=(x,d=1)=>Number(x).toFixed(d).replace(".",",");
const esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const RM=matchMedia("(prefers-reduced-motion: reduce)").matches;
const img=(l,alt=true)=>`<img src="${IMG[l[0]]}" alt="${alt?esc(l[0]):""}" loading="lazy" decoding="async">`;
const pad2=n=>String(n).padStart(2,"0");

/* ---------- Perhitungan ---------- */
function eig(M){const n=M.length;let v=Array(n).fill(1/n);
  for(let t=0;t<200;t++){const y=M.map(r=>r.reduce((s,a,j)=>s+a*v[j],0)),s=y.reduce((a,b)=>a+b);v=y.map(x=>x/s)}
  const y=M.map(r=>r.reduce((s,a,j)=>s+a*v[j],0)),lam=y.reduce((s,a,i)=>s+a/v[i],0)/n;
  return{w:v,cr:(lam-n)/(n-1)/1.41}}
const A=eig(G),W0=A.w;

function topsis(list,w){
  const X=list.map(l=>[l[1],l[2],l[3],l[4],l[5],l[6],l[7],l[8]]),n=8,nr=Array(n).fill(0);
  X.forEach(r=>r.forEach((v,j)=>nr[j]+=v*v));
  const R=X.map(r=>r.map((v,j)=>v/Math.sqrt(nr[j]))),V=R.map(r=>r.map((v,j)=>v*w[j]));
  const ip=[],im=[];
  for(let j=0;j<n;j++){const c=V.map(r=>r[j]);ip[j]=COST[j]?Math.min(...c):Math.max(...c);im[j]=COST[j]?Math.max(...c):Math.min(...c)}
  const rows=list.map((l,i)=>{let dp=0,dn=0;V[i].forEach((v,j)=>{dp+=(v-ip[j])**2;dn+=(v-im[j])**2});dp=Math.sqrt(dp);dn=Math.sqrt(dn);
    return{l,V:V[i],dp,dn,s:dn/((dp+dn)||1),rel:V[i].map((v,j)=>Math.abs(v-im[j])/(Math.abs(ip[j]-im[j])||1)*w[j])}});
  return{rows,ip,im}}

let purp=new Set(DEF_PURP),last=null;const cmp=new Set();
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
  const list=L.filter(l=>l[1]<=bud&&l[3]>=g("ram")&&l[4]>=g("ssd")&&l[7]<=g("brt")&&l[6]>=g("bat")&&l[8]>=g("gar")&&l[5]>=g("gpu"));
  if(list.length<2){
    last=null;
    $("res").innerHTML=`<div class="empty rise"><p class="label">Hasil</p><h3>Hanya ${list.length} laptop yang cocok</h3><p>Longgarkan syarat minimum, misalnya RAM, berat, atau baterai, atau naikkan anggaranmu.</p></div>`;
    tops();return}
  const w=weights(),T=topsis(list,w);T.rows.sort((a,b)=>b.s-a.s);last={T,w};
  const t=T.rows[0],l=t.l;
  $("res").innerHTML=`<article class="winner rise">
      <div class="winner-top"><span class="tag">Peringkat 01</span><span>${list.length} laptop lolos syarat</span></div>
      <div class="winner-txt">
        <h3>${esc(l[0])}</h3>
        <div><span class="vi" id="vi">${f(t.s,4)}</span><p class="vi-l">Nilai preferensi V<sub>i</sub></p></div>
        <p class="specs">Rp${f(l[1])} jt · ${l[3]} GB RAM · ${l[4]>=1024?"1 TB":l[4]+" GB"} SSD · ${f(l[7],2)} kg · ${l[6]} jam</p>
        <p class="why">${why(t)}</p>
      </div>
      <div class="winner-img">${img(l)}</div>
    </article>
    <ol class="runners stagger">${T.rows.slice(1,6).map((r,i)=>`<li style="--k:${i}">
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
let scores={},showAll=false;
function renderCatalog(){
  const S=topsis(L,weights()).rows.sort((a,b)=>b.s-a.s);S.forEach((r,i)=>r.rank=i+1);
  scores=Object.fromEntries(S.map(r=>[r.l[0],r.s]));
  const q=$("q").value.trim().toLowerCase(),fb=$("fb").value,fs=$("fs").value,fk=$("fk").value,fr=+$("fr").value,fp=+$("fp").value;
  const rows=S.filter(({l})=>l[0].toLowerCase().includes(q)&&(!fb||l.brand===fb)&&(!fs||l.series===fs)&&(!fk||l.cat===fk)&&l[3]>=fr&&l[1]<=fp);
  const shown=showAll?rows:rows.slice(0,12);
  $("more").hidden=showAll||rows.length<=12;
  $("moreTxt").textContent=$("moreTxt").dataset.t=`Tampilkan semua ${rows.length}`;
  $("tb").innerHTML=rows.length?shown.map((r,i)=>{const l=r.l,on=cmp.has(l[0]);
    return`<article class="card${on?" on":""}" style="--k:${Math.min(i,10)}">
      <div class="card-img"><span class="card-rank">#${pad2(r.rank)}</span>${img(l)}</div>
      <div class="card-tags"><span>${l.brand}</span><span>${l.cat}</span></div>
      <h3>${esc(l[0].slice(l.brand.length+1))}</h3>
      <p class="card-spec">${l[3]} GB · ${l[4]>=1024?"1 TB":l[4]+" GB"} · ${f(l[7],2)} kg · ${l[6]} jam</p>
      <div class="card-foot"><div class="price"><small>Rp</small>${f(l[1])}<small> jt</small></div><div class="sc">Skor<b>${f(r.s,2)}</b></div></div>
      <button type="button" class="pill ${on?"pill-ink":"pill-ghost"} cmpbtn" data-n="${esc(l[0])}" aria-pressed="${on}">${on?"Dipilih":"Bandingkan"}</button>
    </article>`}).join(""):`<div class="empty"><p class="label">Kosong</p><h3>Tidak ada yang cocok</h3><p>Coba longgarkan filter di atas.</p></div>`;
  $("cnt").textContent=`${rows.length} dari ${L.length} model`;
  renderCompare()}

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
$("more").addEventListener("click",()=>{showAll=true;renderCatalog()});
let qt;
$("q").addEventListener("input",()=>{clearTimeout(qt);qt=setTimeout(renderCatalog,180)});
["fs","fk","fr","fp"].forEach(i=>$(i).addEventListener("change",renderCatalog));
$("fb").addEventListener("change",()=>{fillSeries();renderCatalog()});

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
  const {T,w}=last;
  const tb=(h,rows)=>`<div class="tw"><table><thead><tr><th>Alternatif</th>${h.map(x=>`<th class="r">${x}</th>`).join("")}</tr></thead><tbody>${rows}</tbody></table></div>`;
  const rw=fn=>T.rows.map(r=>`<tr><td>${esc(r.l[0])}</td>${fn(r)}</tr>`).join("");
  const B=[
    ["Bobot kriteria","Bobot AHP yang sudah disesuaikan dengan tujuan penggunaan pilihanmu.",tb(K,`<tr><td>Bobot</td>${w.map(x=>`<td class="r">${f(x,4)}</td>`).join("")}</tr>`)],
    ["Matriks terbobot","Nilai ternormalisasi dikali bobot (y = w · r). Harga dan berat adalah kriteria biaya, sisanya kriteria manfaat.",tb(K,rw(r=>r.V.map(v=>`<td class="r">${f(v,4)}</td>`).join("")))],
    ["Solusi ideal","A⁺ berisi nilai terbaik tiap kriteria, A⁻ berisi nilai terburuk.",tb(K,`<tr><td>A⁺ ideal positif</td>${T.ip.map(v=>`<td class="r">${f(v,4)}</td>`).join("")}</tr><tr><td>A⁻ ideal negatif</td>${T.im.map(v=>`<td class="r">${f(v,4)}</td>`).join("")}</tr>`)],
    ["Jarak dan preferensi","V = D⁻ / (D⁺ + D⁻). Semakin mendekati 1, semakin dekat ke solusi ideal.",tb(["D⁺","D⁻","V","Peringkat"],T.rows.map((r,i)=>`<tr><td>${esc(r.l[0])}</td><td class="r">${f(r.dp,4)}</td><td class="r">${f(r.dn,4)}</td><td class="r"><b>${f(r.s,4)}</b></td><td class="r">${i+1}</td></tr>`).join(""))]];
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

/* ---------- Menu ---------- */
const menu=$("menu"),mb=$("menuBtn");
function setMenu(open){
  menu.classList.toggle("open",open);menu.inert=!open;mb.setAttribute("aria-expanded",open);
  const t=open?"Tutup":"Menu";$("menuTxt").textContent=t;$("menuTxt").dataset.t=t;
  document.body.style.overflow=open?"hidden":""}
mb.addEventListener("click",()=>setMenu(!menu.classList.contains("open")));
menu.addEventListener("click",e=>{if(e.target.closest("a"))setMenu(false)});
addEventListener("keydown",e=>{if(e.key==="Escape"&&menu.classList.contains("open")){setMenu(false);mb.focus()}});

/* ---------- Muncul saat di-scroll ---------- */
const io=new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting)return;const t=e.target;t.classList.add("in");
  t.querySelectorAll("[data-count]").forEach(c=>countUp(c,+c.dataset.count,0,1300));io.unobserve(t)}),{threshold:.12,rootMargin:"0px 0px -6% 0px"});
document.querySelectorAll("[data-reveal],#footWord").forEach(el=>io.observe(el));

/* ---------- Loop scroll & parallax ---------- */
const cards=[...document.querySelectorAll(".scard")];
let mx=0,my=0,cx=0,cy=0,vh=innerHeight;
addEventListener("resize",()=>{vh=innerHeight});
addEventListener("pointermove",e=>{if(e.pointerType!=="mouse")return;mx=e.clientX/innerWidth-.5;my=e.clientY/innerHeight-.5},{passive:true});
function frame(){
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
else{
  requestAnimationFrame(frame);
  const ln=$("loaderNum"),t0=performance.now(),dur=1300;
  const tick=t=>{const p=Math.min((t-t0)/dur,1);ln.textContent=Math.round((1-Math.pow(1-p,2.2))*100);
    if(p<1)requestAnimationFrame(tick);
    else{$("loader").classList.add("done");setTimeout(start,250);setTimeout(()=>$("loader").remove(),1200)}};
  requestAnimationFrame(tick)}

})();
