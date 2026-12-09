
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
const pic=l=>IMG[l[0]]?`<img src="${IMG[l[0]]}" alt="${l[0]}" loading="lazy">`:svg(l[10]);
const BR=["Lenovo","ASUS","Acer","HP","Dell","MSI","Apple","Samsung","Huawei","Axioo"];
const BC={Lenovo:"#e11d48",ASUS:"#0ea5e9",Acer:"#22c55e",HP:"#3b82f6",Dell:"#06b6d4",MSI:"#ef4444",Apple:"#64748b",Samsung:"#6366f1",Huawei:"#f97316",Axioo:"#a855f7"};
L.forEach(l=>{const b=BR.find(x=>l[0].startsWith(x+" "));l[11]=l[10];l[10]=BC[b];l[12]=b;l[13]=l[0].split(" ")[1]});
const PU={"Microsoft Office":[1,1,1,1,.6,1.3,1.2,1],"Microsoft Excel":[1,1.2,1.4,1,.6,1,1,1],"Programming":[1,1.3,1.4,1.2,.7,1,1,1],"SolidWorks":[1,1.4,1.4,1.1,2,.7,.7,1],"Desain/Editing":[1,1.3,1.3,1.2,1.6,.8,.8,1],"Lainnya":[1,1,1,1,1,1,1,1]};
const $=i=>document.getElementById(i),f=(x,d=1)=>Number(x).toFixed(d).replace(".",",");
function eig(M){const n=M.length;let v=Array(n).fill(1/n);for(let t=0;t<200;t++){const y=M.map(r=>r.reduce((s,a,j)=>s+a*v[j],0)),s=y.reduce((a,b)=>a+b);v=y.map(x=>x/s)}
const y=M.map(r=>r.reduce((s,a,j)=>s+a*v[j],0)),l=y.reduce((s,a,i)=>s+a/v[i],0)/n;return{w:v,cr:(l-n)/(n-1)/1.41}}
const A=eig(G),W0=A.w;
let SID=0;
function svg(c){const id="g"+(SID++);return`<svg viewBox="0 0 120 80" aria-hidden="true"><defs><linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${c}"/><stop offset="1" stop-color="#1c1740"/></linearGradient><linearGradient id="${id}b" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e4e1f2"/><stop offset="1" stop-color="#a9a5c4"/></linearGradient></defs><path d="M22 7h76a4 4 0 0 1 4 4v47H18V11a4 4 0 0 1 4-4z" fill="#23233a"/><rect x="23" y="11" width="74" height="43" rx="2" fill="url(#${id})"/><rect x="30" y="19" width="26" height="4" rx="2" fill="#fff" opacity=".4"/><rect x="30" y="27" width="44" height="3" rx="1.5" fill="#fff" opacity=".22"/><rect x="30" y="33" width="36" height="3" rx="1.5" fill="#fff" opacity=".22"/><rect x="72" y="38" width="18" height="10" rx="2" fill="#fff" opacity=".18"/><path d="M23 54L58 11h39v3L68 54z" fill="#fff" opacity=".07"/><path d="M5 60h110l-7 11a3 3 0 0 1-3 2H15a3 3 0 0 1-3-2z" fill="url(#${id}b)"/><rect x="47" y="60" width="26" height="3.5" rx="1.7" fill="#8f8baf"/></svg>`}
function topsis(list,w){const X=list.map(l=>[l[1],l[2],l[3],l[4],l[5],l[6],l[7],l[8]]),n=8;
const nr=Array(n).fill(0);X.forEach(r=>r.forEach((v,j)=>nr[j]+=v*v));
const R=X.map(r=>r.map((v,j)=>v/Math.sqrt(nr[j]))),V=R.map(r=>r.map((v,j)=>v*w[j]));
const ip=[],im=[];for(let j=0;j<n;j++){const c=V.map(r=>r[j]);ip[j]=COST[j]?Math.min(...c):Math.max(...c);im[j]=COST[j]?Math.max(...c):Math.min(...c)}
const out=list.map((l,i)=>{let dp=0,dn=0;V[i].forEach((v,j)=>{dp+=(v-ip[j])**2;dn+=(v-im[j])**2});dp=Math.sqrt(dp);dn=Math.sqrt(dn);
return{l,R:R[i],V:V[i],dp,dn,s:dn/((dp+dn)||1),rel:V[i].map((v,j)=>Math.abs(v-im[j])/(Math.abs(ip[j]-im[j])||1)*w[j])}});
return{rows:out,ip,im}}
let purp=new Set(["Microsoft Office","Microsoft Excel"]),last=null,cmp=new Set();
function weights(){const m=Array(8).fill(0);const p=[...purp];(p.length?p:["Lainnya"]).forEach(k=>PU[k].forEach((x,j)=>m[j]+=x/(p.length||1)));
const w=W0.map((x,j)=>x*m[j]),s=w.reduce((a,b)=>a+b);return w.map(x=>x/s)}
$("purp").innerHTML=Object.keys(PU).map(k=>`<label><input type="checkbox" value="${k}" ${purp.has(k)?"checked":""}>${k}</label>`).join("");
$("purp").onchange=e=>{e.target.checked?purp.add(e.target.value):purp.delete(e.target.value)};
function steps(n){$("steps").innerHTML=["Input Kebutuhan","Proses SPK","Hasil Rekomendasi"].map((t,i)=>`<span class="${i<n?"on":""}"><b>${i+1}</b> ${t}</span>`).join("<i></i>")}
function search(){steps(3);const g=id=>+$(id).value;
const list=L.filter(l=>l[1]<=g("bud")&&l[3]>=g("ram")&&l[4]>=g("ssd")&&l[7]<=g("brt")&&l[6]>=g("bat")&&l[8]>=g("gar")&&l[5]>=g("gpu"));
$("nalt").textContent=list.length+" Laptop";
if(list.length<2){last=null;$("res").innerHTML=`<div class="empty"><b>Hanya ${list.length} laptop yang cocok.</b><br>Longgarkan syarat minimum (misalnya RAM, berat, atau baterai) atau naikkan anggaran.</div>`;return}
const w=weights(),T=topsis(list,w);last={T,w};T.rows.sort((a,b)=>b.s-a.s);
const why=r=>{const c=r.rel.map((x,j)=>[x,j]).sort((a,b)=>b[0]-a[0]).slice(0,2).map(a=>K[a[1]].toLowerCase());return`Unggul di ${c[0]} dan ${c[1]}. ${r.l[9]}.`};
const t=T.rows[0];
$("res").innerHTML=`<div class="hero"><span class="crown">♛ Peringkat 1</span><div class="hp">${pic(t.l)}</div><div><h3>${t.l[0]}</h3><small style="color:var(--mut)">Nilai Preferensi (Vᵢ)</small><br><span class="v">${f(t.s,4)}</span> <span class="badge">👍 Rekomendasi Terbaik</span><div class="why">Rp${f(t.l[1])} jt · ${t.l[3]} GB RAM · ${t.l[4]} GB SSD · ${f(t.l[7],2)} kg. ${why(t)}</div></div></div>
<div class="tw"><table><thead><tr><th>Peringkat</th><th>Alternatif Laptop</th><th class="r">Nilai Vᵢ</th></tr></thead><tbody>${T.rows.slice(1,6).map((r,i)=>`<tr><td><span class="rk">${i+2}</span></td><td><div style="display:flex;gap:10px;align-items:center"><div class="th">${pic(r.l)}</div><div><b>${r.l[0]}</b><div class="why" style="margin:0">Rp${f(r.l[1])} jt · ${r.l[3]} GB · ${f(r.l[7],2)} kg</div></div></div></td><td class="r n" style="min-width:130px">${f(r.s,4)}<div class="bar" style="margin-top:5px"><i style="width:${r.s*100}%"></i></div></td></tr>`).join("")}</tbody></table></div>`;
tops()}
$("go").onclick=()=>{steps(2);setTimeout(search,350)};
$("reset").onclick=()=>{["bud","ram","gpu","ssd","brt","bat","gar"].forEach(i=>$(i).selectedIndex=$(i).querySelector("[selected]")?[...$(i).options].findIndex(o=>o.hasAttribute("selected")):0);purp=new Set(["Microsoft Office","Microsoft Excel"]);document.querySelectorAll("#purp input").forEach(c=>c.checked=purp.has(c.value));steps(1);search();steps(1)};
// Data alternatif
$("fb").innerHTML='<option value="">Semua merek</option>'+BR.map(b=>`<option>${b}</option>`).join("");
$("fk").innerHTML='<option value="">Semua kategori</option>'+[...new Set(L.map(l=>l[11]))].map(k=>`<option>${k}</option>`).join("");
function fillSeries(){const b=$("fb").value;$("fs").innerHTML='<option value="">Semua seri</option>'+[...new Set(L.filter(l=>!b||l[12]==b).map(l=>l[13]))].map(x=>`<option>${x}</option>`).join("")}
fillSeries();
function alt(){const w=weights(),q=$("q").value.toLowerCase();const S=topsis(L,w).rows;const sc=Object.fromEntries(S.map(r=>[r.l[0],r.s]));
const mx=Math.max(...S.map(r=>r.s)),mn=Math.min(...S.map(r=>r.s));
const rows=S.filter(r=>r.l[0].toLowerCase().includes(q)&&(!$("fb").value||r.l[12]==$("fb").value)&&(!$("fs").value||r.l[13]==$("fs").value)&&(!$("fk").value||r.l[11]==$("fk").value)&&r.l[3]>=+$("fr").value&&r.l[1]<=+$("fp").value).sort((a,b)=>b.s-a.s);
$("tb").innerHTML=rows.length?rows.map(r=>{const l=r.l,p=Math.round(r.s*100);return`<tr><td><div style="display:flex;gap:10px;align-items:center"><div class="th">${pic(l)}</div><div><b>${l[0]}</b><div class="why" style="margin:0">${l[12]} · seri ${l[13]} · ${l[11]}</div></div></div></td><td><button class="cmpbtn ${cmp.has(l[0])?"on":""}" data-n="${l[0]}">${cmp.has(l[0])?"✓ Dipilih":"＋ Bandingkan"}</button></td><td class="r n">Rp${f(l[1])} jt</td><td class="r">${l[3]} GB</td><td class="r">${l[4]} GB</td><td class="r">${f(l[7],2)} kg</td><td class="r">${l[6]} jam</td><td><div class="ring" style="--p:${p}"><b>${p}</b></div></td></tr>`}).join(""):`<tr><td colspan="8" class="empty">Tidak ada laptop yang cocok dengan filter.</td></tr>`;
$("cnt").textContent=`Menampilkan ${rows.length} dari ${L.length} model`;
document.querySelectorAll(".cmpbtn").forEach(b=>b.onclick=()=>{const n=b.dataset.n;if(cmp.has(n))cmp.delete(n);else if(cmp.size<3)cmp.add(n);alt()});
const C=L.filter(l=>cmp.has(l[0]));$("cmp").innerHTML=C.length>1?`<h2 style="margin-top:14px">Perbandingan</h2><div class="tw"><table><thead><tr><th>Kriteria</th>${C.map(c=>`<th class="r">${c[0]}</th>`).join("")}</tr></thead><tbody>${K.map((k,j)=>{const v=C.map(c=>c[j+1]),b=COST[j]?Math.min(...v):Math.max(...v);return`<tr><td>${k}</td>${v.map(x=>`<td class="r ${x==b?"best":""}">${f(x,x%1?2:0)}</td>`).join("")}</tr>`}).join("")}<tr><td>Skor TOPSIS</td>${C.map(c=>`<td class="r"><b>${f(sc[c[0]],4)}</b></td>`).join("")}</tr></tbody></table></div>`:"";}
["q","fb","fs","fk","fr","fp"].forEach(i=>$(i).oninput=alt);
$("fb").addEventListener("input",()=>{fillSeries();alt()});
// AHP & survei
const mxw=Math.max(...W0);$("wb").innerHTML=K.map((k,i)=>`<div class="w"><span>${k}</span><div class="bar"><i style="width:${W0[i]/mxw*100}%"></i></div><b>${f(W0[i]*100)}%</b></div>`).join("");
$("cr").textContent=f(A.cr,3)+(A.cr<.1?" (konsisten)":" (perlu ditinjau)");
$("mx").innerHTML=`<table><thead><tr><th></th>${K.map(k=>`<th class="r">${k}</th>`).join("")}</tr></thead><tbody>${G.map((r,i)=>`<tr><td><b>${K[i]}</b></td>${r.map(v=>`<td class="r">${f(v,2)}</td>`).join("")}</tr>`).join("")}</tbody></table>`;
const N=[["Rekomendasi otomatis",14],["Input anggaran",14],["Pilih prioritas",14],["Perbandingan spek",15],["Ranking laptop",15],["Detail spesifikasi",14],["Alasan rekomendasi",14],["Tampilan sederhana",15],["Akses lewat ponsel",15]];
$("need").innerHTML=N.map(r=>`<div class="w" style="grid-template-columns:150px 1fr 44px"><span>${r[0]}</span><div class="bar"><i style="width:${r[1]/15*100}%"></i></div><b>${f(r[1]/15*100,0)}%</b></div>`).join("")+`<div class="note">Responden yang menjawab cukup membutuhkan sampai sangat membutuhkan.</div>`;
// TOPSIS steps
function tops(){if(!last){$("tp").innerHTML=`<div class="card empty">Jalankan "Cari Rekomendasi" dulu untuk melihat perhitungan.</div>`;return}
const {T,w}=last,tb=(h,rows)=>`<div class="tw"><table><thead><tr><th>Alternatif</th>${h.map(x=>`<th class="r">${x}</th>`).join("")}</tr></thead><tbody>${rows}</tbody></table></div>`;
const rw=fn=>T.rows.map(r=>`<tr><td>${r.l[0]}</td>${fn(r)}</tr>`).join("");
$("tp").innerHTML=`<div class="card"><h2>1. Bobot kriteria (AHP disesuaikan tujuan)</h2>${tb(K,`<tr><td>Bobot</td>${w.map(x=>`<td class="r">${f(x,4)}</td>`).join("")}</tr>`)}</div>
<div class="card" style="margin-top:14px"><h2>2. Matriks ternormalisasi terbobot (yᵢⱼ)</h2>${tb(K,rw(r=>r.V.map(v=>`<td class="r">${f(v,4)}</td>`).join("")))}<div class="note">Harga dan Berat adalah kriteria biaya, yang lain kriteria manfaat.</div></div>
<div class="card" style="margin-top:14px"><h2>3. Solusi ideal</h2>${tb(K,`<tr><td>A⁺ (ideal positif)</td>${T.ip.map(v=>`<td class="r">${f(v,4)}</td>`).join("")}</tr><tr><td>A⁻ (ideal negatif)</td>${T.im.map(v=>`<td class="r">${f(v,4)}</td>`).join("")}</tr>`)}</div>
<div class="card" style="margin-top:14px"><h2>4. Jarak dan nilai preferensi</h2>${tb(["D⁺","D⁻","Vᵢ","Peringkat"],T.rows.map((r,i)=>`<tr><td>${r.l[0]}</td><td class="r">${f(r.dp,4)}</td><td class="r">${f(r.dn,4)}</td><td class="r"><b>${f(r.s,4)}</b></td><td class="r">${i+1}</td></tr>`).join(""))}</div>`}
// nav
document.querySelectorAll("aside button").forEach(b=>b.onclick=()=>{document.querySelectorAll("aside button").forEach(x=>x.removeAttribute("aria-current"));b.setAttribute("aria-current","true");["rek","alt","ahp","top","sur"].forEach(s=>$("v-"+s).classList.toggle("hide",s!=b.dataset.v));if(b.dataset.v=="alt")alt();if(b.dataset.v=="top")tops()});
$("k1").textContent=L.length;$("k2").textContent=BR.length;$("k4").textContent=f(A.cr,3);
search();steps(1);
