// Saytning 3D sahnasi: AQSh yo‘li, sertifikat, 375 ta e’lon va tungi Toshkent.
// Vaqt o‘lchovi p: sahifa necha ekran aylantirilgani (index.html dagi data-a/data-b bilan bir xil).
import * as T from './three.js';
import SHAHAR from './shahar.js';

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

export async function sahna(canvas,{tinch=false,mashina}={}){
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
 {const pm=new T.PMREMGenerator(R),e=new T.Scene();e.add(sky);const l=new T.Mesh(new T.BoxGeometry(200,8,8),new T.MeshBasicMaterial({color:'#ffe2c4'}));l.position.set(0,190,60);e.add(l);S.environment=pm.fromScene(e,.01,.1,900).texture;S.add(sky);pm.dispose()}

 /* ---------- yo‘l ---------- */
 const yol=new T.Group();S.add(yol);
 const sun=new T.DirectionalLight('#ffb27a',3),hemi=new T.HemisphereLight('#8ea2d8','#1a120e',.5);yol.add(sun,sun.target,hemi);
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
 const M={
  bo:new T.MeshStandardMaterial({color:'#2a0a0f',metalness:.75,roughness:.24}),
  qo:new T.MeshStandardMaterial({color:'#0b0b0d',metalness:.4,roughness:.55}),
  xr:new T.MeshStandardMaterial({color:'#d8d8dc',metalness:1,roughness:.16}),
  oy:new T.MeshStandardMaterial({color:'#05070a',metalness:.9,roughness:.06}),
  sh:new T.MeshStandardMaterial({color:'#0a0a0a',roughness:.85}),
  tr:new T.MeshStandardMaterial({color:'#8f1420',metalness:.1,roughness:.55}),
  am:new T.MeshBasicMaterial({color:col('#ff9a3c').multiplyScalar(2.4)}),
  qi:new T.MeshBasicMaterial({color:col('#ff1c14').multiplyScalar(2.4)}),
  oq:new T.MeshBasicMaterial({color:col('#fff0d6').multiplyScalar(5)})};
 const truck=new T.Group(),bx=(m,w,h,d,x,y,z,rx=0)=>{const o=new T.Mesh(new T.BoxGeometry(w,h,d),M[m]);o.position.set(x,y,z);o.rotation.x=rx;truck.add(o);return o};
 const profil=(pts,w,m,bev=.09)=>{const s=new T.Shape();pts.forEach((q,i)=>i?q.length>2?s.quadraticCurveTo(q[0],q[1],q[2],q[3]):s.lineTo(q[0],q[1]):s.moveTo(q[0],q[1]));
  const g=new T.ExtrudeGeometry(s,{depth:w-bev*2,bevelEnabled:true,bevelThickness:bev,bevelSize:bev,bevelSegments:4,curveSegments:14});g.translate(0,0,-(w-bev*2)/2);g.rotateY(Math.PI/2);const o=new T.Mesh(g,m);truck.add(o);return o};
 // rotateY(+90°): shakl x o‘qi -> -z. Shuning uchun oldga qaragan nuqtalar musbat x.
 profil([[1.1,.62],[1.1,3.95],[2.5,4.0,3.45,3.5],[4.2,3.12],[4.45,2.98],[5.25,2.12],[6.7,1.98,7.05,1.55],[7.2,1.0],[7.2,.62]],2.1,M.bo,.12); // kabina va kapot
 profil([[6.2,.42],[6.2,.9],[7.4,.9],[7.5,.8],[7.5,.52],[7.4,.42]],2.42,M.bo,.08); // bamper
 bx('xr',1.5,.05,.06,0,.74,-7.6);
 bx('qo',1.3,.8,.12,0,1.3,-7.32,-.16);for(let i=0;i<8;i++)bx('xr',1.2,.024,.05,0,.98+i*.092,-7.43+i*.0148);
 for(const s of[-1,1]){bx('xr',.05,.84,.1,s*.66,1.3,-7.37,-.16);
  bx('oq',.4,.13,.06,s*.9,1.22,-7.3);bx('oq',.3,.05,.06,s*.95,1.08,-7.32);bx('am',.1,.1,.06,s*1.13,1.2,-7.26);bx('oq',.2,.07,.05,s*.98,.6,-7.6);
  bx('oy',.02,.62,.86,s*1.065,2.62,-3.95);bx('oy',.02,.5,.5,s*1.065,2.62,-2.5);
  bx('qo',.2,.62,.12,s*1.42,2.45,-4.85);bx('xr',.5,.03,.03,s*1.2,2.72,-4.85);bx('xr',.5,.03,.03,s*1.2,2.2,-4.85);
  const st=new T.Mesh(new T.CylinderGeometry(.075,.075,2.9,14),M.xr);st.position.set(s*1.2,2.75,-.95);truck.add(st);
  const tk=new T.Mesh(new T.CylinderGeometry(.33,.33,1.7,20),M.xr);tk.rotation.x=Math.PI/2;tk.position.set(s*1.0,.75,-3.0);truck.add(tk);
  bx('qo',.1,.12,1.8,s*1.24,1.16,-3);
  const fd=new T.Mesh(new T.TorusGeometry(.64,.13,10,24,Math.PI),M.bo);fd.rotation.y=Math.PI/2;fd.scale.z=1.6;fd.position.set(s*1.05,.56,-6);truck.add(fd)}
 {const w=new T.Mesh(new T.BoxGeometry(1.86,1.06,.03),M.oy);w.position.set(0,2.6,-4.93);w.rotation.x=Math.PI/2-.82-.02-.0;w.rotation.x=-(Math.PI/2-.822)*-1;truck.add(w)}
 bx('qo',2.05,.1,.4,0,3.12,-4.62,.3);
 for(let i=-2;i<=2;i++)bx('am',.13,.06,.08,i*.4,3.42,-3.72);
 bx('qo',.9,.28,16.5,0,.92,6.5);bx('qo',.9,.25,6,0,.75,-2);
 // furgon
 const lent=canvasTex(2048,372,(c,w,h)=>{const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#a51a27');g.addColorStop(1,'#7c0f1a');c.fillStyle=g;c.fillRect(0,0,w,h);
  for(let x=0;x<w;x+=32){c.fillStyle='rgba(0,0,0,.20)';c.fillRect(x,0,2,h);c.fillStyle='rgba(255,255,255,.05)';c.fillRect(x+2,0,2,h)}
  c.fillStyle='#f6ead9';c.font='600 150px Poppins, sans-serif';c.textBaseline='middle';c.textAlign='center';c.fillText('interview hub',w/2,h*.5);
  for(let x=0;x<w;x+=64){c.fillStyle=x/64%2?'#e9e4dc':'#d11f1f';c.fillRect(x,h-10,64,8)}});
 const yon=new T.MeshStandardMaterial({map:lent,metalness:.05,roughness:.62});
 {const o=new T.Mesh(new T.BoxGeometry(2.6,2.9,16),[yon,yon,M.tr,M.qo,M.tr,M.tr]);o.position.set(0,2.62,7.6);truck.add(o)}
 for(const s of[-1,1]){bx('xr',.06,.09,16.02,s*1.3,4.06,7.6);bx('xr',.06,.12,16.02,s*1.3,1.2,7.6);bx('xr',.07,2.9,.07,s*1.3,2.62,-.4);
  for(let i=0;i<6;i++)bx('am',.03,.05,.12,s*1.335,1.2,.4+i*2.9);bx('am',.03,.05,.12,s*1.335,4.04,-.2);
  bx('qi',.32,.12,.05,s*.95,1.08,15.64);bx('qi',.1,.07,.05,s*1.15,4.0,15.62);bx('qo',.04,.75,7,s*1.2,.78,5.6)}
 for(let i=-1;i<=1;i++)bx('qi',.12,.06,.05,i*.22,4.0,15.62);
 bx('xr',.03,2.7,.04,0,2.6,15.62);for(const x of[-.35,.35])bx('xr',.035,2.6,.05,x,2.6,15.63);
 bx('qo',2.3,.1,.1,0,.55,15.5);
 const wg=new T.CylinderGeometry(.52,.52,.34,30).rotateZ(Math.PI/2),hg=new T.CylinderGeometry(.27,.3,.36,20).rotateZ(Math.PI/2),wheels=[];
 for(const z of[-6,-1.75,-.45,12.4,13.75])for(const s of[-1,1])for(const[g,m]of[[wg,M.sh],[hg,M.xr]]){const o=new T.Mesh(g,m);o.position.set(s*1.06,.52,z);truck.add(o);wheels.push(o)}
 // bir xil material bitta chaqiruvda chizilsin
 {const by=new Map();truck.updateMatrixWorld(true);[...truck.children].forEach(o=>{if(Array.isArray(o.material)||wheels.includes(o))return;const g=(o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone()).applyMatrix4(o.matrixWorld);by.has(o.material)||by.set(o.material,[]);by.get(o.material).push(g);truck.remove(o)});
  by.forEach((gs,m)=>{const g=new T.BufferGeometry();for(const[n,k]of[['position',3],['normal',3]]){const a=new Float32Array(gs.reduce((q,x)=>q+x.attributes[n].array.length,0));let i=0;gs.forEach(x=>{a.set(x.attributes[n].array,i);i+=x.attributes[n].array.length});g.setAttribute(n,new T.BufferAttribute(a,k))}truck.add(new T.Mesh(g,m))})}
 // yorug‘lik
 const nur=canvasTex(128,128,(c)=>{const g=c.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.12,'rgba(255,255,255,.55)');g.addColorStop(.35,'rgba(255,255,255,.13)');g.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=g;c.fillRect(0,0,128,128)});
 const glows=[],glow=(c,s,x,y,z,k,par=truck)=>{const o=new T.Sprite(new T.SpriteMaterial({map:nur,color:c,blending:T.AdditiveBlending,depthWrite:false,transparent:true}));o.scale.setScalar(s);o.position.set(x,y,z);o.userData={k,s};o.renderOrder=3;par.add(o);glows.push(o);return o};
 const faro=[-1,1].map(s=>glow('#ffe3b8',5.5,s*.92,1.2,-7.6,'f'));
 for(const s of[-1,1]){glow('#ff2a1c',2,s*.95,1.08,15.8,'t');glow('#ff2a1c',.7,s*1.15,4,15.75,'t');for(let i=0;i<6;i++)glow('#ff9a3c',.55,s*1.42,1.2,.4+i*2.9,'t')}
 for(let i=-2;i<=2;i++)glow('#ff9a3c',.7,i*.4,3.44,-3.85,'t');
 const konus=[-1,1].map(s=>{const g=new T.ConeGeometry(2.6,20,40,1,true);g.translate(0,-10,0);g.rotateX(Math.PI/2);const o=new T.Mesh(g,new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide,uniforms:{k:{value:1}},
   vertexShader:'varying float a,e;void main(){a=-position.z/20.;vec4 q=modelViewMatrix*vec4(position,1.);vec3 n=normalize(normalMatrix*normal);e=abs(dot(n,normalize(q.xyz)));gl_Position=projectionMatrix*q;}',
   fragmentShader:'uniform float k;varying float a,e;void main(){gl_FragColor=vec4(vec3(1.,.85,.62)*pow(1.-a,2.6)*pow(e,1.7)*.22*k,1.);}'}));
  o.position.set(s*.92,1.2,-7.4);o.rotation.x=-.035;o.renderOrder=3;truck.add(o);return o});
 yol.add(truck);
 // ho‘l asfaltdagi aks
 const aks=truck.clone();aks.scale.y=-1;yol.add(aks);
 const gl2=[];aks.traverse(o=>{if(o.isSprite){o.material=o.material.clone();o.scale.y*=2.2;gl2.push(o)}if(o.material&&o.material.uniforms)o.visible=false;o.renderOrder=0});
 const wh2=aks.children.filter(o=>o.geometry===wg||o.geometry===hg);

 // yo‘l cheti: ustun, to‘siq, qarshi harakat
 const dum=new T.Object3D(),N1=60,post=new T.InstancedMesh(new T.BoxGeometry(.09,.8,.09),M.qo,N1*2),refl=new T.InstancedMesh(new T.BoxGeometry(.07,.09,.03),M.am,N1*2);
 const rails=[-1,1].map(s=>{const o=new T.Mesh(new T.BoxGeometry(.05,.28,520),new T.MeshStandardMaterial({color:'#8d8f96',metalness:.8,roughness:.4}));o.position.set(-1.9+s*9.3,.72,-60);yol.add(o);return o});
 post.frustumCulled=refl.frustumCulled=false;yol.add(post,refl);
 const NP=9,pole=new T.InstancedMesh(new T.BoxGeometry(.16,9,.16),M.qo,NP),arm=new T.InstancedMesh(new T.BoxGeometry(3,.1,.1),M.qo,NP),lamp=Array.from({length:NP},()=>glow('#ffb56b',4.5,0,0,0,'l',yol));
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
  const B=(w,h,d,x,y,z)=>{const o=new T.Mesh(new T.BoxGeometry(w,h,d),M.qo);o.position.set(x,y,z);g.add(o)};
  for(const s of[-1,1])for(const z of[-.5,0])B(.2,9.6,.2,-1.9+s*10,4.8,z);for(const y of[7.2,9])for(const z of[-.5,0])B(20.2,.14,.14,-1.9,y,z);for(let i=0;i<14;i++){const o=new T.Mesh(new T.BoxGeometry(.07,2.3,.07),M.qo);o.position.set(-11.2+i*1.43,8.1,-.5);o.rotation.z=(i%2?1:-1)*.66;g.add(o)}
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

 /* ---------- 375 e’lon va Toshkent ---------- */
 const shahar=new T.Group();S.add(shahar);
 const kx=u=>(u*.75-2050)/52,kz=v=>(4100-v-1330)/52;
 const NJ=375,KURS=[58,131,209,266,342];
 const jg=new T.BufferGeometry(),aG=new Float32Array(NJ*3),aM=new Float32Array(NJ*3),aK=new Float32Array(NJ),aR=new Float32Array(NJ*3);
 const joy=SHAHAR.j.flatMap(([x,y,n])=>Array.from({length:n},(_,i)=>[kx(x)+(i?Math.cos(i*2.4)*.13*Math.sqrt(i):0),kz(y)+(i?Math.sin(i*2.4)*.13*Math.sqrt(i):0)])).sort(()=>rnd()-.5);
 const toz=()=>{const cols=tor()?15:25,rows=375/cols,g=tor()?.2:.3;for(let i=0;i<NJ;i++)aG.set([(i%cols-(cols-1)/2)*g,((rows-1)/2-Math.floor(i/cols))*g,0],i*3);jg.attributes.g&&(jg.attributes.g.needsUpdate=true)};toz();
 for(let i=0;i<NJ;i++){const j=joy[i],a=rnd()*6.283;aM.set(j?[j[0],.35,j[1]]:[Math.cos(a)*(34+rnd()*26),.35,Math.sin(a)*(30+rnd()*22)],i*3);aK[i]=KURS.includes(i)?1:0;aR.set([rnd(),rnd(),rnd()],i*3)}
 jg.setAttribute('position',new T.BufferAttribute(new Float32Array(NJ*3),3));jg.setAttribute('g',new T.BufferAttribute(aG,3));jg.setAttribute('m',new T.BufferAttribute(aM,3));jg.setAttribute('k',new T.BufferAttribute(aK,1));jg.setAttribute('r',new T.BufferAttribute(aR,3));
 const ju={t:U.t,px,i:{value:0},q:{value:0},m:{value:0},o:{value:0}};
 const jobs=new T.Points(jg,new T.ShaderMaterial({uniforms:ju,transparent:true,depthWrite:false,depthTest:false,blending:T.AdditiveBlending,
  vertexShader:`attribute vec3 g,m,r;attribute float k;uniform float t,px,i,q,o;uniform float m_;varying vec3 c;varying float z;
  void main(){float a=smoothstep(0.,1.,clamp(i*1.8-r.x*.8,0.,1.));vec3 far=vec3((r.x-.5)*16.,(r.y-.5)*12.,(r.z-.5)*14.);
   vec3 p=mix(far,g,a);p.z+=k*q*1.1;p.xy+=vec2(sin(t*.7+r.y*50.),cos(t*.8+r.z*50.))*.012;
   float b=smoothstep(0.,1.,clamp(m_*1.6-r.y*.6,0.,1.));vec3 up=g*3.2+vec3(0.,15.,0.);vec3 w=mix(up,m,b);
   p=mix(p,w,step(.0001,m_));
   vec4 v=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*v;
   float s=mix(1.+k*q*1.2,2.6,step(.0001,m_));
   gl_PointSize=px*s*(150.+16.*sin(t*2.+r.x*40.))/-v.z;
   vec3 w1=mix(vec3(1.,.9,.78),vec3(1.,.07,.05)*2.2,k*q);c=mix(w1*mix(1.,.4,q*(1.-k)),vec3(1.,.36,.22)*1.25,b*step(.0001,m_))*o*mix(.25,1.,max(a,step(.0001,m_)));}`.replace('uniform float t,px,i,q,o;uniform float m_;','uniform float t,px,i,q,o,m_;'),
  fragmentShader:'varying vec3 c;void main(){float d=length(gl_PointCoord-.5)*2.;float a=smoothstep(.26,.18,d)+.34*pow(max(0.,1.-d),2.4);gl_FragColor=vec4(c*a,1.);}'}));
 ju.m_=ju.m;jobs.frustumCulled=false;jobs.renderOrder=6;shahar.add(jobs);

 const su={t:U.t,px,o:{value:0}};
 {const g=new T.Mesh(new T.PlaneGeometry(150,150).rotateX(-Math.PI/2),new T.ShaderMaterial({uniforms:su,transparent:true,depthWrite:false,
  vertexShader:'varying vec3 w;void main(){w=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`uniform float o;varying vec3 w;${NOISE}void main(){float d=length(w.xz*vec2(1.,1.15));float n=fbm(w.xz*.35);vec3 c=vec3(.42,.17,.07)*exp(-d*d/260.)*(.18+n*.55)+vec3(.05,.03,.07)*exp(-d*d/1400.);gl_FragColor=vec4(c*o*.42,1.);${OUT}}`}));g.position.y=-.02;g.renderOrder=-5;shahar.add(g)}
 {// yo‘l, suv, chegara: chiziqlar yorug‘ nuqtalar bo‘lib teriladi
  const P=[],K=[];const ter=(L,step,kind,jit)=>L.forEach(a=>{for(let i=2;i<a.length;i+=2){const x0=kx(a[i-2]),z0=kz(a[i-1]),x1=kx(a[i]),z1=kz(a[i+1]),n=Math.max(1,Math.round(Math.hypot(x1-x0,z1-z0)/step));for(let j=0;j<n;j++){const q=(j+rnd()*.5)/n;P.push(mix(x0,x1,q)+(rnd()-.5)*jit,.05,mix(z0,z1,q)+(rnd()-.5)*jit);K.push(kind,rnd())}}});
  const f=tor()?1.7:1;ter(SHAHAR.r,.07*f,0,.1);ter(SHAHAR.r,.07*f,0,.1);ter(SHAHAR.l,.09*f,0,.05);ter(SHAHAR.w,.06*f,1,.16);ter(SHAHAR.d,.16*f,2,0);
  for(let i=0;i<5200/f;i++){const a=rnd()*6.283,r=Math.sqrt(-2*Math.log(Math.max(1e-4,rnd())))*10;P.push(Math.cos(a)*r,.03+rnd()*.2,Math.sin(a)*r*.85);K.push(0,rnd()*.5)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(new Float32Array(P),3));g.setAttribute('k',new T.BufferAttribute(new Float32Array(K),2));
  const o=new T.Points(g,new T.ShaderMaterial({uniforms:su,transparent:true,depthWrite:false,blending:T.AdditiveBlending,
   vertexShader:`attribute vec2 k;uniform float t,px,o;varying vec3 c;void main(){vec4 v=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*v;gl_PointSize=max(1.6,px*(k.x>.5?44.:78.)*(.5+k.y)/-v.z);
    float f=fract(k.y*7.+t*.12+position.x*.05);c=(k.x>1.5?vec3(.42,.36,.5)*.55:k.x>.5?vec3(.16,.36,.62):mix(vec3(1.,.62,.28),vec3(1.,.86,.66),k.y)*(.75+1.6*smoothstep(.9,1.,f)))*o*smoothstep(85.,30.,-v.z);}`,
   fragmentShader:'varying vec3 c;void main(){float d=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(c*smoothstep(1.,.1,d),1.);}'}));
  o.frustumCulled=false;shahar.add(o)}
 {// binolar
  const segs=[...SHAHAR.r,...SHAHAR.w].flatMap(a=>{const o=[];for(let i=2;i<a.length;i+=2)o.push([kx(a[i-2]),kz(a[i-1]),kx(a[i]),kz(a[i+1])]);return o});
  const near=(x,z)=>segs.some(([a,b,c,d])=>{const dx=c-a,dz=d-b,q=clamp(((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz||1));return Math.hypot(a+dx*q-x,b+dz*q-z)<.42});
  const N=tor()?1500:3400,o=new T.InstancedMesh(new T.BoxGeometry(1,1,1).translate(0,.5,0),new T.ShaderMaterial({uniforms:su,
   vertexShader:`varying vec3 w,n,l;varying float id;varying float dz;void main(){vec4 q=instanceMatrix*vec4(position,1.);w=q.xyz;l=position;n=normal;id=fract(instanceMatrix[3][0]*13.7+instanceMatrix[3][2]*7.3);vec4 v=modelViewMatrix*q;dz=-v.z;gl_Position=projectionMatrix*v;}`,
   fragmentShader:`uniform float o,t;varying vec3 w,n,l;varying float id,dz;${NOISE}void main(){
    vec3 b=vec3(.012,.013,.026)+vec3(.012,.011,.02)*max(n.y,0.);float u=abs(n.x)>.5?w.z:w.x;vec2 g=vec2(u*9.,w.y*9.);vec2 c=floor(g),f=fract(g);
    float on=step(.5,h21(c+id*91.))*step(.2,f.x)*step(f.x,.75)*step(.25,f.y)*step(f.y,.75)*(1.-step(.5,abs(n.y)));
    vec3 li=mix(vec3(1.,.72,.38),vec3(.75,.85,1.),step(.8,h21(c*3.1+id)));b+=li*on*1.25*smoothstep(46.,14.,dz);b+=vec3(1.,.42,.15)*.34*exp(-w.y*4.5)*(1.-max(n.y,0.));
    b=mix(vec3(.012,.013,.026),b,smoothstep(62.,18.,dz));gl_FragColor=vec4(b*o,1.);${OUT}}`}),N);
  let i=0,s=0;while(i<N&&s++<N*12){const a=rnd()*6.283,r=Math.pow(rnd(),.62)*24,x=Math.cos(a)*r,z=Math.sin(a)*r*.86;if(near(x,z))continue;const c=Math.exp(-r*r/46),h=.12+rnd()*.3+c*rnd()*rnd()*2.3+(rnd()>.985?1.1:0);dum.position.set(x,0,z);dum.rotation.set(0,rnd()*.5,0);dum.scale.set(.2+rnd()*.34,h,.2+rnd()*.34);dum.updateMatrix();o.setMatrixAt(i++,dum.matrix)}
  o.count=i;dum.rotation.set(0,0,0);dum.scale.setScalar(1);o.frustumCulled=false;shahar.add(o);
  // e’lon ko‘p joylardan ko‘tarilgan ustunlar
  const Q=SHAHAR.j,bm=new T.InstancedMesh(new T.CylinderGeometry(.035,.035,1,6,1,true).translate(0,.5,0),new T.ShaderMaterial({uniforms:ju,transparent:true,depthWrite:false,blending:T.AdditiveBlending,
   vertexShader:'varying float y;void main(){y=position.y;gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}',fragmentShader:'uniform float m,o;varying float y;void main(){gl_FragColor=vec4(vec3(1.,.22,.14)*pow(1.-y,1.6)*.85*smoothstep(.75,1.,m)*o,1.);}'}),Q.length);
  Q.forEach(([x,y,n],i)=>{dum.position.set(kx(x),0,kz(y));dum.scale.set(1,.9+Math.sqrt(n)*1.5,1);dum.updateMatrix();bm.setMatrixAt(i,dum.matrix)});dum.scale.setScalar(1);bm.frustumCulled=false;shahar.add(bm)}

 /* ---------- kadr ---------- */
 let dpr=Math.min(devicePixelRatio||1,tor()?1.6:1.75),W=0,H=0,wasTor=tor();
 const size=()=>{W=canvas.clientWidth;H=canvas.clientHeight;R.setPixelRatio(dpr);R.setSize(W,H,false);C.aspect=W/H;px.value=H*dpr/844;if(wasTor!=tor()){wasTor=tor();toz()}};size();addEventListener('resize',size);
 const pv=new T.Vector3(),pl=new T.Vector3(),ph=new T.Vector3(),q3=new T.Vector3();let mx=0,my=0,sx=0,sy=0,dist=0,sp=26,slow=0,nf=0;
 if(matchMedia('(hover:hover)').matches&&!tinch)addEventListener('pointermove',e=>{mx=e.clientX/innerWidth-.5;my=e.clientY/innerHeight-.5},{passive:true});
 // s: {p, k: kirish 0–1, j: qo‘ng‘iroq jiringlashi 0–1, h: bosib turish 0–1, b: portlash 0–1}
 return{kadr(s,dt,now){
  const{p,k,j,h,b}=s,m=tor()?2:0;U.t.value=tinch?4:now;
  slow=mix(slow,dt,.05);if(++nf>90&&slow>.03&&dpr>.8){dpr*=.82;nf=0;size()}
  const vYol=p<2.45||(p>6&&p<10.05),vCert=p>=2.35&&p<4.6&&b<1,vSh=(p>4&&p<6.15)||p>=9.85;
  yol.visible=vYol;bosh.visible=vCert;shahar.visible=vSh;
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
   sun.position.copy(U.sunD.value).multiplyScalar(40);sun.color.copy(U.sunC.value);sun.intensity=2.1*U.sunS.value*li;hemi.intensity=.55*li;S.environmentIntensity=(.25+.75*U.sunS.value)*li;
   truck.position.y=tinch?0:Math.sin(now*9)*.006+Math.sin(now*2.1)*.01;aks.position.y=-truck.position.y;
   const zz=p<2.45&&k<1?js:1;
   faro.forEach(o=>{const f=C.position.z<-7?1:.25;o.material.opacity=f*zz*(dark<.03?1:Math.max(.0,Math.min(1,dark*3)));o.scale.setScalar(o.userData.s*(.8+.35*zz))});
   konus.forEach(o=>{o.material.uniforms.k.value=zz*Math.min(1,dark*2+.4*(1-k))*(C.position.z<-9?.55:1.3)});
   const tl=clamp(dark*1.6)*(p<2.45?ss(.3,1,k):1);glows.forEach(o=>{if(o.userData.k=='t')o.material.opacity=tl*.85});
   gl2.forEach((o,i)=>{const src=glows[i];if(src)o.material.opacity=src.material.opacity*.8});
   M.oq.color.set('#fff0d6').multiplyScalar(5*zz*Math.max(dark,1-k));M.am.color.set('#ff9a3c').multiplyScalar(2.4*tl);M.qi.color.set('#ff1c14').multiplyScalar(2.4*tl);
   const wr=-dist/.52;wheels.forEach(o=>o.rotation.x=wr);wh2.forEach(o=>o.rotation.x=wr);
   for(let i=0;i<N1;i++)for(const s of[0,1]){const z=40-((i*8-dist%8+8)%(N1*8));dum.position.set(-1.9+(s?9.35:-9.35),.4,z);dum.updateMatrix();post.setMatrixAt(i*2+s,dum.matrix);dum.position.set(-1.9+(s?9.3:-9.3),.95,z);dum.updateMatrix();refl.setMatrixAt(i*2+s,dum.matrix)}
   post.instanceMatrix.needsUpdate=refl.instanceMatrix.needsUpdate=true;
   const PZ=48,ny=ss(1.2,1.7,p)*dark;for(let i=0;i<NP;i++){const z=60-((i*PZ+(NP*PZ)-dist%(NP*PZ))%(NP*PZ));dum.position.set(9.6,4.5,z);dum.updateMatrix();pole.setMatrixAt(i,dum.matrix);dum.position.set(8.2,9,z);dum.updateMatrix();arm.setMatrixAt(i,dum.matrix);lamp[i].position.set(6.8,8.9,z);lamp[i].material.opacity=ny*.8}
   pole.instanceMatrix.needsUpdate=arm.instanceMatrix.needsUpdate=true;
   cars.forEach((c,i)=>{const z0=c.z;c.z+=dt*(sp+22);const zc=C.position.z-9;if(mashina&&z0<zc&&c.z>=zc&&k>=1&&dark>.4)mashina((C.position.x+6.9)*(C.position.z<-9?-1:1)>0?-.7:.7);if(c.z>70)c.z=-380-rnd()*120;c.a.forEach((o,q)=>{o.position.set(-7.6+q*1.4,.8,c.z);o.material.opacity=c.z>C.position.z-3?0:dark*ss(-400,-250,c.z)*(p<2.45?ss(.4,1,k):1)})});
  }else if(p<6.2){
   const z=m?14.2:9.2;pv.set(sx*1.4,-sy*.9,z);pl.set(0,m?-.25:0,0);
   const a=ss(2.45,2.95,p),fly=ss(0,1,b);
   cert.position.set(m?0:1.75,mix(-3.2,m?-.35:.2,a),mix(-3,0,a));cert.rotation.set(mix(-.9,-.1,a)+sy*.25,(m?.12:-.42)+Math.sin(U.t.value*.5)*.07+sx*.4,mix(.3,.05,a));ember.position.copy(cert.position);ember.rotation.copy(cert.rotation);
   if(m){cert.scale.setScalar(.8);ember.scale.setScalar(.8)}else{cert.scale.setScalar(.88);ember.scale.setScalar(.88)}
   cu.o.value=ss(2.4,2.75,p);cu.h.value=mix(h*.42,1.05,Math.pow(b,.8))+(h>0&&b<=0?.02:0);eu.b.value=b;
   if(!tinch&&h>0&&b<.5){const w=h*h*.05*(1-b);pv.x+=Math.sin(now*61)*w;pv.y+=Math.cos(now*53)*w}
   pv.z+=mix(-h*1.1,1.2*Math.sin(b*3.14),ss(0,.2,b));
   const i=ss(4.1,4.75,p);ju.i.value=i;ju.q.value=ss(5.05,5.4,p);ju.o.value=ss(4.05,4.4,p)*(1-ss(5.85,6.05,p));ju.m.value=0;
   jobs.position.set(0,m?-.55:0,mix(-3,0,i));if(p>4)pv.z+=ss(5.7,6.1,p)*-3;
   if(p>4){const g=m?0:-2.75*ss(4.3,4.8,p);pv.x+=g;pl.x+=g}
   su.o.value=0;
  }else{
   const e=ss(9.9,10.9,p),f=ss(10.6,12.6,p),an=(tinch?0:now*.02)+f*.35;
   const rr=mix(34,m?27:20,f),hh=mix(33,m?17:11,f);pv.set(Math.sin(an-.25)*rr+sx*3,mix(hh+5,hh,e)-sy*2,Math.cos(an-.25)*rr);pl.set(m?0:-5*(1-f*.4),0,m?2:0);
   C.fov=m?46:38;jobs.position.set(0,0,0);ju.m.value=Math.max(.0002,ss(9.95,10.9,p));ju.o.value=ss(9.85,10.1,p);su.o.value=ss(10.05,10.7,p);
  }
  C.position.copy(pv);C.lookAt(pl);C.updateProjectionMatrix();sky.position.copy(pv);R.render(S,C);
 }}
}
