/* Splash screen: memuat font dan foto halaman depan sambil menggambar segi delapan kriteria.
   Penutupnya: segi delapan membesar memenuhi layar, lalu warnanya mengecil dan mendarat
   tepat di sorotan kata "pas," pada judul, jadi menyambung ke halaman utama. */
window.spkSplash=function(start){
  "use strict";
  const box=$("loader"),num=$("loaderNum"),stt=$("spStatus"),fill=$("spFill");
  const seen=(()=>{try{const s=sessionStorage.getItem("spk-seen");sessionStorage.setItem("spk-seen","1");return!!s}catch(e){return false}})();
  const MIN=seen?1000:2600,MAX=9000;            // lama tampil minimum / batas tunggu kalau koneksi lambat
  const top=Math.max(...W0),shape=W0.map(w=>.28+.72*w/top);   // bentuk akhirnya = bobot 15 responden
  const rad=spkRadar($("spRadar"),["a"]);
  const lab=[...box.querySelectorAll(".rd-t")];

  /* --- yang dimuat: font, foto melayang, foto kartu, 12 foto pertama katalog --- */
  const src=[...new Set([...document.querySelectorAll("#floatField img,.stack img,#tb .card:nth-child(-n+12) img")].map(i=>i.src).filter(s=>!s.startsWith("data:")))];
  let done=0;const total=src.length+1,tick1=()=>{done++};
  Promise.all([500,700,800].map(w=>document.fonts?document.fonts.load(w+' 40px "Inter Tight"'):0)).then(tick1,tick1);
  src.forEach(s=>{const i=new Image();i.onload=i.onerror=tick1;i.src=s});

  const t0=performance.now();let p=0,skip=false,was=t0;
  box.addEventListener("click",()=>skip=true);
  addEventListener("keydown",e=>{if(e.key==="Escape"||e.key==="Enter")skip=true},{once:true});
  function loop(t){
    const el=t-t0,real=el>MAX||skip?1:done/total,goal=Math.min(real,skip?1:el/MIN);
    p+=(goal-p)*(1-Math.exp(-(t-was)/(skip?40:110)));was=t;if(goal>=1&&p>.995)p=1;
    num.textContent=Math.round(p*100);
    stt.textContent=p>=1?"Siap":done<total?`Memuat foto ${Math.max(done-1,0)}/${src.length}`:`${L.length} laptop siap`;
    const v=shape.map((s,i)=>{const q=Math.min(Math.max(p*1.9-i*.13,0),1);return s*(1-Math.pow(1-q,3))});
    rad.now(0,v);lab.forEach((e,i)=>e.classList.toggle("on",v[i]>shape[i]*.6));
    if(p<1)requestAnimationFrame(loop);else setTimeout(leave,seen?120:420)}
  requestAnimationFrame(loop);

  // pengaman: apa pun yang terjadi, halaman tetap terbuka
  setTimeout(()=>{if(box.isConnected){start();box.remove()}},MAX+5000);
  function leave(){
    const vw=innerWidth,vh=innerHeight,r=$("spRadar").getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2,k=Math.min(r.width/380,r.height/304);
    const poly=m=>`polygon(${shape.map((s,i)=>{const [x,y]=rad.pt(i,s);return`${(cx+x*k*m).toFixed(1)}px ${(cy+y*k*m).toFixed(1)}px`}).join(",")})`;
    const far=Math.hypot(vw,vh)*2.4/(120*k*Math.min(...shape));
    box.classList.add("out");fill.style.visibility="visible";
    const grow=fill.animate([{clipPath:poly(1)},{clipPath:poly(far)}],{duration:820,easing:"cubic-bezier(.7,0,.25,1)",fill:"forwards"});
    grow.finished.then(()=>{
      box.classList.add("cut");document.body.classList.remove("is-loading");   // scrollbar muncul dulu, baru diukur
      /* posisi akhir kata "pas," diukur tanpa animasi masuknya */
      const em=document.querySelector(".hero-title em"),ln=em&&em.closest(".line"),sp=ln&&ln.firstElementChild;let to=null;
      if(em){sp.style.transition="none";sp.style.transform="none";
        const a=em.getBoundingClientRect(),b=ln.getBoundingClientRect();
        const T=Math.max(a.top,b.top),B=Math.min(a.bottom,b.bottom);
        if(T>=0&&B<=vh&&a.width)to=`inset(${T}px ${vw-a.right}px ${vh-B}px ${a.left}px round ${parseFloat(getComputedStyle(em).fontSize)*.16}px)`;
        sp.style.transform="";void sp.offsetWidth;sp.style.transition=""}
      grow.cancel();start();
      const end=fill.animate([{clipPath:"inset(0px 0px 0px 0px round 0px)"},{clipPath:to||"inset(0px 0px 100% 0px round 0px)"}],{duration:1150,easing:"cubic-bezier(.76,0,.18,1)",fill:"forwards"});
      end.finished.then(()=>box.animate([{opacity:1},{opacity:0}],{duration:180,fill:"forwards"}).finished).then(()=>box.remove())})}
};
