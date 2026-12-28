/* SPK Pemilihan Laptop - data dan rumus bersama (dipakai index.html dan metode.html) */
"use strict";
/* ---------- Data ---------- */
const K=["Harga","Prosesor","RAM","Penyimpanan","GPU","Baterai","Berat","Garansi"],COST=[1,0,0,0,0,0,1,0];
// Matriks gabungan 15 responden (rata-rata geometrik), sama dengan sheet "Bobot AHP" di Excel
const G=[[1,0.5985658,0.5689165,0.4939114,0.5817991,0.8982659,1.5973551,1.0820939],[1.6706602,1,0.8305442,1.3181057,1.1003837,1.1839936,1.5526628,1.870474],[1.7577271,1.2040298,1,2.0350421,1.0759681,1.6147344,2.1896842,1.2740073],[2.0246546,0.7586645,0.4913903,1,0.9293522,1.363767,1.2250171,1.3181057],[1.7188063,0.9087739,0.9293956,1.0760183,1,1.2040137,1.5260417,1.4348592],[1.1132562,0.8445992,0.6192969,0.7332631,0.8305553,1,1,1.3256101],[0.6260349,0.6440549,0.4566869,0.8163151,0.6552901,1,1,0.8493738],[0.9241342,0.5346238,0.7849249,0.7586645,0.6969325,0.7543696,1.177338,1]];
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

const $=id=>document.getElementById(id);
const f=(x,d=1)=>Number(x).toFixed(d).replace(".",",");
const esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const RM=matchMedia("(prefers-reduced-motion: reduce)").matches;
/* Ilustrasi netral untuk laptop yang belum punya foto (warna aksen per kategori) */
const ART={},ACC={Gaming:"#d7f45a",Kreator:"#8070ff",Ultrabook:"#ff6a9a",Bisnis:"#ec93f5",Reguler:"#bfc0c6"};
function art(l){
  const k=l[0];if(ART[k])return ART[k];
  const x=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&apos;"}[c]));
  const b=l.brand||k.split(" ")[0],m=k.slice(b.length+1),t=m.length>24?m.slice(0,23)+"…":m,a=ACC[l.cat]||ACC.Reguler,g=l.cat==="Gaming";
  const svg=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 6 400 240"><rect x="62" y="14" width="276" height="182" rx="12" fill="#151517"/><rect x="72" y="24" width="256" height="160" rx="5" fill="#222226"/>`+
    `<rect x="72" y="24" width="256" height="160" rx="5" fill="${a}" opacity=".18"/><circle cx="200" cy="19" r="1.8" fill="#3a3a3f"/>`+
    `<text x="200" y="104" text-anchor="middle" font-family="Helvetica,Arial,sans-serif" font-size="38" font-weight="800" letter-spacing="-1" fill="#f4f4f5">${x(b)}</text>`+
    `<text x="200" y="132" text-anchor="middle" font-family="Helvetica,Arial,sans-serif" font-size="15" font-weight="700" fill="${a}">${x(t)}</text>`+
    `<rect x="176" y="146" width="48" height="16" rx="8" fill="none" stroke="#5a5a60"/><text x="200" y="158" text-anchor="middle" font-family="Helvetica,Arial,sans-serif" font-size="10" font-weight="700" fill="#a0a0a6">${x(l.year||"")}</text>`+
    `<path d="M40 198h320l30 30H10z" fill="#c4c4c9"/><path d="M10 228h380v6a8 8 0 0 1-8 8H18a8 8 0 0 1-8-8z" fill="#a9a9ae"/><rect x="170" y="228" width="60" height="5" rx="2.5" fill="#8f8f94"/>`+
    (g?`<path d="M64 211h272" stroke="${a}" stroke-width="3" stroke-linecap="round" opacity=".9"/>`:`<path d="M64 211h272" stroke="#b2b2b7" stroke-width="2" stroke-linecap="round"/>`)+`</svg>`;
  return ART[k]="data:image/svg+xml;charset=utf-8,"+encodeURIComponent(svg)}
const pic=l=>IMG[l[0]]||(typeof PHOTO!=="undefined"&&PHOTO[l[0]])||"";
const img=(l,alt=true)=>`<img src="${pic(l)||art(l)}" alt="${alt?esc(l[0]):""}" loading="lazy" decoding="async">`;
const pad2=n=>String(n).padStart(2,"0");

/* ---------- Perhitungan ---------- */
/* AHP, rumusnya sama dengan Excel: jumlahkan tiap kolom, bagi, lalu rata-ratakan tiap baris.
   lam = rata-rata (A·w)/w, CI = (lam-n)/(n-1), CR = CI/RI dengan RI(8) = 1,41 */
function ahp(M){const n=M.length,sum=M[0].map((_,j)=>M.reduce((s,r)=>s+r[j],0)),N=M.map(r=>r.map((v,j)=>v/sum[j])),
    w=N.map(r=>r.reduce((s,v)=>s+v,0)/n),lam=M.reduce((s,r,i)=>s+r.reduce((t,v,j)=>t+v*w[j],0)/w[i],0)/n,ci=(lam-n)/(n-1);
  return{M,N,sum,w,lam,ci,cr:Math.max(ci,0)/1.41}}
const A=ahp(G),W0=A.w;
/* Nilai Likert 1-5 -> matriks berpasangan. Selisih nilai dibaca di skala Saaty:
   0 -> 1 (sama penting), 1 -> 3, 2 -> 5, 3 -> 7, 4 -> 9 (mutlak lebih penting). Arah sebaliknya = kebalikannya.
   Sudah dicek untuk semua 495 kombinasi jawaban: CR tertinggi 0,040, jadi selalu di bawah 0,1. */
const saaty=(a,b)=>a>=b?2*(a-b)+1:1/(2*(b-a)+1);
const likertM=v=>v.map(a=>v.map(b=>saaty(a,b)));

function topsis(list,w){
  // RAM di atas 32 GB dan SSD di atas 1 TB dianggap setara 32 GB / 1 TB, supaya laptop ekstrem tidak mendominasi normalisasi
  const X=list.map(l=>[l[1],l[2],Math.min(l[3],32),Math.min(l[4],1024),l[5],l[6],l[7],l[8]]),n=8,nr=Array(n).fill(0);
  X.forEach(r=>r.forEach((v,j)=>nr[j]+=v*v));
  const R=X.map(r=>r.map((v,j)=>v/Math.sqrt(nr[j]))),V=R.map(r=>r.map((v,j)=>v*w[j]));
  const ip=[],im=[];
  for(let j=0;j<n;j++){const c=V.map(r=>r[j]);ip[j]=COST[j]?Math.min(...c):Math.max(...c);im[j]=COST[j]?Math.max(...c):Math.min(...c)}
  const rows=list.map((l,i)=>{let dp=0,dn=0;V[i].forEach((v,j)=>{dp+=(v-ip[j])**2;dn+=(v-im[j])**2});dp=Math.sqrt(dp);dn=Math.sqrt(dn);
    return{l,R:R[i],V:V[i],dp,dn,s:dn/((dp+dn)||1),
      // g = posisi 0..1 di antara nilai terburuk dan terbaik (null kalau semua laptop sama), rel = g x bobot
      g:V[i].map((v,j)=>ip[j]===im[j]?null:Math.abs(v-im[j])/Math.abs(ip[j]-im[j])),
      rel:V[i].map((v,j)=>Math.abs(v-im[j])/(Math.abs(ip[j]-im[j])||1)*w[j])}});
  return{rows,ip,im}}
