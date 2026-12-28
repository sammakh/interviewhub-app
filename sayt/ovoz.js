// Saytning barcha ovozlari shu yerda, brauzerning o‘zida yasaladi (audio fayl yo‘q).
// x: AudioContext yoki sinov uchun OfflineAudioContext.
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),ss=(a,b,x)=>{x=clamp((x-a)/(b-a));return x*x*(3-2*x)};
export function ovozlar(x){
 const R=x.sampleRate,now=()=>x.currentTime;
 const chiq=x.createGain();chiq.gain.value=0;
 const lim=x.createDynamicsCompressor();lim.threshold.value=-14;lim.knee.value=10;lim.ratio.value=8;lim.attack.value=.004;lim.release.value=.22;
 chiq.connect(lim).connect(x.destination);
 const G=(v=1,to=chiq)=>{const g=x.createGain();g.gain.value=v;g.connect(to);return g};
 // katta zal aks-sadosi
 const zal=x.createConvolver(),n=Math.floor(R*3.4),ir=x.createBuffer(2,n,R);
 for(let c=0;c<2;c++){const d=ir.getChannelData(c);let l=0;for(let i=0;i<n;i++){const t=i/n;l+=(Math.random()*2-1-l)*(.75-.6*t);d[i]=l*Math.pow(1-t,3.2)}}
 zal.buffer=ir;zal.connect(G(.55));const aks=G(1,zal);
 // shovqin manbalari
 const shov=(sec,k)=>{const b=x.createBuffer(1,R*sec,R),d=b.getChannelData(0);let l=0;for(let i=0;i<d.length;i++){const w=Math.random()*2-1;if(k){l=(l+.02*w)/1.02;d[i]=l*3.4}else d[i]=w}
  const f=Math.floor(R*.05);for(let i=0;i<f;i++){const q=i/f;d[i]=d[i]*q+d[d.length-f+i]*(1-q)}return b};
 const oq=shov(3,0),jig=shov(5,1);
 const F=(type,f,q=.7,to)=>{const o=x.createBiquadFilter();o.type=type;o.frequency.value=f;o.Q.value=q;if(to)o.connect(to);return o};
 const P=(pan,to=chiq)=>{if(!x.createStereoPanner)return to;const p=x.createStereoPanner();p.pan.value=clamp(pan,-1,1);p.connect(to);return p};
 const loop=(b,to,rate=1)=>{const s=x.createBufferSource();s.buffer=b;s.loop=true;s.loopEnd=b.duration-.05;s.playbackRate.value=rate;s.connect(to);s.start(0,Math.random()*2);return s};
 const osc=(type,f,to,det=0)=>{const o=x.createOscillator();o.type=type;o.frequency.value=f;o.detune.value=det;o.connect(to);o.start();return o};
 // bir martalik ovozlar
 const env=(g,t,a,v,d)=>{g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+a);g.gain.exponentialRampToValueAtTime(.0001,t+a+d)};
 const ton=(f,{t=0,a=.005,v=.2,d=.4,type='sine',pan=0,f2,rev=.3,lp}={})=>{t+=now();const g=x.createGain();env(g,t,a,v,d);const o=x.createOscillator();o.type=type;o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+a+d);
  if(lp){const q=F('lowpass',lp);o.connect(q);q.connect(g)}else o.connect(g);const p=P(pan);g.connect(p);if(rev){const r=G(rev,aks);g.connect(r)}o.start(t);o.stop(t+a+d+.05)};
 const shuv=({t=0,a=.2,d=.5,v=.4,f=600,f2=2400,q=.9,pan=0,pan2,type='bandpass',rev=.25,b=oq}={})=>{t+=now();const g=x.createGain();env(g,t,a,v,d);const s=x.createBufferSource();s.buffer=b;s.loop=true;const k=F(type,f,q,g);k.frequency.setValueAtTime(f,t);k.frequency.exponentialRampToValueAtTime(f2,t+a+d);s.connect(k);
  const p=P(pan);if(pan2!=null&&p.pan){p.pan.setValueAtTime(pan,t);p.pan.linearRampToValueAtTime(pan2,t+a+d)}g.connect(p);if(rev)g.connect(G(rev,aks));s.start(t,Math.random()*2);s.stop(t+a+d+.05)};
 const zarb=(v=.9,f=95)=>{ton(f,{v,a:.003,d:1.5,f2:26,rev:.35});shuv({a:.002,d:.18,v:v*.35,f:900,f2:120,type:'lowpass',rev:.5})};

 /* doimiy qatlamlar */
 // motor: past ohang va silindr zarblari
 const mot=G(0),mf=F('lowpass',240,.8,mot),mam=G(.55,mf);const m1=osc('sawtooth',41,mam),m2=osc('sawtooth',61.6,mam,7),m3=osc('square',20.5,G(.35,mam));
 const urg=x.createGain();urg.gain.value=.35;urg.connect(mam.gain);const m4=osc('sine',10.2,urg);loop(jig,G(.5,mf),.8);
 // shina va shamol
 const yo=G(0),yf=F('bandpass',420,.5,yo);loop(jig,G(1.6,yf),1.5);loop(oq,G(.05,yf));
 // tungi ofis shovqini
 const of=G(0);loop(jig,F('bandpass',300,.6,G(.9,of)),1);osc('sine',100,G(.02,of));
 // olov
 const ol=G(0);loop(oq,F('bandpass',1100,.5,G(.16,ol)));loop(jig,F('lowpass',300,.7,G(1.3,ol)),1.2);
 // taranglik: bosib turganda ko‘tariladi
 const ta=G(0),tf=F('lowpass',300,3,ta);ta.connect(G(.5,aks));const t1=osc('sawtooth',55,tf),t2=osc('sawtooth',55,tf,12),t3=osc('sawtooth',82.4,G(.6,tf),-8);
 // shahar
 const sh=G(0);loop(jig,F('lowpass',520,.6,G(1.1,sh)),.9);loop(oq,F('bandpass',2600,.4,G(.012,sh)));
 // musiqa: sahnaga qarab akkord almashadi
 const mu=G(0),muf=F('lowpass',900,.6,mu);mu.connect(G(.7,aks));const ov=[0,1,2,3].map(i=>{const g=G(.16-.02*i,muf);return[osc(i?'triangle':'sawtooth',110,g,-6),osc('triangle',110,g,7)]});
 const AK={tong:[73.4,146.8,220,370],oqshom:[61.7,123.5,185,293.7],xavf:[55,110,130.8,164.8],bosh:[55,82.4,164.8,247],yol:[65.4,130.8,196,329.6],shahar:[73.4,146.8,293.7,440]};let akk='';
 const akkord=a=>{if(a==akk)return;akk=a;AK[a].forEach((f,i)=>ov[i].forEach(o=>o.frequency.setTargetAtTime(f,now(),.7)))};
 const put=(pr,v,t=.12)=>pr.setTargetAtTime(v,now(),t);

 const E={
  jir(){for(const t of[0,.42])for(const[f,v]of[[440,.3],[480,.3],[960,.07]])ton(f,{t,a:.02,v,d:.34,type:'sine',rev:.35});shuv({a:.02,d:.75,v:.16,f:130,f2:110,q:4,rev:0,b:jig})},
  siljit(){ton(1500,{v:.03,d:.03,rev:0})},
  kotar(){ton(700,{v:.16,d:.05,rev:.1});ton(1050,{t:.07,v:.14,d:.12,rev:.3});
   shuv({t:.05,a:1.1,d:1.4,v:.42,f:180,f2:2600,q:.7,pan:-.5,pan2:.5,rev:.5}); 
   // starter va motor
   for(let i=0;i<5;i++)ton(58+i*3,{t:.35+i*.13,v:.22,d:.1,type:'sawtooth',lp:420,rev:.05});zarb(.55,70)},
  signal(){for(const[f,v]of[[233,.09],[277.2,.085],[349.2,.075],[415.3,.05]])for(const[t,d]of[[0,.2],[.42,.95]]){ton(f,{t,a:.05,v,d,type:'sawtooth',lp:1500,pan:.25,rev:.75});ton(f*1.006,{t,a:.05,v:v*.7,d,type:'sawtooth',lp:1200,pan:.35,rev:.6})}},
  tormoz(){shuv({a:.01,d:.55,v:.2,f:5200,f2:2600,q:.6,pan:.3,rev:.3});shuv({t:.62,a:.01,d:.18,v:.12,f:4200,f2:3000,q:.6,pan:.3})},
  mashina(pan=-.5){shuv({a:.32,d:.75,v:.5,f:1300,f2:260,q:.7,pan:pan*.3,pan2:pan*1.6,rev:.2});shuv({a:.3,d:.7,v:.7,f:260,f2:110,type:'lowpass',pan,rev:.1,b:jig})},
  klaviatura(){let t=0;for(let i=0;i<13;i++){t+=.055+Math.random()*.11;const p=.1+Math.random()*.4;shuv({t,a:.001,d:.028,v:.55,f:2600+Math.random()*1800,f2:1500,q:1.2,pan:p,rev:.12});ton(190+Math.random()*60,{t,v:.12,d:.03,pan:p,rev:0})}},
  sokin(){shuv({a:1,d:.35,v:.35,f:3000,f2:120,type:'lowpass',rev:.6});zarb(.5,60)},
  qogoz(){for(let i=0;i<6;i++)shuv({t:i*.09+Math.random()*.05,a:.02,d:.07+Math.random()*.1,v:.3+Math.random()*.25,f:2400+Math.random()*3000,f2:1600+Math.random()*2500,q:.8,pan:.3,rev:.25});ton(1318,{t:.25,v:.035,d:1.4,rev:1})},
  chirs(h){shuv({a:.001,d:.012+Math.random()*.04,v:.1+Math.random()*.3*(.4+h),f:1500+Math.random()*4500,f2:900,q:2.5,pan:Math.random()*.9-.1,rev:.15})},
  yurak(h){ton(62,{v:.55*h+.15,d:.16,f2:38,rev:.1});ton(54,{t:.17,v:.4*h+.1,d:.2,f2:34,rev:.1})},
  portla(){zarb(1,130);ton(38,{v:.6,a:.01,d:2.8,f2:24,rev:.2});shuv({a:.004,d:1.7,v:.75,f:5000,f2:140,type:'lowpass',rev:.8});
   for(let i=0;i<26;i++)ton(1700+Math.random()*4200,{t:.08+Math.random()*1.5,v:.018+Math.random()*.022,d:.25+Math.random()*.6,pan:Math.random()*2-1,rev:.9})},
  shart(){for(const[f,v]of[[73.4,.26],[146.8,.18],[220,.14],[293.7,.12],[440,.07],[587.3,.05]])ton(f,{a:.02,v,d:3,type:f<200?'sawtooth':'triangle',lp:1400,rev:.9});zarb(.7,80)},
  nuqtalar(){const s=[293.7,349.2,440,523.3,587.3,698.5,880,1046.5];for(let i=0;i<34;i++)ton(s[Math.floor(Math.random()*s.length)]*(Math.random()>.6?2:1),{t:i*.045+Math.random()*.04,v:.045,d:.22,pan:Math.random()*1.6-.6,rev:.7})},
  besh(i){const f=[392,466.2,349.2,311.1,233.1][i];ton(f,{v:.17,d:1.1,type:'triangle',pan:-.2+i*.22,rev:.7});ton(f/4,{v:.24,d:.5,rev:.2})},
  belgi(){zarb(.55,85);for(const f of[187,311,523,842])ton(f,{v:.05,d:.7,type:'triangle',rev:.6})},
  ot(){shuv({a:.38,d:.6,v:.6,f:220,f2:1500,q:.6,pan:0,rev:.35});ton(70,{a:.3,v:.35,d:.6,f2:42,rev:.1})},
  yoqil(){[146.8,220,293.7,370,440,587.3,740].forEach((f,i)=>ton(f,{t:i*.13,a:.03,v:.075,d:2.4,type:'triangle',pan:i*.22-.65,rev:.9}));shuv({a:1.2,d:1.4,v:.3,f:200,f2:1800,q:.6,rev:.6})},
  qush(){const f=2600+Math.random()*1500,p=Math.random()*1.6-.8;for(let i=0;i<2+Math.random()*3;i++)ton(f*(1+Math.random()*.2),{t:i*.11,a:.01,v:.018,d:.07,f2:f*1.35,pan:p,rev:.5})},
  matn(){shuv({a:.18,d:.5,v:.17,f:900,f2:3600,q:.8,pan:-.45,pan2:.1,rev:.5})},
  ustida(){ton(1250,{v:.022,d:.045,rev:.1})},
  bos(){ton(520,{v:.12,d:.06,rev:.12});ton(780,{t:.045,v:.08,d:.09,rev:.2})},
  och(){shuv({a:.05,d:.18,v:.09,f:700,f2:2400,rev:.2});ton(587,{v:.06,d:.2,rev:.4})}
 };
 // p chegaradan oldinga o‘tganda bir marta chalinadigan voqealar
 const VOQ=[[.42,'tormoz'],[.95,'matn'],[1.08,'klaviatura'],[1.92,'sokin'],[2.6,'matn'],[2.62,'qogoz'],[4.12,'matn'],[4.2,'nuqtalar'],[5.12,'matn'],
  ...[0,1,2,3,4].map(i=>[5.17+i*.055,'besh',i]),[6.12,'signal'],...[0,1,2].flatMap(i=>[[6.35+i*.85+.3,'belgi'],[6.35+i*.85+.72,'ot']]),[9,'matn'],[9.05,'tormoz']];
 let op=0,ob=0,och=0,oy=0,oq_=0,sig=false;
 return{E,chiq,lim,
  yoq(){x.resume&&x.resume();chiq.gain.cancelScheduledValues(now());put(chiq.gain,.9,.25)},
  och(){chiq.gain.cancelScheduledValues(now());put(chiq.gain,0,.06)},
  // s: {p,k,h,b, javob, yorildi, v: aylantirish tezligi, r: sahna ko‘rinishi 0–1}
  kadr(s){
   const{p,k,h,b,r}=s,t=now(),yol=s.javob?Math.max(1-ss(1.9,2.4,p),ss(6.05,6.4,p)*(1-ss(9.75,10,p))):0,v=clamp(Math.abs(s.v)*.6);
   if(s.javob&&!sig&&k>.72){sig=true;if(p<1)E.signal()}
   const tez=ss(.1,1,k),dw=p>6.3&&p<9?.55:1;
   put(mot.gain,yol*ss(.12,.45,k)*(p>.9&&p<2.4?.1:.17)*r);put(mf.frequency,230+190*tez+320*v,.2);
   for(const[o,f]of[[m1,41],[m2,61.6],[m3,20.5],[m4,10.2]])put(o.frequency,f*(.78+.3*tez*dw+.35*v),.25);
   put(yo.gain,yol*tez*(.13+.26*v)*r*dw);put(yf.frequency,360+500*v,.2);
   put(of.gain,ss(.95,1.3,p)*(1-ss(1.8,2.1,p))*.2*r);
   const y=s.yorildi?(b<1?(1-b)*.8:0):h;
   put(ol.gain,(p>2.6&&p<4.3?y:0)*.7,.06);put(ta.gain,s.yorildi?0:h*h*.3,.05);put(tf.frequency,250+h*h*3200,.05);for(const[o,f]of[[t1,55],[t2,55],[t3,82.4]])put(o.frequency,f*(1+h*1.1),.05);
   put(sh.gain,(s.sh||0)*.2);if(s.sh>.3&&t>oq_){E.qush();oq_=t+1.2+Math.random()*4};
   akkord(p<.95?'tong':p<1.9?'oqshom':!s.yorildi?'xavf':p<6.1?'bosh':!(s.sh>.3)?'yol':'shahar');
   put(mu.gain,(s.javob?.2+.1*(s.sh||0):.1)*Math.max(r,s.sh||0)*(1-h*.5),.5);put(muf.frequency,s.javob?700+500*(s.sh||0)+500*v:380,.4);
   if(h>.02&&!s.yorildi){if(t>och){E.chirs(h);och=t+.02+Math.random()*(.17-.12*h)}if(t>oy){E.yurak(h);oy=t+.95-.5*h}}
   else if(s.yorildi&&b<.8&&t>och){E.chirs(.6);och=t+.03+Math.random()*.09}
   if(s.yorildi&&b>=.3&&ob<.3&&b<1&&ob>0)E.shart();ob=b;
   if(Math.abs(p-op)<1.2&&r>.2)for(const[q,e,a]of VOQ)if(op<q&&p>=q)E[e](a);
   op=p}}
}
