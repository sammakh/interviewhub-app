// Interaktiv shahar: rasm Blender’da yasalgan (shahar/), ustida jonli mashinalar, belgilar va vakansiya kartasi.
// E’lonlar xarita.html dan keladi (postMessage), shu yerda takrorlanmaydi.
const JOY={"pin":{"Recruiting":[0.6523,0.2498],"Dispatch":[0.4962,0.1151],"Updater":[0.3987,0.3912],"Safety":[0.452,0.6652],"Fleet":[0.8046,0.5126],"Accounting":[0.731,0.2152],"ELD":[0.7275,0.6197],"Sales":[0.2537,0.3107],"hub":[0.5243,0.4546]},"asos":[0.5239,0.5077],"zaxira":{"-3,-1":[0.1308,0.3244],"-3,0":[0.2339,0.2051],"-2,-2":[0.1486,0.5523],"-2,0":[0.3603,0.278],"-1,1":[0.5839,0.2278],"1,-3":[0.5192,1.1056],"1,1":[0.8768,0.3829],"2,0":[0.9754,0.6327]},"yol":[{"d":"E","q":[[-0.2143,0.2384],[-0.1789,0.2623],[-0.1427,0.2867],[-0.1056,0.3117],[-0.0676,0.3373],[-0.0287,0.3636],[0.0113,0.3906],[0.0522,0.4182],[0.0943,0.4465],[0.1374,0.4756],[0.1816,0.5055],[0.2271,0.5361],[0.2738,0.5676],[0.3218,0.6],[0.3711,0.6332],[0.4218,0.6675],[0.474,0.7027],[0.5277,0.7389],[0.5831,0.7762],[0.64,0.8146],[0.6988,0.8542],[0.7593,0.8951],[0.8218,0.9372],[0.8862,0.9807],[0.9528,1.0256],[1.0216,1.072],[1.0927,1.1199],[1.1662,1.1695],[1.2423,1.2208],[1.3211,1.2739],[1.4027,1.329]]},{"d":"W","q":[[1.4076,1.3006],[1.3267,1.2465],[1.2485,1.1943],[1.1729,1.1439],[1.0999,1.0951],[1.0293,1.048],[0.961,1.0024],[0.8949,0.9582],[0.8308,0.9155],[0.7687,0.874],[0.7084,0.8338],[0.65,0.7948],[0.5933,0.757],[0.5383,0.7202],[0.4848,0.6845],[0.4328,0.6498],[0.3823,0.6161],[0.3332,0.5833],[0.2854,0.5514],[0.2388,0.5203],[0.1935,0.4901],[0.1494,0.4606],[0.1064,0.4319],[0.0645,0.4039],[0.0237,0.3767],[-0.0162,0.3501],[-0.055,0.3241],[-0.093,0.2988],[-0.13,0.2741],[-0.1661,0.25],[-0.2014,0.2264]]},{"d":"E","q":[[-0.3429,0.3583],[-0.3071,0.3851],[-0.2702,0.4126],[-0.2325,0.4408],[-0.1938,0.4698],[-0.154,0.4995],[-0.1132,0.5299],[-0.0712,0.5613],[-0.0281,0.5935],[0.0162,0.6265],[0.0617,0.6606],[0.1086,0.6956],[0.1568,0.7316],[0.2065,0.7687],[0.2576,0.8069],[0.3104,0.8463],[0.3647,0.8868],[0.4208,0.9287],[0.4786,0.9719],[0.5383,1.0165],[0.6,1.0626],[0.6638,1.1102],[0.7298,1.1595],[0.798,1.2104],[0.8687,1.2632],[0.9419,1.3179],[1.0177,1.3746],[1.0965,1.4333],[1.1782,1.4944],[1.263,1.5578],[1.3513,1.6237]]},{"d":"W","q":[[1.3572,1.5896],[1.2697,1.525],[1.1856,1.4628],[1.1045,1.403],[1.0264,1.3453],[0.951,1.2896],[0.8783,1.236],[0.8081,1.1841],[0.7403,1.1341],[0.6747,1.0856],[0.6113,1.0388],[0.5499,0.9935],[0.4905,0.9496],[0.4329,0.9071],[0.3771,0.8659],[0.323,0.8259],[0.2705,0.7872],[0.2196,0.7496],[0.1701,0.713],[0.122,0.6775],[0.0753,0.643],[0.0299,0.6095],[-0.0143,0.5769],[-0.0573,0.5451],[-0.0991,0.5142],[-0.1399,0.4841],[-0.1796,0.4548],[-0.2182,0.4263],[-0.2559,0.3985],[-0.2927,0.3713],[-0.3285,0.3449]]},{"d":"N","q":[[0.0612,1.7861],[0.1216,1.6718],[0.1783,1.5646],[0.2316,1.4639],[0.2817,1.3691],[0.329,1.2797],[0.3737,1.1952],[0.4159,1.1153],[0.456,1.0396],[0.494,0.9677],[0.5301,0.8994],[0.5645,0.8344],[0.5972,0.7726],[0.6284,0.7135],[0.6582,0.6572],[0.6867,0.6034],[0.7139,0.5518],[0.74,0.5025],[0.765,0.4552],[0.789,0.4099],[0.812,0.3663],[0.8342,0.3245],[0.8555,0.2842],[0.8759,0.2455],[0.8957,0.2082],[0.9147,0.1723],[0.933,0.1376],[0.9507,0.1041],[0.9678,0.0718],[0.9843,0.0406],[1.0002,0.0105]]},{"d":"S","q":[[0.9863,0.0046],[0.9702,0.0345],[0.9535,0.0655],[0.9362,0.0976],[0.9183,0.1308],[0.8998,0.1652],[0.8806,0.2009],[0.8607,0.2379],[0.84,0.2764],[0.8185,0.3163],[0.7961,0.3578],[0.7729,0.401],[0.7486,0.446],[0.7234,0.4929],[0.6971,0.5418],[0.6696,0.5929],[0.6408,0.6462],[0.6108,0.7021],[0.5793,0.7605],[0.5463,0.8218],[0.5116,0.8862],[0.4752,0.9538],[0.4369,1.0249],[0.3966,1.0998],[0.354,1.1789],[0.309,1.2624],[0.2614,1.3508],[0.211,1.4445],[0.1574,1.544],[0.1004,1.6498],[0.0397,1.7626]]},{"d":"N","q":[[-0.2993,1.3924],[-0.235,1.3016],[-0.1743,1.216],[-0.1169,1.1349],[-0.0625,1.0582],[-0.011,0.9854],[0.038,0.9162],[0.0846,0.8504],[0.129,0.7878],[0.1713,0.7281],[0.2117,0.6711],[0.2503,0.6166],[0.2872,0.5645],[0.3225,0.5147],[0.3564,0.4669],[0.3888,0.4211],[0.42,0.3771],[0.4499,0.3348],[0.4787,0.2942],[0.5064,0.2551],[0.5331,0.2174],[0.5588,0.1812],[0.5836,0.1462],[0.6075,0.1124],[0.6306,0.0798],[0.6529,0.0484],[0.6744,0.0179],[0.6953,-0.0115],[0.7154,-0.04],[0.735,-0.0675],[0.7539,-0.0942]]},{"d":"S","q":[[0.7416,-0.0995],[0.7225,-0.0729],[0.7028,-0.0456],[0.6825,-0.0173],[0.6615,0.012],[0.6398,0.0422],[0.6174,0.0735],[0.5942,0.1058],[0.5701,0.1393],[0.5452,0.1741],[0.5193,0.2101],[0.4925,0.2474],[0.4646,0.2862],[0.4357,0.3266],[0.4055,0.3685],[0.3742,0.4121],[0.3416,0.4576],[0.3076,0.505],[0.2721,0.5544],[0.235,0.606],[0.1962,0.66],[0.1557,0.7165],[0.1132,0.7756],[0.0687,0.8377],[0.0219,0.9028],[-0.0273,0.9713],[-0.079,1.0433],[-0.1335,1.1193],[-0.1911,1.1994],[-0.2519,1.2841],[-0.3163,1.3738]]},{"d":"N","q":[[0.2773,2.0221],[0.3342,1.8924],[0.3874,1.7714],[0.4371,1.658],[0.4838,1.5517],[0.5277,1.4517],[0.569,1.3576],[0.608,1.2688],[0.6448,1.185],[0.6797,1.1056],[0.7127,1.0304],[0.7441,0.9589],[0.7738,0.8911],[0.8022,0.8265],[0.8292,0.765],[0.855,0.7063],[0.8796,0.6503],[0.9031,0.5968],[0.9256,0.5455],[0.9471,0.4965],[0.9678,0.4494],[0.9876,0.4043],[1.0066,0.361],[1.0249,0.3193],[1.0425,0.2793],[1.0594,0.2407],[1.0757,0.2036],[1.0914,0.1678],[1.1065,0.1333],[1.1212,0.1],[1.1353,0.0679]]},{"d":"S","q":[[1.1205,0.0616],[1.1061,0.0935],[1.0913,0.1266],[1.0759,0.1608],[1.06,0.1964],[1.0435,0.2332],[1.0263,0.2715],[1.0085,0.3112],[0.9899,0.3525],[0.9707,0.3955],[0.9506,0.4403],[0.9297,0.4869],[0.9078,0.5356],[0.885,0.5863],[0.8612,0.6394],[0.8363,0.6949],[0.8102,0.7531],[0.7829,0.814],[0.7542,0.8779],[0.7241,0.9451],[0.6924,1.0158],[0.659,1.0902],[0.6238,1.1687],[0.5865,1.2517],[0.5472,1.3395],[0.5054,1.4325],[0.4611,1.5312],[0.414,1.6362],[0.3638,1.7481],[0.3102,1.8676],[0.2529,1.9955]]}]};
const IW=4200,IH=2800,MO=['yanvar','fevral','mart','aprel','may','iyun','iyul','avgust','sentabr','oktabr','noyabr','dekabr'];
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const BOT='https://t.me/interviewhub_bot?start=sayt';
// xaritadagi oy 13 = keyingi yil yanvari
const kun=j=>Date.UTC(j.ms.at(-1)>12?2027:2026,(j.ms.at(-1)-1)%12,j.d);
const bugunT=()=>{const[y,m,d]=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Tashkent'}).format(new Date()).split('-').map(Number);return Date.UTC(y,m-1,d)};
const sana=t=>{const d=new Date(t);return d.getUTCDate()+'-'+MO[d.getUTCMonth()]};
const til=e=>e=='B2+'?'Kuchli B2':e;
const vaqt=j=>j.h.length?j.h.map(h=>h.split('-').map(x=>x.length>2?x:x+':00').join('–')).join(', '):j.s.map(x=>({kech:'Kechki smena',kun:'Kunduzgi smena',tun:'Tungi smena'}[x])).join(', ')||'Kelishiladi';
const joyi=j=>j.pl=='Toshkent'?'Toshkent':j.pl+(j.reg?'':' tumani');

export function shahar({sek,lav,chal,tinch,xarita}){
 const $=q=>sek.querySelector(q),oyna=$('.oyna'),img=$('.rasm'),cv=$('.jonli'),c=cv.getContext('2d'),pins=$('.pins'),karta=$('.karta'),halqa=$('.halqa');
 const st={x:JOY.asos[0],y:JOY.asos[1]-.03,z:1.02,tx:JOY.asos[0],ty:JOY.asos[1]-.03,tz:1.02};let W=1,H=1,B=1,dpr=1,elon=[],rej='bugun',PN=[],ochiq=null,mask=null,spr=null,bor=false;
 const zmax=()=>Math.max(2.2,1.5/B),size=()=>{W=oyna.clientWidth;H=oyna.clientHeight;B=Math.max(W/IW,H/IH)||1;dpr=Math.min(devicePixelRatio||1,1.5);cv.width=W*dpr;cv.height=H*dpr};
 const lim=()=>{if(!W||!H)return;st.tz=clamp(st.tz,1,zmax());const s=B*st.tz,hw=W/2/s/IW,hh=H/2/s/IH;st.tx=clamp(st.tx,hw,1-hw);st.ty=clamp(st.ty,hh,1-hh)};
 const yukla=()=>{if(bor)return;bor=true;img.src=innerWidth*Math.min(devicePixelRatio,2)>1300?'shahar/shahar.webp':'shahar/shahar-m.webp';mask=new Image();mask.src='shahar/yol.webp';spr=new Image();spr.src='shahar/mashina.webp';size();lim()};
 // mashinalar
 const yol=JOY.yol.map(y=>{const p=y.q.map(([a,b])=>[a*IW,b*IH]),L=[0];for(let i=1;i<p.length;i++)L.push(L[i-1]+1);return{d:y.d,p}});
 const seg=(p,i)=>Math.hypot(p[i+1][0]-p[i][0],p[i+1][1]-p[i][1]);
 const ref={};for(const[d,k,n]of[['E',2,15],['W',3,14],['N',4,9],['S',5,20]])ref[d]=seg(yol[k].p,n);
 let ur=5;const rn=()=>(ur=(ur*16807)%2147483647)/2147483647;
 const car=yol.flatMap((y,k)=>{const o=[];let u=rn()*4;while(u<30){const t=rn()<.45;o.push({k,u,t:t?Math.floor(rn()*3):3+Math.floor(rn()*2),v:0});u+=2.4+rn()*5}return o});
 const DI={E:0,N:1,S:2,W:3};
 function mashinalar(dt,s,ox,oy){
  c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,cv.width,cv.height);if(!mask?.naturalWidth||!spr?.naturalWidth)return;
  c.setTransform(s*dpr,0,0,s*dpr,ox*dpr,oy*dpr);
  const L=[];for(const a of car){if(!tinch)a.u=(a.u+dt*.62)%30;const y=yol[a.k],i=Math.min(29,Math.floor(a.u)),f=a.u-i,p=y.p,x=p[i][0]+(p[i+1][0]-p[i][0])*f,q=p[i][1]+(p[i+1][1]-p[i][1])*f;L.push([q,x,a,y.d,seg(p,i)/ref[y.d]])}
  L.sort((a,b)=>a[0]-b[0]);for(const[q,x,a,d,m]of L){const X=x*s+ox,Y=q*s+oy;if(X<-200||Y<-200||X>W+200||Y>H+200)continue;const t=a.t<3,w=(t?268.8:109.2)*m;t?c.drawImage(spr,DI[d]*268,a.t*268,268,268,x-w/2,q-w/2,w,w):c.drawImage(spr,1072+(a.t-3)*110,DI[d]*110,109,109,x-w/2,q-w/2,w,w)}
  c.globalCompositeOperation='destination-in';c.drawImage(mask,0,0,IW,IH);c.globalCompositeOperation='source-over'}
 // belgilar
 const bino=p=>JOY.pin[p];
 function qur(){
  const bugun=bugunT(),bor_=elon.filter(j=>j.d&&kun(j)<=bugun).sort((a,b)=>kun(b)-kun(a)),bg=bor_.filter(j=>kun(j)==bugun);
  const royxat=bg.length?bg:bor_.slice(0,10),nom=bg.length?'Bugungi vakansiyalar':'Eng yangi vakansiyalar';
  const chip=rej=='bugun'?royxat:elon,gr=new Map();
  if(rej=='bugun')for(const j of chip){gr.has(j.p)||gr.set(j.p,[]);gr.get(j.p).push(j)}else for(const l of lav)gr.set(l[1],elon.filter(j=>j.p==l[1]));
  const z=Object.keys(JOY.zaxira).filter(k=>k!='1,-3');let zi=z.indexOf('1,1');
  PN=[...gr].filter(([,v])=>v.length).map(([p,v])=>{let q=bino(p);if(!q){q=JOY.zaxira[z[zi++%z.length]]}return{p,v,q}});
  pins.innerHTML=PN.map((o,i)=>`<button class="pin" data-i="${i}" aria-label="${esc(o.p)}: ${o.v.length} ta vakansiya"><i></i><span>${esc(o.p)}<b>${o.v.length}</b></span></button>`).join('');
  PN.forEach((o,i)=>o.el=pins.children[i]);
  $('.rb').innerHTML=`${bg.length?'Bugungi':'Eng yangi'}<b>${royxat.length||''}</b>`;$('.rh').innerHTML=`Umumiy<b>${elon.length||''}</b>`;$('.rb').hidden=!royxat.length;
  const qs=document.getElementById('bugun');qs.hidden=!royxat.length;
  if(royxat.length){qs.querySelector('h2').innerHTML=bg.length?'Bugungi <em>vakansiyalar</em>':'Eng yangi <em>vakansiyalar</em>';qs.querySelector('.sn').textContent=bg.length?`${sana(bugun)} sanasi bilan chiqqan ${bg.length} ta e’lon.`:`Oxirgi chiqqan ${royxat.length} ta e’lon, sanasi yonida yozilgan.`;
   qs.querySelector('ul').innerHTML=royxat.map((j,i)=>`<li><button data-i="${i}"><b>${esc(j.p)}</b><span>${esc(joyi(j))}</span><span>${esc(vaqt(j))}</span><span>${esc(til(j.en))}</span><span class="py">${esc(j.pay||(bg.length?'Maosh suhbatda':sana(kun(j))))}</span></button></li>`).join('');
   qs.querySelector('ul').onclick=e=>{const b=e.target.closest('button');if(!b)return;const j=royxat[b.dataset.i];rejim('bugun');sek.scrollIntoView({behavior:tinch?'auto':'smooth',block:'end'});const o=PN.find(o=>o.p==j.p);och(o,o.v.indexOf(j))}}}
 function rejim(r){if(r!=rej){rej=r;yop()}$('.rb').setAttribute('aria-pressed',r=='bugun');$('.rh').setAttribute('aria-pressed',r!='bugun');qur()}
 // karta
 function och(o,n=0){ochiq=o;PN.forEach(q=>q.el.classList.toggle('on',q==o));chal('belgi');
  const tor=W<800;st.tz=clamp(tor?1.55:Math.max(1.5,.62/B),1,zmax());const s=B*st.tz;st.tx=o.q[0]+(tor?0:Math.min(330,W*.22)/s/IW);st.ty=o.q[1]+(tor?H*.31/s/IH:.05);lim();chiz(o,n)}
 function chiz(o,n){const v=o.v,j=v[n],um=rej!='bugun',l=lav.find(l=>l[1]==o.p);
  const bg=`background-image:url(${img.currentSrc||img.src});background-position:${clamp((o.q[0]*3.6-.5)/2.6)*100}% ${clamp((o.q[1]*3.6*1.72-.42)/(3.6*1.72-1))*100}%`;
  const dl=r=>'<dl>'+r.filter(x=>x[1]).map(([a,b])=>`<dt>${a}</dt><dd>${esc(b)}</dd>`).join('')+'</dl>';
  karta.innerHTML=`<div class="kr" style="${bg}"></div><button class="yp" aria-label="Yopish"></button><div class="ki">`+(um?`<p class="ks">${esc(l?.[0]||'')}</p><h3>${esc(o.p)}</h3><p class="kt">${esc(l?.[2]||'')} Umumiy ro‘yxatda ${v.length} ta e’lon bor.</p><div class="kb"><button class="qo barcha">E’lonlarni ko‘rish</button><a class="oc" href="${BOT}">Menga mosmi?</a></div>`
   :`<p class="ks">${kun(j)==bugunT()?'Bugun, ':''}${sana(kun(j))}</p><h3>${esc(o.p)}</h3><p class="kt">${esc(joyi(j))}${j.mt?', '+esc(j.mt):''}</p>${dl([['Maosh',j.pay||'Suhbatda aniqlanadi'],['Ish vaqti',vaqt(j)],['Ingliz tili',til(j.en)],['Rus tili',j.ru?til(j.ru):'Shart emas'],['Talablar',j.rq.slice(0,3).join(', ')]])}<div class="kb">${v.length>1?`<span class="vr"><button data-n="-1" aria-label="Oldingi e’lon">‹</button>${n+1} / ${v.length}<button data-n="1" aria-label="Keyingi e’lon">›</button></span>`:''}<a class="oc" href="${BOT}">Shunga tayyorlanaman</a></div>`)+`<p class="kz">Bozordagi ochiq e’lon. Kompaniya bizning hamkorimiz degani emas, intervyu boshqa joyda bo‘lishi mumkin.</p></div>`;
  karta.classList.add('on');oyna.classList.add('ochiq');karta.inert=false;
  karta.onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.className=='yp')yop(1);else if(b.dataset.n){chiz(o,(n+ +b.dataset.n+v.length)%v.length);karta.querySelector(`[data-n="${b.dataset.n}"]`).focus()}else if(b.classList.contains('barcha'))xarita(o.p)}}
 function yop(f){if(!ochiq)return;const o=ochiq;ochiq=null;karta.classList.remove('on');oyna.classList.remove('ochiq');karta.inert=true;PN.forEach(q=>q.el?.classList.remove('on'));if(f===1)o.el?.focus({preventScroll:true})}
 karta.inert=true;
 pins.onclick=e=>{const b=e.target.closest('.pin');if(b)och(PN[b.dataset.i])};
 $('.rb').onclick=()=>rejim('bugun');$('.rh').onclick=()=>rejim('umumiy');
 $('.bq').onclick=e=>{const b=e.target.closest('button');if(!b)return;const k=b.dataset.k,q=.22/st.tz;if(k=='+')st.tz*=1.4;else if(k=='-')st.tz/=1.4;else st.tx+=k=='o'?q:-q;lim()};
 addEventListener('keydown',e=>{if(e.key=='Escape')yop(1)});
 // surish va kattalashtirish: telefonda yonga surish shaharni, tepaga surish sahifani yuritadi, ikki barmoq hammasini
 const pt=new Map();let yurdi=0,oraliq=0;
 oyna.addEventListener('pointerdown',e=>{if(e.button||e.target.closest('.karta,.bq,.rj'))return;pt.set(e.pointerId,[e.clientX,e.clientY]);if(pt.size==1)yurdi=0;oraliq=0});
 addEventListener('pointermove',e=>{const o=pt.get(e.pointerId);if(!o)return;const dx=e.clientX-o[0],dy=e.clientY-o[1],s=B*st.z;yurdi+=Math.abs(dx)+Math.abs(dy);
  if(yurdi>6){st.tx-=dx/s/IW/pt.size;if(e.pointerType!='touch'||pt.size>1)st.ty-=dy/s/IH/pt.size;oyna.classList.add('surilyapti')}
  pt.set(e.pointerId,[e.clientX,e.clientY]);if(pt.size==2){const[a,b]=[...pt.values()],g=Math.hypot(a[0]-b[0],a[1]-b[1]);if(oraliq)st.tz*=g/oraliq;oraliq=g}lim()},{passive:true});
 for(const t of['pointerup','pointercancel'])addEventListener(t,e=>{if(!pt.delete(e.pointerId))return;oraliq=0;oyna.classList.remove('surilyapti');setTimeout(()=>yurdi=0)});
 oyna.addEventListener('click',e=>{if(yurdi>6){e.stopPropagation();e.preventDefault()}else if(!e.target.closest('.karta,.pin,.bq,.rj,a'))yop()},true);
 oyna.addEventListener('wheel',e=>{if(!e.ctrlKey&&!e.metaKey)return;e.preventDefault();st.tz*=Math.exp(-e.deltaY*.006);lim()},{passive:false});
 oyna.addEventListener('dragstart',e=>e.preventDefault());
 new ResizeObserver(()=>{size();lim()}).observe(oyna);
 let kor=0;
 return{yukla,elonlar(a){if(elon.length)return;elon=a;rejim(rej)},
  kadr(dt){if(!bor)return 0;const r=sek.getBoundingClientRect(),vh=innerHeight;if(r.top>vh*1.2||r.bottom<0)return 0;
   const q=clamp((vh*.75-r.top)/(vh*.8));kor=q;sek.style.setProperty('--b',tinch?1:q.toFixed(3));
   const e=tinch?1:1-Math.exp(-dt*6);st.x+=(st.tx-st.x)*e;st.y+=(st.ty-st.y)*e;st.z+=(st.tz-st.z)*e;
   const s=B*st.z*(1+(1-(tinch?1:q))*.25),ox=W/2-st.x*IW*s,oy=H/2-st.y*IH*s;
   img.style.transform=`translate(${ox}px,${oy}px) scale(${s})`;mashinalar(dt,s,ox,oy);
   for(const o of PN)o.el.style.transform=`translate(${ox+o.q[0]*IW*s}px,${oy+o.q[1]*IH*s}px)`;
   halqa.style.transform=`translate(${ox+JOY.asos[0]*IW*s}px,${oy+JOY.asos[1]*IH*s}px) scale(${s})`;
   return clamp(Math.min((vh-r.top)/vh,r.bottom/vh))}}
}
