// AÇIK DÜNYA'da gün akışı: 24 dakikada bir gün (oyunun 1 saati = 1 dakika). Güneş, ay, yıldız, lambalar, farlar.
export function gunKur(c){
const{T,scene,cam,G,W,H,hemi,sun,rim,vmIsik,gokU,uzakU,MAT,lambalar,atesler,softTex,lantern,dusen,duman,oyun}=c;
const sm=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t)},ls=(a,b,t)=>a+(b-a)*t,C=h=>new T.Color(h),yon=new T.Vector3(20,35,10).normalize(),k0=C(0),V=T.Vector3;
const S={saat:8,g:1,gece:0,lamba:0,safak:0,par:1,yon,arac:null,tur:'gun'};
const DOG=6.5,BAT=20.5,yay=u=>new V(Math.cos(u*Math.PI),Math.sin(u*Math.PI)*.96,.36);
let sonYon=-9;
function saatKoy(s){S.saat=s;const el=Math.sin(Math.PI*(s-DOG)/(BAT-DOG));S.el=el;
 S.g=sm(-.26,.3,el);S.gece=sm(.04,.3,-el);S.lamba=1-sm(.03,.17,el);S.safak=Math.exp(-(((el-.03)/.17)**2));S.par=ls(.3,1,S.g);
 const gu=(s-DOG)/(BAT-DOG),au=((s-BAT+24)%24)/(24-(BAT-DOG));const gy=yay(gu),ay=yay(Math.min(1,au));gokU.gunes.value.copy(gy).normalize();gokU.ay.value.copy(ay).normalize();
 // gölge titremesin diye ışık yönü 2 saniyede bir yenilenir
 const gunes=el>-.06,q=Math.floor(s*30)+(gunes?0:1e4);if(q!==sonYon){sonYon=q;const v=gunes?gy:ay;yon.set(v.x,Math.max(.24,v.y),v.z).normalize()}
 S.gunes=gunes}
// ---------- lambalar: parlama, yerdeki ışık halkası ----------
const nokta=(l,boy,renk)=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(l.flatMap(p=>[p.x,p.y,p.z]),3));const m=new T.Points(g,new T.PointsMaterial({color:renk,size:boy,map:softTex,transparent:true,opacity:0,depthWrite:false,blending:T.AdditiveBlending,fog:false}));m.frustumCulled=false;m.visible=false;G.add(m);return m};
const hale=nokta(lambalar,3.6,0xffb45a),hale2=nokta(lambalar,1.3,0xfff0c8);
// yerin rengini koruyarak aydınlatır: sonuç = zemin × (1 + ışık)
const havuz=(()=>{const p=[],u=[],id=[],N=6;for(const l of[...lambalar,...atesler]){const r=l.ates?11:7.5,b=p.length/3;for(let j=0;j<=N;j++)for(let i=0;i<=N;i++){const x=l.x+(i/N*2-1)*r,z=l.z+(j/N*2-1)*r;p.push(x,H(x,z)+.09,z);u.push(i/N,j/N)}for(let j=0;j<N;j++)for(let i=0;i<N;i++){const a=b+j*(N+1)+i;id.push(a,a+N+1,a+1,a+1,a+N+1,a+N+2)}}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(u,2));g.setIndex(id);
 const m=new T.Mesh(g,new T.ShaderMaterial({uniforms:{k:{value:0},r:{value:C(0xffc27a)}},transparent:true,depthWrite:false,blending:T.CustomBlending,blendEquation:T.AddEquation,blendSrc:T.DstColorFactor,blendDst:T.OneFactor,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-4,
  vertexShader:'varying vec2 u;varying float uz;void main(){u=uv*2.-1.;vec4 q=modelViewMatrix*vec4(position,1.);uz=-q.z;gl_Position=projectionMatrix*q;}',fragmentShader:'uniform float k;uniform vec3 r;varying vec2 u;varying float uz;void main(){float a=max(0.,1.-dot(u,u));gl_FragColor=vec4(r*a*a*k*(1.-smoothstep(130.,260.,uz)),1.);}'}));m.frustumCulled=false;m.visible=false;m.renderOrder=1;G.add(m);return m})();
// ---------- gerçek ışıklar: oyuncuya en yakın iki lamba ve sürülen aracın farı ----------
const el2=new T.PointLight(0xffc27a,0,19);G.add(el2);const far=new T.SpotLight(0xfff0d2,0,100,.62,.9,1);G.add(far,far.target);
const tasi=[{i:lantern,h:null,k:0},{i:el2,h:null,k:0}],hep=[...lambalar,...atesler];lantern.distance=19;let secT=0,tt=0;
function isiklar(dt){tt+=dt;const me=oyun.me;if((secT-=dt)<=0){secT=.3;const l=hep.map(p=>[(p.x-me.x)**2+(p.z-me.z)**2,p]).filter(q=>q[0]<900).sort((a,b)=>a[0]-b[0]).slice(0,2).map(q=>q[1]);
  for(const t of tasi)t.ist=l.includes(t.h);for(const p of l)if(!tasi.some(t=>t.h===p||t.yeni===p)){const t=tasi.find(t=>!t.ist&&!t.yeni);if(t)t.yeni=p}
  // lamba altında, ateş başında ya da farı açık araçta olan gece de uzaktan görünür
  for(const o of oyun.insanlar())o.isikli=S.lamba<.3||hep.some(p=>(p.x-o.x)**2+(p.z-o.z)**2<(p.ates?120:70))||!!S.arac?.L.some(a=>a.surucu===o.uid&&o.uid||a===S.arac.ben&&o===me)}
 for(const t of tasi){if(!t.ist){t.k-=dt*3.5;if(t.k<=0){t.k=0;t.h=t.yeni||null;t.yeni=null;if(t.h)t.ist=true}}else t.k=Math.min(1,t.k+dt*3.5);const p=t.h;if(!p){t.i.intensity=0;continue}t.i.position.set(p.x,p.ates?p.y+1.6:p.y-.35,p.z);t.i.color.setHex(p.ates?0xff8a3c:0xffc27a);t.i.intensity=t.k*S.lamba*(p.ates?1.5+Math.sin(tt*11)*.14+Math.sin(tt*17.3)*.1:1.25)}}
// ---------- araç farları ----------
const spr=(r,o)=>new T.SpriteMaterial({map:softTex,color:r,transparent:true,opacity:o,depthWrite:false,blending:T.AdditiveBlending,fog:false}),fm=spr(0xf2f6ff,.9),sm_=spr(0xff2a10,.7),fren=spr(0xff3a1a,1);
const u1=new V();function farlar(){const A=S.arac;if(!A){far.intensity=0;return}const ac=S.lamba>.25,v=S.lamba;fm.opacity=.85*v;sm_.opacity=.65*v;let benim=null;
 for(const a of A.L){if(!a.farlar){a.farlar=[[.8,1.25,2.52],[-.8,1.25,2.52],[.86,1.28,-2.5],[-.86,1.28,-2.5]].map(([x,y,z],i)=>{const s=new T.Sprite(i<2?fm:sm_);s.position.set(x,y,z);s.scale.setScalar(i<2?1.05:.6);a.kok.add(s);return s})}
  const dolu=a===A.ben||a.surucu,b=a===A.ben&&a.frende;a.farlar.forEach((s,i)=>{s.visible=!!dolu&&(ac||i>1&&!!b);if(i>1){s.material=b?fren:sm_;s.scale.setScalar(b?1:.6)}});if(a===A.ben)benim=a;else if(!benim&&dolu&&Math.hypot(a.x-oyun.me.x,a.z-oyun.me.z)<120)benim=a}
 if(!benim||!ac){far.intensity=0;return}const a=benim,s=Math.sin(a.r),q=Math.cos(a.r),y=a.y+2.1;far.position.set(a.x+s*3.7,y,a.z+q*3.7);u1.set(0,-.3,1).applyEuler(a.kok.rotation);far.target.position.set(far.position.x+u1.x*20,y+u1.y*20,far.position.z+u1.z*20);far.target.updateMatrixWorld();far.intensity=2.9*v}
// ---------- renkler: W.hava gündüz değerlerini koyduktan sonra çağrılır ----------
const F=C(0),gokGece=C(0x070d20),ufukGece=C(0x1b2a48),turuncu=C(0xf0a06a),mor=C(0x39457e),gsF=C(0xdcecff),gsY=C(0x8a7350),ayG=C(0x7f9ede),ayY=C(0x35405c),ayR=C(0xa9c0ff),sicak=C(0xff9448),rimR=C(0xbcd4ff),emi=[];
c.emisyon(m=>emi.push([m,m.emissive.clone()]));
function step(dt){const g=S.g,sf=S.safak,gg=sm(-.3,.12,S.el),f=scene.fog.color;
 f.lerp(turuncu,sf*.5).lerp(ufukGece,1-gg);scene.background.copy(f);gokU.ufuk.value.copy(f);gokU.ust.value.lerp(mor,sf*.6).lerp(gokGece,1-gg);
 gokU.gece.value=S.gece;gokU.safak.value=sf;gokU.t.value=(gokU.t.value+dt)%1000;gokU.kut.value=S.gece*(1-sm(-330,160,cam.position.z))*(1-(W.kq||0));W.urfa.levhaM.emissive.setScalar(.12+.3*S.gece);W.urfa.site.gece(S.gece);W.urfa.nevali.gece(S.gece);W.urfa.eski.gece(S.gece,S.lamba);
 const h0=hemi.intensity,s0=sun.intensity,ks=W.kars;hemi.intensity=ls(ls(.52,.38,ks),h0,g)+.1*(1-sm(.0,.3,Math.abs(S.el)));hemi.color.copy(ayG).lerp(gsF,g);hemi.groundColor.copy(ayY).lerp(gsY,g);
 if(S.gunes){sun.intensity=s0*sm(-.04,.26,S.el)*(1+sf*.25);sun.color.lerp(sicak,sf*.75)}else{sun.intensity=.4*sm(.1,.3,-S.el);sun.color.copy(ayR)}
 rim.intensity*=ls(.35,1,g);rim.color.copy(ayR).lerp(rimR,g);
 uzakU.gr.value.copy(ayG).multiplyScalar(.46).lerp(k0.setRGB(1,1,1),g).lerp(turuncu,sf*.25);
 for(const[m,e]of emi)m.emissive.copy(e).multiplyScalar(S.par);
 MAT.detay.emissive.setScalar(S.lamba);MAT.lamba.color.setHex(0x8d9094).lerp(k0.setRGB(1,1,1),S.lamba);MAT.akar.color.setScalar(ls(.42,1,g));dusen.material.color.setScalar(S.par);duman.material.color.setHex(0xd8dce2).multiplyScalar(S.par);c.kar?.()?.material.color.setScalar(ls(.5,1,g));
 for(const[l,i]of vmIsik)l.intensity=i*ls(.42,1,g);
 const L=S.lamba;hale.visible=hale2.visible=havuz.visible=L>.01;hale.material.opacity=L*.5;hale2.material.opacity=L*.8;havuz.material.uniforms.k.value=L*1;
 S.arac?.ayna(S.par);isiklar(dt);farlar()}
// başka haritaya geçince ışıklar gündüz hâline döner
function birak(){hemi.color.copy(gsF);hemi.groundColor.copy(gsY);rim.color.copy(rimR);lantern.intensity=0;lantern.distance=18;lantern.color.setHex(0xffd9a0);for(const[l,i]of vmIsik)l.intensity=i;for(const[m,e]of emi)m.emissive.copy(e)}
saatKoy(8);return Object.assign(S,{saatKoy,step,birak,hep,far,
 // asker görüşü: gece karanlıkta kalan oyuncu ancak yakından seçilir
 gorus:o=>o.isikli||o.gurultu>0?1:1+S.gece*.9,geceMi:s=>s>=21||s<6})}
