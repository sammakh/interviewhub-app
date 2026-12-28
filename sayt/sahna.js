// Saytning 3D sahnasi: AQSh yo‘li, sertifikat, 375 ta e’lon va tungi Toshkent.
// Vaqt o‘lchovi p: sahifa necha ekran aylantirilgani (index.html dagi data-a/data-b bilan bir xil).
import * as T from './three.js';

const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),mix=(a,b,t)=>a+(b-a)*t;
const ss=(a,b,x)=>{x=clamp((x-a)/(b-a));return x*x*(3-2*x)};
let seed=7;const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647};

const NOISE=`
float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*vn(p);p=p*2.03+17.;a*=.5;}return s;}
`;
const OUT=`
#include <tonemapping_fragment>
#include <colorspace_fragment>
`;
const col=h=>new T.Color(h);

// osmon holatlari: [p, tepa, o‘rta, ufq, quyosh rangi, quyosh yo‘nalishi, quyosh kuchi, bulut]
const SKY=[
 [0,  '#1d2b45','#6f6470','#e98a4e','#ffd29a',[-.12,.085,1],1,.8],
 [.9, '#18233d','#5b5468','#d9774a','#ffb877',[.35,.07,1],.8,.8],
 [1.7,'#0a1124','#25294a','#8a4a58','#ff7a5a',[-.5,.02,-1],.35,.9],
 [2.4,'#030307','#0a0509','#1a0508','#ff2a2a',[0,.0,-1],0,.2],
 [2.9,'#050206','#22060a','#5e0d12','#ff2a2a',[0,.0,-1],0,.2],
 [3.9,'#050206','#22060a','#5e0d12','#ff2a2a',[0,.0,-1],0,.2],
 [4.6,'#030307','#07060b','#120d16','#ff2a2a',[0,.0,-1],0,.2],
 [6,  '#030307','#07060b','#0b0a12','#ff2a2a',[0,.0,-1],0,.2],
 [6.35,'#0d1530','#4a3550','#d85a3c','#ff9a62',[-.28,.045,-1],.8,1],
 [9,  '#070b1b','#2a2442','#9a3a3e','#ff6a48',[-.3,.0,-1],.35,1],
 [9.9,'#05070f','#0c0d1c','#2a1a26','#ff6a48',[-.3,-.1,-1],0,.4],
 [13, '#05070f','#100f20','#4a2430','#ff6a48',[-.3,-.1,-1],0,.4]
].map(k=>({p:k[0],c:k.slice(1,5).map(col),d:new T.Vector3(...k[5]).normalize(),s:k[6],q:k[7]}));

// kamera: [p, joy, qarash nuqtasi, telefon uchun joy, telefon uchun qarash]
const CAM=[
 [0,  [-5.6,1.15,-17.5],[3.4,2.7,-3],[-5.5,1.3,-24],[-.2,4.3,-3]],
 [.9, [-12.5,2.1,-3],[-1,2.5,4],[-19,2.2,-13],[0,3.8,2]],
 [1.7,[-7.5,3.9,28],[-2.5,3.6,0],[-6,4.6,36],[-.6,5.2,0]],
 [2.35,[-7,5,30],[-2.5,16,0],[-6,5,38],[-.6,20,0]],
 [6.1,[-3.6,3,26],[-3.2,5,0],[-2.6,3.1,29],[-2.4,5.2,0]],
 [8.8,[-3.6,3,26],[-3.2,5,0],[-2.6,3.1,29],[-2.4,5.2,0]],
 [9.15,[-7.6,1.1,-15],[1.6,2.4,-4],[-4.6,1.2,-23],[0,3.5,-4]],
 [9.8,[-4.2,1.2,-19],[1.2,2.7,-4],[-2.2,1.3,-27],[0,3.7,-4]]
];
const key=(arr,p)=>{let i=0;while(i<arr.length-2&&p>arr[i+1][0])i++;return[arr[i],arr[i+1],ss(arr[i][0],arr[i+1][0],p)]};

function canvasTex(w,h,draw){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t}

// siqilgan nusxa birinchi; eski brauzer siqilganini ocholmasa, oddiysi
async function yuk(f){const u=x=>fetch(new URL(x,import.meta.url)).then(r=>{if(!r.ok)throw Error(x);return r});
 if(self.DecompressionStream)try{const b=await(await u(f+'.gz')).arrayBuffer(),h=new Uint8Array(b,0,2);return h[0]==31&&h[1]==139?await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer():b}catch(e){}
 return(await u(f)).arrayBuffer()}

export async function sahna(canvas,{tinch=false,mashina}={}){
 const model=yuk('truck.bin');model.catch(()=>{});
 const R=new T.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'});
 R.outputColorSpace=T.SRGBColorSpace;R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=1.05;
 try{await Promise.race([Promise.all(['500 40px "Bodoni Moda"','italic 500 40px "Bodoni Moda"','40px "Pinyon Script"','700 40px Manrope','600 40px Poppins'].map(f=>document.fonts.load(f,'Oʻz'))),new Promise(r=>setTimeout(r,2500))])}catch(e){}
 const S=new T.Scene(),C=new T.PerspectiveCamera(38,1,.1,900);
 const tor=()=>innerWidth/innerHeight<.8;

 /* ---------- osmon ---------- */
 const U={top:{value:col('#000')},mid:{value:col('#000')},hor:{value:col('#000')},sunC:{value:col('#fff')},sunD:{value:new T.Vector3(0,0,1)},sunS:{value:1},cl:{value:1},t:{value:0},dark:{value:1},dist:{value:0},wet:{value:1},hl:{value:1}};
 const SKYF=`
 uniform vec3 top,mid,hor,sunC,sunD;uniform float sunS,cl,t,dark,hl;
 ${NOISE}
 vec3 osmon(vec3 d,float hills){
  float y=abs(d.y);
  vec3 c=mix(hor,mid,smoothstep(0.,.16,y));c=mix(c,top,smoothstep(.1,.62,y));
  float s=max(dot(normalize(vec3(d.x,y,d.z)),sunD),0.);
  c+=sunC*sunS*(pow(s,900.)*9.+pow(s,60.)*.75+pow(s,7.)*.2);
  vec2 q=d.xz/(y+.13);
  float f=fbm(q*vec2(.55,1.3)+vec2(t*.008,0.));float b=smoothstep(.42,.78,f)*smoothstep(.015,.14,y)*cl;
  vec3 lit=mix(mid*.55,hor*1.15+sunC*sunS*pow(s,3.)*.9,smoothstep(.9,.45,f));
  c=mix(c,lit,b*.72);
  float a0=atan(d.x,d.z);float st=smoothstep(.3,.7,cl)*step(.9992,h21(floor(vec2(a0,y)*620.)))*smoothstep(.18,.5,y)*(1.-sunS)*(1.-b);c+=st*.5;
  float a=atan(d.x,d.z);float hh=.012+.03*fbm(vec2(a*3.,2.))+.012*fbm(vec2(a*14.,8.));
  c=mix(c,mix(hor*.16,mid*.14,.5),hills*hl*smoothstep(hh+.0025,hh-.0005,y));
  return c;}
 `;
 const sky=new T.Mesh(new T.SphereGeometry(600,48,32),new T.ShaderMaterial({uniforms:U,side:T.BackSide,depthWrite:false,
  vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`varying vec3 d;${SKYF}void main(){gl_FragColor=vec4(osmon(normalize(d),1.)*dark,1.);${OUT}}`}));
 sky.frustumCulled=false;sky.renderOrder=-10;S.add(sky);
 const setSky=p=>{let i=0;while(i<SKY.length-2&&p>SKY[i+1].p)i++;const a=SKY[i],b=SKY[i+1],k=ss(a.p,b.p,p);
  [U.top,U.mid,U.hor,U.sunC].forEach((u,j)=>u.value.copy(a.c[j]).lerp(b.c[j],k));U.sunD.value.copy(a.d).lerp(b.d,k).normalize();U.sunS.value=mix(a.s,b.s,k);U.cl.value=mix(a.q,b.q,k)};
 setSky(.4);
 {const pm=new T.PMREMGenerator(R),e=new T.Scene();e.add(sky);const lm=new T.MeshBasicMaterial({color:'#ffe2c4'});for(const[w,h,d,x,y,z]of[[200,8,8,0,190,60],[8,14,260,-170,95,-40],[8,10,260,170,120,-20],[150,10,8,0,70,-200]]){const l=new T.Mesh(new T.BoxGeometry(w,h,d),lm);l.position.set(x,y,z);e.add(l)}S.environment=pm.fromScene(e,.01,.1,900).texture;S.add(sky);pm.dispose()}

 /* ---------- yo‘l ---------- */
 const yol=new T.Group();S.add(yol);
 const sun=new T.DirectionalLight('#ffb27a',3),hemi=new T.HemisphereLight('#8ea2d8','#1a120e',.5),yonchiroq=new T.DirectionalLight('#ffd9c4',1);yonchiroq.position.set(-26,18,-24);yol.add(yonchiroq,yonchiroq.target,sun,sun.target,hemi);
 const ground=new T.Mesh(new T.PlaneGeometry(700,900).rotateX(-Math.PI/2),new T.ShaderMaterial({uniforms:U,transparent:true,depthWrite:false,
  vertexShader:'varying vec3 w;void main(){vec4 q=modelMatrix*vec4(position,1.);w=q.xyz;gl_Position=projectionMatrix*viewMatrix*q;}',
  fragmentShader:`varying vec3 w;uniform float dist,wet;${SKYF}
  void main(){
   vec3 v=w-cameraPosition;float L=length(v);vec3 d=v/L;float z=w.z-dist;
   float road=smoothstep(8.9,8.7,abs(w.x+1.9));
   float g=vn(vec2(w.x*7.,z*7.))*.5+vn(vec2(w.x*23.,z*23.))*.5;
   float pud=smoothstep(.35,.7,fbm(vec2(w.x*.22,z*.05)));
   vec3 as=vec3(.030,.030,.036)*(.65+g*.7)*(1.-.3*smoothstep(.5,0.,abs(abs(fract((w.x+1.9)/3.7)-.5)-.24)));
   float lane=0.;
   float dash=smoothstep(.06,.0,abs(fract(z/12.)-.5)-.14);
   float aa=.012+L*.0012;
   lane+=smoothstep(aa,0.,abs(w.x+1.9)-.07)*dash+smoothstep(aa,0.,abs(w.x-1.85)-.07)*dash*0.+smoothstep(aa,0.,abs(w.x+1.9-7.6)-.08)+smoothstep(aa,0.,abs(w.x+1.9+7.6)-.08);
   lane+=(smoothstep(aa,0.,abs(w.x-1.9)-.07)+smoothstep(aa,0.,abs(w.x+5.7)-.07))*dash;
   float fr=pow(1.-clamp(-d.y,0.,1.),5.);
   vec3 rd=normalize(vec3(d.x+(g-.5)*.03,-d.y+(g-.5)*.05,d.z));
   vec3 refl=osmon(rd,1.);
   vec3 warm=vec3(1.,.82,.6);
   float cone=smoothstep(4.6,0.,abs(w.x)-max(0.,-w.z-7.)*.12)*smoothstep(-7.,-11.,w.z)*exp(-max(0.,-w.z-9.)*.035);
   float tail=exp(-length((w.xz-vec2(0.,17.5))*vec2(.45,.28)));
   vec3 c=as*(hor*1.4+mid+.25)+refl*fr*mix(.35,.85,pud)*wet;
   c+=as*warm*cone*16.+vec3(.9,.05,.03)*tail*(.06+as*6.);
   c=mix(c,vec3(.62,.6,.55)*(.12+hor*.45+warm*cone*.8+.05),clamp(lane,0.,1.)*(.55+g*.3));
   float gr=fbm(vec2(w.x*.5,z*.5));
   vec3 side=(mid*.10+hor*.12)*(.35+gr*.9)+sunC*sunS*.05*gr;
   float alpha=mix(1.,mix(.80,.42,fr)+.12*(1.-pud),road);
   c=mix(side,c,road);
   float fog=1.-exp(-pow(L*.0042,1.35));
   vec3 fc=mix(hor,mid,.25)*.9+sunC*sunS*pow(max(dot(vec3(d.x,0.,d.z),sunD),0.),12.)*.35;
   c=mix(c,fc,fog*.92);alpha=mix(alpha,1.,fog);
   gl_FragColor=vec4(c*dark,mix(1.,alpha,step(.02,dark)));${OUT}}`}));
 ground.renderOrder=1;yol.add(ground);

 /* ---------- truck ---------- */
 // model Blender'da yasalgan (truck.bin): material bo‘yicha guruhlar, uchlarda soya (AO) bilan
 const M={
  boyoq:new T.MeshPhysicalMaterial({color:'#8a0f1c',metalness:.35,roughness:.4,clearcoat:1,clearcoatRoughness:.05,envMapIntensity:1.5}),
  xrom:new T.MeshStandardMaterial({color:'#e4e5e8',metalness:1,roughness:.12,envMapIntensity:1.7}),
  alyu:new T.MeshStandardMaterial({color:'#a9abb0',metalness:1,roughness:.36}),
  oyna:new T.MeshPhysicalMaterial({color:'#06080b',metalness:.1,roughness:.08,clearcoat:1,clearcoatRoughness:.03}),
  qora:new T.MeshStandardMaterial({color:'#0d0d0f',roughness:.55}),
  chuqur:new T.MeshStandardMaterial({color:'#040405',roughness:.95}),
  rezina:new T.MeshStandardMaterial({color:'#121213',roughness:.86}),
  yon:new T.MeshPhysicalMaterial({color:'#7c101b',metalness:.1,roughness:.5,clearcoat:.35,clearcoatRoughness:.25}),
  kul:new T.MeshStandardMaterial({color:'#3a3b3f',metalness:.6,roughness:.5}),
  sariq:new T.MeshBasicMaterial({color:'#ff9a3c'}),qizil:new T.MeshBasicMaterial({color:'#ff1c14'}),oq:new T.MeshBasicMaterial({color:'#fff0d6'})};
 for(const n in M)if(!M[n].isMeshBasicMaterial)M[n].vertexColors=true;
 const truck=new T.Group(),wheels=[],QORA=new T.MeshStandardMaterial({color:'#0b0b0d',metalness:.4,roughness:.55}),SARIQ=new T.MeshBasicMaterial({color:'#ff9a3c'});
 const GIL={g1:[-5.93].flatMap(z=>[[1.03,z],[-1.03,z]]),g2:[-1.78,-.42,12.4,13.75].flatMap(z=>[[1.12,z],[-1.12,z]])};
 {const buf=await model,dv=new DataView(buf),n=dv.getUint32(0,true),bosh0=4+n;
  for(const[g,m,nv,ni,o]of JSON.parse(new TextDecoder().decode(new Uint8Array(buf,4,n)))){
   const P=new Float32Array(nv*3),N=new Float32Array(nv*3),A=new Float32Array(nv*3);
   for(let i=0,q=bosh0+o;i<nv;i++,q+=12){const a=Math.pow(dv.getUint16(q+6,true)/252,1.25);for(let k=0;k<3;k++){P[i*3+k]=dv.getInt16(q+k*2,true)/32767*16;N[i*3+k]=dv.getInt8(q+8+k)/126;A[i*3+k]=a}}
   const G=new T.BufferGeometry();G.setAttribute('position',new T.BufferAttribute(P,3));G.setAttribute('normal',new T.BufferAttribute(N,3));G.setAttribute('color',new T.BufferAttribute(A,3));G.setIndex(new T.BufferAttribute(new Uint16Array(buf.slice(bosh0+o+nv*12,bosh0+o+nv*12+ni*2)),1));
   if(g=='body')truck.add(new T.Mesh(G,M[m]));else{const w=new T.InstancedMesh(G,M[m],GIL[g].length);w.frustumCulled=false;w.userData.j=GIL[g];truck.add(w);wheels.push(w)}}}
 // furgon yon devori
 const lent=canvasTex(2048,372,(c,w,h)=>{const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#8f1521');g.addColorStop(.12,'#a51a27');g.addColorStop(.75,'#8d1420');g.addColorStop(1,'#6a0c15');c.fillStyle=g;c.fillRect(0,0,w,h);
  c.fillStyle='#f6ead9';c.font='600 150px Poppins, sans-serif';c.textBaseline='middle';c.textAlign='center';c.fillText('interview hub',w/2,h*.5);
  for(let x=0;x<w;x+=64){c.fillStyle=x/64%2?'#e9e4dc':'#d11f1f';c.fillRect(x,h-9,64,7)}});
 const qovur=canvasTex(1024,64,(c,w,h)=>{c.fillStyle='#808080';c.fillRect(0,0,w,h);for(let x=0;x<w;x+=32){const g=c.createLinearGradient(x,0,x+8,0);g.addColorStop(0,'#808080');g.addColorStop(.5,'#fff');g.addColorStop(1,'#808080');c.fillStyle=g;c.fillRect(x,0,8,h);c.fillStyle='#d0d0d0';for(let y=5;y<h;y+=9)c.fillRect(x+15,y,2,2)}});
 const yon=new T.MeshPhysicalMaterial({map:lent,bumpMap:qovur,bumpScale:.7,metalness:0,roughness:.72,specularIntensity:.18,envMapIntensity:1.5});
 {const o=new T.Mesh(new T.BoxGeometry(2.6,2.88,15.95),[yon,yon,M.chuqur,M.chuqur,M.chuqur,M.chuqur]);o.position.set(0,2.61,7.6);truck.add(o)}
 M.chuqur.vertexColors=true;
 // g‘ildirak ostidagi va kuzov tagidagi yumshoq soya
 {const t=canvasTex(128,512,(c,w,h)=>{c.filter='blur(12px)';c.fillStyle='rgba(0,0,0,.95)';c.fillRect(26,24,w-52,h-48)});const o=new T.Mesh(new T.PlaneGeometry(4.6,25.4).rotateX(-Math.PI/2),new T.MeshBasicMaterial({map:t,color:'#000',transparent:true,depthWrite:false,opacity:.8}));o.position.set(0,.012,4.05);o.renderOrder=2;yol.add(o)}
 // yorug‘lik
 const nur=canvasTex(128,128,(c)=>{const g=c.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.12,'rgba(255,255,255,.55)');g.addColorStop(.35,'rgba(255,255,255,.13)');g.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=g;c.fillRect(0,0,128,128)});
 const glows=[],glow=(c,s,x,y,z,k,par=truck)=>{const o=new T.Sprite(new T.SpriteMaterial({map:nur,color:c,blending:T.AdditiveBlending,depthWrite:false,transparent:true}));o.scale.setScalar(s);o.position.set(x,y,z);o.userData={k,s};o.renderOrder=3;par.add(o);glows.push(o);return o};
 const faro=[-1,1].map(s=>glow('#ffe3b8',3.6,s*.9,1.36,-7.75,'f'));
 for(const s of[-1,1]){glow('#ff2a1c',1.8,s*1.06,1.02,15.8,'t');glow('#ff2a1c',.6,s*.35,4.05,15.75,'t');for(let i=0;i<7;i++)glow('#ff9a3c',.45,s*1.42,1.17,.11+i*2.5,'t')}
 for(let i=-2;i<=2;i++)glow('#ff9a3c',.5,i*.31,3.45,-3.8,'t');
 const konus=[-1,1].map(s=>{const g=new T.ConeGeometry(2.6,20,40,1,true);g.translate(0,-10,0);g.rotateX(Math.PI/2);const o=new T.Mesh(g,new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide,uniforms:{k:{value:1}},
   vertexShader:'varying float a,e;void main(){a=-position.z/20.;vec4 q=modelViewMatrix*vec4(position,1.);vec3 n=normalize(normalMatrix*normal);e=abs(dot(n,normalize(q.xyz)));gl_Position=projectionMatrix*q;}',
   fragmentShader:'uniform float k;varying float a,e;void main(){gl_FragColor=vec4(vec3(1.,.85,.62)*pow(1.-a,2.6)*pow(e,1.7)*.22*k,1.);}'}));
  o.position.set(s*.87,1.36,-7.1);o.rotation.x=-.035;o.renderOrder=3;truck.add(o);return o});
 yol.add(truck);
 // ho‘l asfaltdagi aks
 const aks=truck.clone();aks.scale.y=-1;yol.add(aks);
 const gl2=[];aks.traverse(o=>{if(o.isSprite){o.material=o.material.clone();o.scale.y*=2.2;gl2.push(o)}if(o.material&&o.material.uniforms)o.visible=false;o.renderOrder=0});
 aks.children.forEach((o,i)=>{if(o.isInstancedMesh)o.instanceMatrix=truck.children[i].instanceMatrix});

 // yo‘l cheti: ustun, to‘siq, qarshi harakat
 const dum=new T.Object3D(),N1=60,post=new T.InstancedMesh(new T.BoxGeometry(.09,.8,.09),QORA,N1*2),refl=new T.InstancedMesh(new T.BoxGeometry(.07,.09,.03),SARIQ,N1*2);
 const rails=[-1,1].map(s=>{const o=new T.Mesh(new T.BoxGeometry(.05,.28,520),new T.MeshStandardMaterial({color:'#8d8f96',metalness:.8,roughness:.4}));o.position.set(-1.9+s*9.3,.72,-60);yol.add(o);return o});
 post.frustumCulled=refl.frustumCulled=false;yol.add(post,refl);
 const NP=9,pole=new T.InstancedMesh(new T.BoxGeometry(.16,9,.16),QORA,NP),arm=new T.InstancedMesh(new T.BoxGeometry(3,.1,.1),QORA,NP),lamp=Array.from({length:NP},()=>glow('#ffb56b',4.5,0,0,0,'l',yol));
 pole.frustumCulled=arm.frustumCulled=false;yol.add(pole,arm);
 const cars=Array.from({length:5},(_,i)=>({z:-80-i*95,a:[glow('#fff1da',2.6,0,0,0,'c',yol),glow('#fff1da',2.6,0,0,0,'c',yol)]}));

 // yo‘l belgilari: e’lonlardagi haqiqiy talablar
 const BELGI=[['91%','kechki yoki tungi','smenasi bor','EXIT 91'],['84%','kuchli B2 yoki C1','ingliz tilini so‘raydi','EXIT 84'],['77%','rus tilini','talab qilmagan','EXIT 77']];
 const signs=BELGI.map(b=>{const g=new T.Group();
  const t=canvasTex(1200,560,(c,w,h)=>{const r=(x,y,W,H,q,f)=>{c.beginPath();c.roundRect(x,y,W,H,q);c.fillStyle=f;c.fill()};
   r(w-340,0,300,110,22,'#e9efe8');r(w-332,8,284,110,16,'#0b4a39');c.fillStyle='#eef4ec';c.font='700 50px Manrope, sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(b[3],w-190,62);
   r(0,92,w,h-92,38,'#e9efe8');const gr=c.createLinearGradient(0,100,w,h);gr.addColorStop(0,'#0d5542');gr.addColorStop(1,'#083a2d');r(11,103,w-22,h-114,29,gr);
   c.fillStyle='#f4f8f0';c.textAlign='left';c.font='500 270px "Bodoni Moda", serif';c.fillText(b[0],52,336);const x=52+c.measureText(b[0]).width+42;
   let fs=66;c.font=`700 ${fs}px Manrope, sans-serif`;while(Math.max(c.measureText(b[1]).width,c.measureText(b[2]).width)>w-x-44)c.font=`700 ${--fs}px Manrope, sans-serif`;c.fillText(b[1],x,296);c.fillText(b[2],x,296+fs*1.32)});
  const m=new T.MeshBasicMaterial({map:t,transparent:true}),p=new T.Mesh(new T.PlaneGeometry(9.4,4.39),m);p.position.set(-1.9,8.1,.25);p.renderOrder=2;g.add(p);
  const B=(w,h,d,x,y,z)=>{const o=new T.Mesh(new T.BoxGeometry(w,h,d),QORA);o.position.set(x,y,z);g.add(o)};
  for(const s of[-1,1])for(const z of[-.5,0])B(.2,9.6,.2,-1.9+s*10,4.8,z);for(const y of[7.2,9])for(const z of[-.5,0])B(20.2,.14,.14,-1.9,y,z);for(let i=0;i<14;i++){const o=new T.Mesh(new T.BoxGeometry(.07,2.3,.07),QORA);o.position.set(-11.2+i*1.43,8.1,-.5);o.rotation.z=(i%2?1:-1)*.66;g.add(o)}
  g.userData.m=m;yol.add(g);return g});

 /* ---------- sertifikat ---------- */
 const bosh=new T.Group();S.add(bosh);
 const cu={map:{value:null},t:U.t,h:{value:0},o:{value:0}};
 cu.map.value=canvasTex(1400,990,(c,w,h)=>{
  const g=c.createRadialGradient(w*.4,h*.35,80,w/2,h/2,w*.7);g.addColorStop(0,'#f8efdc');g.addColorStop(1,'#d9c7a4');c.fillStyle=g;c.fillRect(0,0,w,h);
  c.lineWidth=1;for(let k=0;k<26;k++){c.strokeStyle=`rgba(120,40,38,${.16+.012*k})`;c.beginPath();const n=900;for(let i=0;i<=n;i++){const a=i/n,per=2*(w+h-240),L=a*per,ww=w-120,hh=h-120;let x,y,nx=0,ny=0;if(L<ww){x=60+L;y=60;ny=1}else if(L<ww+hh){x=60+ww;y=60+L-ww;nx=-1}else if(L<2*ww+hh){x=60+ww-(L-ww-hh);y=60+hh;ny=-1}else{x=60;y=60+hh-(L-2*ww-hh);nx=1}
    const o=Math.sin(a*Math.PI*2*70+k*.24)*17*Math.cos(k*.12);i?c.lineTo(x+nx*o,y+ny*o):c.moveTo(x+nx*o,y+ny*o)}c.stroke()}
  c.strokeStyle='#7a2622';c.lineWidth=3;c.strokeRect(96,96,w-192,h-192);c.lineWidth=1;c.strokeRect(106,106,w-212,h-212);
  c.save();c.translate(w/2,h/2+10);for(let k=0;k<48;k++){c.rotate(Math.PI/24);c.strokeStyle='rgba(122,38,34,.09)';c.beginPath();c.ellipse(0,150,70,190,0,0,7);c.stroke()}c.restore();
  c.fillStyle='#2b1512';c.textAlign='center';c.font='500 122px "Bodoni Moda", serif';c.fillText('SERTIFIKAT',w/2,300);
  c.font='600 27px Manrope, sans-serif';c.fillStyle='#6b3a30';c.fillText('LOGISTIKA KURSINI TUGATGANI UCHUN',w/2,366);
  c.font='150px "Pinyon Script", cursive';c.fillStyle='#8d1c1c';c.fillText('Ism Familiya',w/2,560);c.fillStyle='rgba(70,30,20,.5)';c.fillRect(w/2-380,600,760,1.5);
  c.font='600 24px Manrope, sans-serif';c.fillStyle='#6b3a30';c.fillText('namuna',w/2,645);
  c.font='74px "Pinyon Script", cursive';c.fillStyle='#2b1512';c.fillText('Direktor',340,800);c.fillRect(220,822,240,1.5);
  c.save();c.translate(w-330,775);c.beginPath();for(let i=0;i<=80;i++){const a=i/80*Math.PI*2,r=i%2?92:82;c.lineTo(Math.cos(a)*r,Math.sin(a)*r)}const s=c.createRadialGradient(-30,-30,5,0,0,95);s.addColorStop(0,'#d8343a');s.addColorStop(1,'#7e0d14');c.fillStyle=s;c.fill();c.strokeStyle='rgba(255,210,190,.5)';c.lineWidth=2;c.beginPath();c.arc(0,0,62,0,7);c.stroke();c.fillStyle='#ffe6d6';c.font='54px "Bodoni Moda", serif';c.textBaseline='middle';c.fillText('K',0,3);c.restore()});
 const BEND='vec3 egil(vec3 p,float t){p.z+=sin(p.x*.75+t*.9)*.13+cos(p.y*1.1+t*.7)*.08-p.x*p.x*.035;return p;}';
 const cert=new T.Mesh(new T.PlaneGeometry(5.6,3.96,60,42),new T.ShaderMaterial({uniforms:cu,side:T.DoubleSide,transparent:true,
  vertexShader:`uniform float t;varying vec2 v;varying vec3 n,w;${BEND}void main(){v=uv;vec3 p=egil(position,t),a=egil(position+vec3(.05,0,0),t),b=egil(position+vec3(0,.05,0),t);n=normalize(normalMatrix*cross(a-p,b-p));vec4 q=modelViewMatrix*vec4(p,1.);w=q.xyz;gl_Position=projectionMatrix*q;}`,
  fragmentShader:`uniform sampler2D map;uniform float h,o,t;varying vec2 v;varying vec3 n,w;${NOISE}
  void main(){vec2 a=(v-.5)*vec2(1.41,1.);float f=fbm(v*vec2(7.,5.))*.75+length(a)*.42;float e=f-h*1.25;if(e<0.)discard;
   vec3 N=normalize(n)*(gl_FrontFacing?1.:-1.);vec3 L=normalize(vec3(-.5,.8,.7));float dif=max(dot(N,L),0.);float rim=pow(max(dot(N,normalize(vec3(.95,-.1,.25))),0.),2.);
   vec3 c=texture2D(map,v).rgb*(.10+dif*.95)+vec3(1.,.12,.08)*rim*.5;
   float b=smoothstep(.09,0.,e)*step(.001,h);c=mix(c,vec3(.02,.008,.005),b);c+=vec3(1.,.32,.06)*7.*smoothstep(.022,0.,e)*step(.001,h);
   gl_FragColor=vec4(c*o,o);${OUT}}`}));
 bosh.add(cert);
 // uchqunlar
 const NE=tor()?2600:5200,ea=new Float32Array(NE*3),er=new Float32Array(NE*3);for(let i=0;i<NE;i++){ea.set([(rnd()-.5)*5.6,(rnd()-.5)*3.96,0],i*3);er.set([rnd(),rnd(),rnd()],i*3)}
 const eg=new T.BufferGeometry();eg.setAttribute('position',new T.BufferAttribute(ea,3));eg.setAttribute('r',new T.BufferAttribute(er,3));
 const px={value:1},eu={t:U.t,h:cu.h,b:{value:0},px};
 const ember=new T.Points(eg,new T.ShaderMaterial({uniforms:eu,transparent:true,depthWrite:false,blending:T.AdditiveBlending,
  vertexShader:`attribute vec3 r;uniform float t,h,b,px;varying vec3 c;${NOISE}${BEND}
  void main(){vec2 v=position.xy/vec2(5.6,3.96)+.5;float f=fbm(v*vec2(7.,5.))*.75+length((v-.5)*vec2(1.41,1.))*.42;
   float born=h*1.25-f;float a=clamp(born*1.2+b*2.4,0.,4.);float on=step(0.,born);
   vec3 p=egil(position,t);vec2 d=normalize(position.xy+vec2(.001));
   p.xy+=d*a*(.5+r.x*2.6)*smoothstep(0.,1.,b+.12)+vec2(sin(t*2.+r.y*40.),cos(t*1.7+r.x*40.))*.22*a;p.y+=a*(.35+r.z*.9);p.z+=a*(r.y-.25)*4.*(b+.1);
   vec4 q=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*q;gl_PointSize=on*px*(8.+r.z*26.)/-q.z*(.4+.6*sin(t*9.+r.x*60.)*.5+.5);
   c=mix(vec3(1.,.55,.18),vec3(1.,.12,.06),r.x)*2.6*on*smoothstep(3.4,.6,a);}`,
  fragmentShader:'varying vec3 c;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(c*smoothstep(.5,.0,d),1.);}'}));
 ember.frustumCulled=false;bosh.add(ember);

 /* ---------- 375 e’lon ---------- */
 const chiroq=new T.Group();S.add(chiroq);
 const NJ=375,KURS=[58,131,209,266,342];
 const jg=new T.BufferGeometry(),aG=new Float32Array(NJ*3),aK=new Float32Array(NJ),aR=new Float32Array(NJ*3);
 const toz=()=>{const cols=tor()?15:25,rows=375/cols,g=tor()?.2:.3;for(let i=0;i<NJ;i++)aG.set([(i%cols-(cols-1)/2)*g,((rows-1)/2-Math.floor(i/cols))*g,0],i*3);jg.attributes.g&&(jg.attributes.g.needsUpdate=true)};toz();
 for(let i=0;i<NJ;i++){aK[i]=KURS.includes(i)?1:0;aR.set([rnd(),rnd(),rnd()],i*3)}
 jg.setAttribute('position',new T.BufferAttribute(new Float32Array(NJ*3),3));jg.setAttribute('g',new T.BufferAttribute(aG,3));jg.setAttribute('k',new T.BufferAttribute(aK,1));jg.setAttribute('r',new T.BufferAttribute(aR,3));
 const ju={t:U.t,px,i:{value:0},q:{value:0},o:{value:0}};
 const jobs=new T.Points(jg,new T.ShaderMaterial({uniforms:ju,transparent:true,depthWrite:false,depthTest:false,blending:T.AdditiveBlending,
  vertexShader:`attribute vec3 g,r;attribute float k;uniform float t,px,i,q,o;varying vec3 c;
  void main(){float a=smoothstep(0.,1.,clamp(i*1.8-r.x*.8,0.,1.));vec3 far=vec3((r.x-.5)*16.,(r.y-.5)*12.,(r.z-.5)*14.);
   vec3 p=mix(far,g,a);p.z+=k*q*1.1;p.xy+=vec2(sin(t*.7+r.y*50.),cos(t*.8+r.z*50.))*.012;
   vec4 v=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*v;
   float s=1.+k*q*1.2;
   gl_PointSize=px*s*(150.+16.*sin(t*2.+r.x*40.))/-v.z;
   vec3 w1=mix(vec3(1.,.9,.78),vec3(1.,.07,.05)*2.2,k*q);c=w1*mix(1.,.4,q*(1.-k))*o*mix(.25,1.,a);}`,
  fragmentShader:'varying vec3 c;void main(){float d=length(gl_PointCoord-.5)*2.;float a=smoothstep(.26,.18,d)+.34*pow(max(0.,1.-d),2.4);gl_FragColor=vec4(c*a,1.);}'}));
 jobs.frustumCulled=false;jobs.renderOrder=6;chiroq.add(jobs);


 /* ---------- kadr ---------- */
 let dpr=Math.min(devicePixelRatio||1,tor()?1.6:1.75),W=0,H=0,wasTor=tor();
 const size=()=>{W=canvas.clientWidth;H=canvas.clientHeight;R.setPixelRatio(dpr);R.setSize(W,H,false);C.aspect=W/H;px.value=H*dpr/844;if(wasTor!=tor()){wasTor=tor();toz()}};size();addEventListener('resize',size);
 const pv=new T.Vector3(),pl=new T.Vector3(),ph=new T.Vector3(),q3=new T.Vector3();let mx=0,my=0,sx=0,sy=0,dist=0,sp=26,slow=0,nf=0;
 if(matchMedia('(hover:hover)').matches&&!tinch)addEventListener('pointermove',e=>{mx=e.clientX/innerWidth-.5;my=e.clientY/innerHeight-.5},{passive:true});
 // s: {p, k: kirish 0–1, j: qo‘ng‘iroq jiringlashi 0–1, h: bosib turish 0–1, b: portlash 0–1}
 return{kadr(s,dt,now){
  const{p,k,j,h,b}=s,m=tor()?2:0;U.t.value=tinch?4:now;
  slow=mix(slow,dt,.05);if(++nf>90&&slow>.03&&dpr>.8){dpr*=.82;nf=0;size()}
  const vYol=p<2.45||(p>6&&p<10.05),vCert=p>=2.35&&p<4.6&&b<1,vSh=p>4&&p<6.15;
  yol.visible=vYol;bosh.visible=vCert;chiroq.visible=vSh;
  setSky(p);
  let dark=1;if(p<2.45)dark=mix(.02,1,ss(.25,1,k))*(1-ss(2.0,2.38,p));else if(p>6&&p<10.05)dark=ss(6.05,6.4,p)*(1-ss(9.75,10,p));
  U.dark.value=vYol?dark:1;U.hl.value=vYol?1:0;
  sx+=(mx-sx)*Math.min(1,dt*3);sy+=(my-sy)*Math.min(1,dt*3);
  C.fov=38;
  if(vYol){
   const[a,c,q]=key(CAM,p);pv.set(...a[1+m]).lerp(q3.set(...c[1+m]),q);pl.set(...a[2+m]).lerp(q3.set(...c[2+m]),q);
   if(p<2.45&&k<1){const e=ss(0,1,k);pv.lerp(ph.set(...(m?[0,1.35,-19]:[0,1.3,-14.5])),1-e);pl.lerp(ph.set(0,m?1.9:1.5,-7),1-e)}
   pv.x+=sx*1.1;pv.y-=sy*.5;if(!tinch){pv.y+=Math.sin(now*1.3)*.02;pv.x+=Math.sin(now*.7)*.03}
   // belgilar: yaqinlashadi, sekinlashadi, tepadan o‘tadi
   const D=m?34:19;let dw=0;signs.forEach((g,i)=>{const u=(p-6.35-i*.85)/.85;const d=u<.45?mix(260,D,1-Math.pow(1-clamp(u/.45),2.6)):u<.8?D-(u-.45)*5:mix(D-1.75,-14,Math.pow(clamp((u-.8)/.3),2));g.visible=u>-.02&&u<1.12;g.position.z=26-d;const n=ss(150,30,d);g.userData.m.color.setScalar(.22+n*.95);if(u>.3&&u<.85)dw=Math.max(dw,ss(.3,.42,u)*(1-ss(.76,.85,u)))});
   sp=mix(sp,tinch?0:mix(26,5,dw),Math.min(1,dt*2.5));dist+=sp*dt;U.dist.value=dist;
   const js=p>2?1:mix(.15+.85*j,1,k);const li=Math.max(.02,dark);
   sun.position.copy(U.sunD.value).multiplyScalar(40);sun.color.copy(U.sunC.value);sun.intensity=2.1*U.sunS.value*li;hemi.intensity=.7*li;yonchiroq.intensity=1.15*li*(.35+.65*U.sunS.value);S.environmentIntensity=(.25+.75*U.sunS.value)*li;
   truck.position.y=tinch?0:Math.sin(now*9)*.006+Math.sin(now*2.1)*.01;aks.position.y=-truck.position.y;
   const zz=p<2.45&&k<1?js:1;
   faro.forEach(o=>{const f=C.position.z<-7?1:.25;o.material.opacity=f*zz*(dark<.03?1:Math.max(.0,Math.min(1,dark*3)));o.scale.setScalar(o.userData.s*(.8+.35*zz))});
   konus.forEach(o=>{o.material.uniforms.k.value=zz*Math.min(1,dark*2+.4*(1-k))*(C.position.z<-9?.55:1.3)});
   const tl=clamp(dark*1.6)*(p<2.45?ss(.3,1,k):1);glows.forEach(o=>{if(o.userData.k=='t')o.material.opacity=tl*.85});
   gl2.forEach((o,i)=>{const src=glows[i];if(src)o.material.opacity=src.material.opacity*.8});
   M.oq.color.set('#fff0d6').multiplyScalar(3.2*zz*Math.max(dark,1-k));M.sariq.color.set('#ff6a12').multiplyScalar(1.5*tl);SARIQ.color.copy(M.sariq.color);M.qizil.color.set('#ff1c14').multiplyScalar(2*tl);
   const wr=-dist/.52;wheels.forEach(w=>{w.userData.j.forEach(([x,z],i)=>{dum.position.set(x,.52,z);dum.rotation.set(wr,x<0?Math.PI:0,0);dum.updateMatrix();w.setMatrixAt(i,dum.matrix)});w.instanceMatrix.needsUpdate=true});dum.rotation.set(0,0,0);
   for(let i=0;i<N1;i++)for(const s of[0,1]){const z=40-((i*8-dist%8+8)%(N1*8));dum.position.set(-1.9+(s?9.35:-9.35),.4,z);dum.updateMatrix();post.setMatrixAt(i*2+s,dum.matrix);dum.position.set(-1.9+(s?9.3:-9.3),.95,z);dum.updateMatrix();refl.setMatrixAt(i*2+s,dum.matrix)}
   post.instanceMatrix.needsUpdate=refl.instanceMatrix.needsUpdate=true;
   const chap=p<.6||p>8.98,us=Math.max(.001,ss(.02,.14,Math.abs(p-(p<4?.6:8.98)))),px0=chap?-13.4:9.6,qo=chap?-1:1,PZ=48,ny=ss(1.2,1.7,p)*dark;for(let i=0;i<NP;i++){const z=60-((i*PZ+(NP*PZ)-dist%(NP*PZ))%(NP*PZ));dum.scale.set(us,us,us);dum.position.set(px0,4.5*us,z);dum.updateMatrix();pole.setMatrixAt(i,dum.matrix);dum.position.set(px0-1.4*qo*us,9*us,z);dum.updateMatrix();arm.setMatrixAt(i,dum.matrix);lamp[i].position.set(px0-2.8*qo*us,8.9*us,z);lamp[i].material.opacity=ny*.8*us}dum.scale.set(1,1,1);
   pole.instanceMatrix.needsUpdate=arm.instanceMatrix.needsUpdate=true;
   cars.forEach((c,i)=>{const z0=c.z;c.z+=dt*(sp+22);const zc=C.position.z-9;if(mashina&&z0<zc&&c.z>=zc&&k>=1&&dark>.4)mashina((C.position.x+6.9)*(C.position.z<-9?-1:1)>0?-.7:.7);if(c.z>70)c.z=-380-rnd()*120;c.a.forEach((o,q)=>{o.position.set(-7.6+q*1.4,.8,c.z);o.material.opacity=c.z>C.position.z-3?0:dark*ss(-400,-250,c.z)*(p<2.45?ss(.4,1,k):1)})});
  }else{
   const z=m?14.2:9.2;pv.set(sx*1.4,-sy*.9,z);pl.set(0,m?-.25:0,0);
   const a=ss(2.45,2.95,p),fly=ss(0,1,b);
   cert.position.set(m?0:1.75,mix(-3.2,m?-.35:.2,a),mix(-3,0,a));cert.rotation.set(mix(-.9,-.1,a)+sy*.25,(m?.12:-.42)+Math.sin(U.t.value*.5)*.07+sx*.4,mix(.3,.05,a));ember.position.copy(cert.position);ember.rotation.copy(cert.rotation);
   if(m){cert.scale.setScalar(.8);ember.scale.setScalar(.8)}else{cert.scale.setScalar(.88);ember.scale.setScalar(.88)}
   cu.o.value=ss(2.4,2.75,p);cu.h.value=mix(h*.42,1.05,Math.pow(b,.8))+(h>0&&b<=0?.02:0);eu.b.value=b;
   if(!tinch&&h>0&&b<.5){const w=h*h*.05*(1-b);pv.x+=Math.sin(now*61)*w;pv.y+=Math.cos(now*53)*w}
   pv.z+=mix(-h*1.1,1.2*Math.sin(b*3.14),ss(0,.2,b));
   const i=ss(4.1,4.75,p);ju.i.value=i;ju.q.value=ss(5.05,5.4,p);ju.o.value=ss(4.05,4.4,p)*(1-ss(5.85,6.05,p));
   jobs.position.set(0,m?-.55:0,mix(-3,0,i));if(p>4)pv.z+=ss(5.7,6.1,p)*-3;
   if(p>4){const g=m?0:-2.75*ss(4.3,4.8,p);pv.x+=g;pl.x+=g}
  }
  C.position.copy(pv);C.lookAt(pl);C.updateProjectionMatrix();sky.position.copy(pv);R.render(S,C);
 }}
}
