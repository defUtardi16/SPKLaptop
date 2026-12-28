/* Splash screen: memuat font dan foto halaman depan. Selama memuat, nama tim muncul satu per satu
   dan segi delapan kriteria tergambar. Situs baru dibuka setelah pengguna mengeklik atau mengetuk.
   Penutupnya: segi delapan membesar memenuhi layar, lalu warnanya mengecil dan mendarat
   tepat di sorotan kata "pas," pada judul, jadi menyambung ke halaman utama. */
window.spkSplash=function(start){
  "use strict";
  const box=$("loader"),num=$("loaderNum"),stt=$("spStatus"),fill=$("spFill"),btn=$("spGo"),crew=[...$("spTeam").children];
  const seen=(()=>{try{const s=sessionStorage.getItem("spk-seen");sessionStorage.setItem("spk-seen","1");return!!s}catch(e){return false}})();
  const MIN=RM?0:seen?1400:3400,MAX=9000;       // lama memuat minimum / batas tunggu kalau koneksi lambat
  const top=Math.max(...W0),shape=W0.map(w=>.28+.72*w/top);   // bentuk akhirnya = bobot 15 responden
  const rad=spkRadar($("spRadar"),["a"]);
  const lab=[...box.querySelectorAll(".rd-t")];
  // sapuan radar selama memuat, lalu denyut segi delapan setelah siap
  const oct=[0,1,2,3,4,5,6,7].map(i=>rad.pt(i,1).map(v=>v.toFixed(1)).join(",")).join(" ");
  $("spRadar").insertAdjacentHTML("afterbegin",`<path class="sp-scan" d="M0 0L0 -120A120 120 0 0 1 84.9 -84.9Z"/><polygon class="sp-son" points="${oct}"/><polygon class="sp-son b" points="${oct}"/>`);
  $("spGoT").textContent=matchMedia("(hover:hover) and (pointer:fine)").matches?"Klik untuk masuk":"Ketuk untuk masuk";
  // selama splash terbuka, isi halaman di belakangnya tidak bisa dijangkau tombol Tab
  const off=[...document.body.children].filter(e=>e!==box&&!e.inert&&!("keep" in e.dataset));off.forEach(e=>e.inert=true);
  const enter=()=>{off.forEach(e=>e.inert=false);start()};

  /* --- yang dimuat: font, foto melayang, foto kartu, 12 foto pertama katalog --- */
  const src=[...new Set([...document.querySelectorAll("#floatField img,.stack img,#tb .card:nth-child(-n+12) img")].map(i=>i.src).filter(s=>!s.startsWith("data:")))];
  let done=0;const total=src.length+1,tick1=()=>{done++};
  Promise.all([500,700,800].map(w=>document.fonts?document.fonts.load(w+' 40px "Inter Tight"'):0)).then(tick1,tick1);
  src.forEach(s=>{const i=new Image();i.onload=i.onerror=tick1;i.src=s});

  const t0=performance.now();let p=0,was=t0,state="load";
  function loop(t){
    const el=t-t0,real=el>MAX?1:done/total,goal=Math.min(real,MIN?el/MIN:1);
    p+=(goal-p)*(1-Math.exp(-(t-was)/110));was=t;if(RM||goal>=1&&p>.995)p=goal;
    draw();if(p<1)requestAnimationFrame(loop);else setTimeout(ready,RM?0:260)}
  function draw(){
    num.textContent=Math.round(p*100);
    stt.textContent=p>=1?"Siap":done<total?`Memuat foto ${Math.max(done-1,0)}/${src.length}`:`${L.length} laptop siap`;
    const v=shape.map((s,i)=>{const q=Math.min(Math.max(p*1.9-i*.13,0),1);return s*(1-Math.pow(1-q,3))});
    rad.now(0,v);lab.forEach((e,i)=>e.classList.toggle("on",v[i]>shape[i]*.6));
    const k=Math.floor(p*5.4-.12);            // nama yang sedang disorot
    crew.forEach((e,i)=>{e.classList.toggle("on",i<=k);e.classList.toggle("now",i===k&&p<1)})}
  requestAnimationFrame(loop);
  // pengaman kalau perangkat menahan animasi: tombol masuk tetap muncul
  setTimeout(()=>{if(state==="load"){p=1;draw();ready()}},MAX+3000);

  function ready(){
    if(state!=="load")return;state="ready";
    box.classList.add("ready");btn.disabled=false;box.dataset.cursor="Masuk";
    btn.focus({preventScroll:true,focusVisible:false});if(!RM)requestAnimationFrame(alive)}

  /* Sambil menunggu diklik, grafik bernapas dan sudut terdekat tertarik ke arah kursor */
  let ma=null,mk=0;
  box.addEventListener("pointermove",e=>{const r=$("spRadar").getBoundingClientRect(),x=e.clientX-r.left-r.width/2,y=e.clientY-r.top-r.height/2;
    ma=Math.atan2(y,x);mk=Math.max(0,1-Math.hypot(x,y)/(r.width*1.1))},{passive:true});
  function alive(t){if(state!=="ready")return;
    rad.now(0,rad.cur[0].map((c,i)=>{const d=ma===null?0:Math.max(0,Math.cos(ma-(-Math.PI/2+i*Math.PI/4)));
      const goal=Math.min(shape[i]*(1+.05*Math.sin(t/520+i*.8))+.5*mk*d**5,1.04);return c+(goal-c)*.12}));
    requestAnimationFrame(alive)}
  box.addEventListener("click",e=>{if(state!=="ready")return;state="out";const g=btn.getBoundingClientRect();
    spkBurst(e.clientX||g.left+g.width/2,e.clientY||g.top+g.height/2,24,150);
    delete box.dataset.cursor;const c=document.querySelector(".cur-lab"),d=document.querySelector(".cur");c&&c.classList.remove("show");d&&d.classList.remove("hide");
    if(RM){enter();box.remove()}else leave()});

  function leave(){
    const vw=innerWidth,vh=innerHeight,r=$("spRadar").getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2,k=Math.min(r.width/380,r.height/304),now=rad.cur[0].slice();
    const poly=m=>`polygon(${now.map((s,i)=>{const [x,y]=rad.pt(i,s);return`${(cx+x*k*m).toFixed(1)}px ${(cy+y*k*m).toFixed(1)}px`}).join(",")})`;
    const far=Math.hypot(vw,vh)*2.4/(120*k*Math.min(...shape));
    box.classList.add("out");fill.style.visibility="visible";
    const grow=fill.animate([{clipPath:poly(1)},{clipPath:poly(far)}],{duration:900,delay:120,easing:"cubic-bezier(.7,0,.25,1)",fill:"both"});
    grow.finished.then(()=>{
      box.classList.add("cut");document.body.classList.remove("is-loading");   // scrollbar muncul dulu, baru diukur
      /* posisi akhir kata "pas," diukur tanpa animasi masuknya */
      const em=document.querySelector(".hero-title em"),ln=em&&em.closest(".line"),sp=ln&&ln.firstElementChild;let to=null;
      if(em){sp.style.transition="none";sp.style.transform="none";
        const a=em.getBoundingClientRect(),b=ln.getBoundingClientRect();
        const T=Math.max(a.top,b.top),B=Math.min(a.bottom,b.bottom);
        if(T>=0&&B<=vh&&a.width)to=`inset(${T}px ${vw-a.right}px ${vh-B}px ${a.left}px round ${parseFloat(getComputedStyle(em).fontSize)*.16}px)`;
        sp.style.transform="";void sp.offsetWidth;sp.style.transition=""}
      grow.cancel();enter();
      const end=fill.animate([{clipPath:"inset(0px 0px 0px 0px round 0px)"},{clipPath:to||"inset(0px 0px 100% 0px round 0px)"}],{duration:1150,easing:"cubic-bezier(.76,0,.18,1)",fill:"forwards"});
      end.finished.then(()=>box.animate([{opacity:1},{opacity:0}],{duration:180,fill:"forwards"}).finished).then(()=>box.remove())})}
};
