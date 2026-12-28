/* Grafik segi delapan (satu sudut = satu kriteria), dipakai di splash, profil kebutuhan, dan alasan.
   Lima cincin = lima tingkat skala Likert. Nilai yang dikirim 0..1. */
"use strict";
const RADAR_L=["Harga","Prosesor","RAM","Penyimpanan","GPU","Baterai","Berat","Garansi"];
function spkRadar(svg,series,{labels=true,R=120}={}){
  const A=i=>-Math.PI/2+i*Math.PI/4,pt=(i,v)=>[Math.cos(A(i))*R*v,Math.sin(A(i))*R*v];
  const P=vals=>vals.map((v,i)=>pt(i,v).map(x=>x.toFixed(2)).join(",")).join(" ");
  const all=v=>Array(8).fill(v),anc=i=>i%4===0?"middle":i<4?"start":"end";
  svg.setAttribute("viewBox",labels?"-190 -152 380 304":"-124 -124 248 248");
  svg.innerHTML=[1,2,3,4,5].map(k=>`<polygon class="rd-ring" points="${P(all(k/5))}"/>`).join("")+
    all(0).map((_,i)=>{const [x,y]=pt(i,1);return`<line class="rd-ax" x2="${x.toFixed(1)}" y2="${y.toFixed(1)}"/>`}).join("")+
    (labels?RADAR_L.map((t,i)=>{const [x,y]=pt(i,1.1);return`<text class="rd-t" data-i="${i}" x="${x.toFixed(1)}" y="${(y+(i===0?-2:i===4?11:4)).toFixed(1)}" text-anchor="${anc(i)}">${t}</text>`}).join(""):"")+
    series.map(c=>`<polygon class="rd-s ${c}" points="${P(all(0))}"/>`).join("")+
    series.map(c=>all(0).map(()=>`<circle class="rd-d ${c}" r="3.6"/>`).join("")).join("");
  const pol=[...svg.querySelectorAll(".rd-s")],dot=[...svg.querySelectorAll(".rd-d")],cur=series.map(()=>all(0)),job=[];
  const draw=k=>{pol[k].setAttribute("points",P(cur[k]));cur[k].forEach((v,i)=>{const [x,y]=pt(i,v),c=dot[k*8+i];c.setAttribute("cx",x.toFixed(2));c.setAttribute("cy",y.toFixed(2))})};
  series.forEach((_,k)=>draw(k));
  return{pt,cur,
    now(k,vals){cur[k]=vals.slice();draw(k)},
    set(k,vals,dur=700){
      if(RM||!dur){cur[k]=vals.slice();draw(k);return}
      const from=cur[k].slice(),t0=performance.now(),id=job[k]=(job[k]||0)+1;
      const step=t=>{if(job[k]!==id||!svg.isConnected)return;const p=Math.min((t-t0)/dur,1);
        // sedikit memantul supaya terasa seperti ditarik
        const e=p>=1?1:1-Math.pow(2,-9*p)*Math.cos(p*7.5);
        cur[k]=vals.map((v,i)=>from[i]+(v-from[i])*e);draw(k);if(p<1)requestAnimationFrame(step)};
      requestAnimationFrame(step)}}}
