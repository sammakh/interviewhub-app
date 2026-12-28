// "Natijalar" bo‘limi. Hamma natija shu yerga yoziladi. MANBA bo‘sh turganda bo‘lim saytda ko‘rinmaydi.
// Repo ochiq: telefon, Telegram, familiya va kompaniya nomini yozmang. Ism va rasm faqat odamning roziligi bilan.
export const MANBA={
 // tezlik: necha kishi qancha vaqtda ishga kirgan, masalan [['1 hafta ichida',10],['1–2 haftada',8]]
 tezlik:[],
 izoh:'',
 // odamlar: {lavozim:'Updater',muddat:'9 kunda',ism:'',gap:'',rasm:'natija/1.webp'}; faqat lavozim shart
 odamlar:[],
};

const el=(t,c,m)=>{const n=document.createElement(t);if(c)n.className=c;if(m!=null)n.textContent=m;return n};
const ss=(a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x)};

export function natija(sek,{tinch},M=MANBA){
 const tez=M.tezlik.filter(t=>t[1]>0);
 if(!tez.length&&!M.odamlar.length)return false;
 sek.hidden=false;
 sek.querySelector('.lead').hidden=!tez.length;
 if(tez.length)yollar(sek.querySelector('.nyol'),tez,tinch);
 const iz=sek.querySelector('.nizoh');iz.textContent=M.izoh;iz.hidden=!M.izoh;
 const ul=sek.querySelector('.nl');ul.hidden=!M.odamlar.length;
 M.odamlar.forEach((o,i)=>{
  const li=el('li'),bor=o.gap||o.rasm,b=el(bor?'button':'div','nq');
  b.append(el('b','',o.lavozim),el('span','',o.muddat||''));li.append(b);
  if(bor){
   const ich=el('div','ich'),d=el('div');ich.id='ntj'+i;ich.append(d);
   if(o.gap)d.append(el('p','',o.gap));if(o.ism)d.append(el('small','',o.ism));
   b.setAttribute('aria-expanded',false);b.setAttribute('aria-controls',ich.id);
   b.onclick=()=>{const on=li.classList.toggle('on');b.setAttribute('aria-expanded',on);
    if(on&&o.rasm&&!d.querySelector('img')){const r=el('img');r.src=o.rasm;r.alt='Natija: '+o.lavozim;d.append(r)}};
   li.append(ich)}
  ul.append(li)});
 return true;
}

// Tungi yo‘l: har bir odam bitta chiroq izi, ishga kirgan vaqtida yo‘ldan burilib chiqadi
function yollar(quti,tez,tinch){
 quti.hidden=false;
 const c=el('canvas');c.setAttribute('aria-hidden','true');quti.append(c);
 const ol=el('ol');quti.append(ol);
 const N=tez.length,jami=tez.reduce((a,t)=>a+t[1],0);
 const joy=i=>(i+.62)/(N+.12);
 tez.forEach(([nom,son],i)=>{const li=el('li');li.style.setProperty('--u',joy(i)*100+'%');li.append(el('b','',son),el('span','',nom));ol.append(li)});
 let urug=7;const r=()=>(urug=urug*16807%2147483647)/2147483647;
 const izlar=[];let q=0;
 tez.forEach(([,son],i)=>{for(let k=0;k<son;k++,q++)izlar.push({i,f:son<2?0:k/(son-1)-.5,y:q/jami-.5,e:r(),t:r()*.45,o:r(),g:r()})});
 const x=c.getContext('2d');let W,H,D,tik,t=tinch?1:0,oxirgi=0,yur=false;
 const nuqta=(u,v)=>tik?[v,u]:[u,v];
 const olch=()=>{D=Math.min(devicePixelRatio||1,2);W=c.clientWidth;H=c.clientHeight;tik=quti.clientWidth<700;c.width=W*D;c.height=H*D;
  const L=tik?H:W,K=tik?W:H,asos=tik?K*.13:K*.8,uchi=tik?K*.43:K*.4,eni=tik?46:74;
  for(const z of izlar){
   const X=joy(z.i)*L,egri=tik?90:Math.min(190,L*.14),v0=asos+z.y*eni*(tik?-1:1),p=[],tarq=tik?56:Math.min(110,L*.09);
   const x1=X+z.f*tarq,y1=uchi+(z.e-.5)*(tik?34:54);
   for(let s=0;s<=26;s++){const a=s/26,u=-60+(X-egri+60)*a;p.push([u,v0+Math.sin(u/L*5+.6)*(tik?5:10)])}
   const[a0,b0]=p[p.length-1];
   for(let s=1;s<=22;s++){const a=s/22,m=1-a,h1=[a0+egri*.75,b0],h2=[x1,b0+(y1-b0)*.35];p.push([m*m*m*a0+3*m*m*a*h1[0]+3*m*a*a*h2[0]+a*a*a*x1,m*m*m*b0+3*m*m*a*h1[1]+3*m*a*a*h2[1]+a*a*a*y1])}
   z.p=p.map(n=>nuqta(...n))}
  chiz()};
 const chiz=()=>{x.setTransform(D,0,0,D,0,0);x.clearRect(0,0,W,H);x.globalCompositeOperation='lighter';x.lineCap='round';x.lineJoin='round';
  for(const z of izlar){
   const a=ss(z.t,z.t+.55,t),n=a*(z.p.length-1);if(n<=0)continue;const m=Math.floor(n),bosh=z.p[Math.min(m+1,z.p.length-1)],k=n-m,b=z.p[m],u=[b[0]+(bosh[0]-b[0])*k,b[1]+(bosh[1]-b[1])*k];
   const rang=z.g<.62?'255,58,46':z.g<.88?'255,150,70':'255,226,190';
   const yo=()=>{x.beginPath();x.moveTo(...z.p[0]);for(let s=1;s<=m;s++)x.lineTo(...z.p[s]);x.lineTo(...u);x.stroke()};
   x.strokeStyle=`rgba(${rang},.07)`;x.lineWidth=6;yo();x.strokeStyle=`rgba(${rang},${.3+z.o*.35})`;x.lineWidth=1.1;yo();
   const g=x.createRadialGradient(...u,0,...u,13);g.addColorStop(0,'rgba(255,236,206,1)');g.addColorStop(.16,'rgba(255,214,160,.95)');g.addColorStop(.32,`rgba(${rang},.35)`);g.addColorStop(1,`rgba(${rang},0)`);x.fillStyle=g;x.fillRect(u[0]-13,u[1]-13,26,26)}
  };
 const kadr=n=>{if(!yur)return;const dt=Math.min(.05,(n-(oxirgi||n))/1000);oxirgi=n;t=Math.min(1,t+dt/3.4);chiz();if(t<1)requestAnimationFrame(kadr);else yur=false};
 new ResizeObserver(olch).observe(quti);olch();
 if(!tinch)new IntersectionObserver(e=>{const k=e.some(n=>n.isIntersecting);if(k&&t<1&&!yur){yur=true;oxirgi=0;requestAnimationFrame(kadr)}else if(!k)yur=false},{threshold:.3}).observe(quti);
}
