// Şanlıurfa'nın insanları: sokakta gezen, oturan, sohbet eden, dükkânında duran siviller ve oyuncuların kendisi.
// Kemik hareketleri dokuda saklıdır; herkes model başına tek çizimle çizilir.
export async function halkKur(c){
const{T,scene,cam,W,D,H,G,oyun}=c,{me}=oyun;
const oku=async f=>{const r=await fetch(f);if(!r.ok)throw Error(f+' '+r.status);return r.arrayBuffer()};
const[hb,hu,hk]=await Promise.all([oku('halk.bin'),oku('halk-urfa.bin'),oku('kisi.bin')]);
const R=Math.random,sec=l=>l[R()*l.length|0],uz=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const don=(a,b,k)=>a+Math.atan2(Math.sin(b-a),Math.cos(b-a))*k;
// ---------- kalabalık çizici ----------
function kemikDoku(veri,w,h){const t=new T.DataTexture(veri,w,h,T.RGBAFormat,T.FloatType);t.minFilter=t.magFilter=T.NearestFilter;t.generateMipmaps=false;t.needsUpdate=true;return t}
const KAFA=`attribute vec4 kIx;attribute vec4 kAg;attribute vec4 yer;attribute vec3 ek;uniform sampler2D kemik;uniform vec2 kB;
mat4 kM(float i){float y=(ek.x+.5)/kB.y;vec4 a=texture2D(kemik,vec2((i*3.+.5)/kB.x,y)),b=texture2D(kemik,vec2((i*3.+1.5)/kB.x,y)),c=texture2D(kemik,vec2((i*3.+2.5)/kB.x,y));return mat4(a.x,b.x,c.x,0.,a.y,b.y,c.y,0.,a.z,b.z,c.z,0.,a.w,b.w,c.w,1.);}
mat4 kS(){mat4 m=kM(kIx.x)*kAg.x;if(kAg.y>.01)m+=kM(kIx.y)*kAg.y;if(kAg.z>.01)m+=kM(kIx.z)*kAg.z;if(kAg.w>.01)m+=kM(kIx.w)*kAg.w;return m;}
`;
const YER=`vec3 transformed=(kms*vec4(position,1.)).xyz*ek.y;{float cs=cos(yer.w),sn=sin(yer.w);transformed=vec3(transformed.x*cs+transformed.z*sn,transformed.y,transformed.z*cs-transformed.x*sn)+yer.xyz;}`;
function kalabalik(geo,doku,mat,cok,renkli,golge){
 const g=new T.InstancedBufferGeometry();for(const k in geo.attributes)g.setAttribute(k,geo.attributes[k]);g.setIndex(geo.index);
 const al=(n,b)=>{const a=new T.InstancedBufferAttribute(new Float32Array(cok*b),b);a.setUsage(T.DynamicDrawUsage);g.setAttribute(n,a);return a},yer=al('yer',4),ek=al('ek',3),ra=renkli&&al('ra',3),rb=renkli&&al('rb',3);
 const u={kemik:{value:doku},kB:{value:new T.Vector2(doku.image.width,doku.image.height)}};
 mat.onBeforeCompile=s=>{Object.assign(s.uniforms,u);let v=s.vertexShader.replace('#include <common>','#include <common>\n'+KAFA+(renkli?'attribute vec3 ra;attribute vec3 rb;attribute float bolge;vec3 ortuR(){float i=ek.z+.5;if(i>2.&&i<3.)return mix(vec3(.93,.92,.9),vec3(.09,.09,.1),step(.0,sin(position.x*95.)*sin((position.y+position.z*.6)*95.)));return i<1.?vec3(.3,.17,.58):i<2.?vec3(.9,.89,.86):i<4.?vec3(.55,.08,.14):i<5.?vec3(.1,.42,.46):i<6.?vec3(.07,.07,.08):i<7.?vec3(.72,.62,.48):vec3(.62,.3,.42);}attribute vec3 boya;varying vec3 vBoya;varying vec3 vDin;varying float vDokuma;':''))
  .replace('#include <beginnormal_vertex>','mat4 kms=kS();vec3 objectNormal=mat3(kms)*normal;{float cs=cos(yer.w),sn=sin(yer.w);objectNormal=vec3(objectNormal.x*cs+objectNormal.z*sn,objectNormal.y,objectNormal.z*cs-objectNormal.x*sn);}')
  .replace('#include <begin_vertex>',YER+(renkli?'vDin=position;vDokuma=step(.5,bolge);vBoya=boya*(bolge>2.5?ortuR():bolge>1.5?rb:bolge>.5?ra:vec3(1.));':''));
  s.vertexShader=v;if(renkli)s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vBoya;varying vec3 vDin;varying float vDokuma;').replace('#include <color_fragment>','{float d=1.-vDokuma+vDokuma*(.95+.05*sin(vDin.y*150.)*sin((vDin.x+vDin.z)*150.));diffuseColor.rgb*=vBoya*d;}')};
 mat.customProgramCacheKey=()=>'halk'+(renkli?1:0);
 const m=new T.Mesh(g,mat);m.frustumCulled=false;m.matrixAutoUpdate=false;m.castShadow=!!golge;m.receiveShadow=true;g.instanceCount=0;m.visible=false;G.add(m);
 if(golge){const d=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking});d.onBeforeCompile=s=>{Object.assign(s.uniforms,u);s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\n'+KAFA).replace('#include <begin_vertex>','mat4 kms=kS();'+YER)};m.customDepthMaterial=d}
 let n=0;return{m,bas(){n=0},koy(x,y,z,yaw,kare,olcek,A,B,o=0){if(n>=cok)return;yer.setXYZW(n,x,y,z,yaw);ek.setXYZ(n,kare,olcek,o);if(renkli){ra.setXYZ(n,A.r,A.g,A.b);rb.setXYZ(n,B.r,B.g,B.b)}n++},son(){g.instanceCount=n;m.visible=n>0;if(n){yer.needsUpdate=ek.needsUpdate=true;if(renkli)ra.needsUpdate=rb.needsUpdate=true}},get n(){return n}}}
// ---------- sivil modelleri ----------
const basl=b=>{const n=new DataView(b).getUint32(0,true);return[JSON.parse(new TextDecoder().decode(new Uint8Array(b,4,n))),4+n]},[HB,at0]=basl(hb),[HU,atU]=basl(hu),dokular=[];let at=at0;for(const[i,p]of HB.poz.entries()){const K=new Int16Array(hb,at,HB.n[i]*HB.kemik*12),kf=new Float32Array(K.length);at+=Math.ceil(K.byteLength/4)*4;for(let i=0;i<K.length;i++)kf[i]=K[i]/(i%4===3?8000:30000);dokular[p]=kemikDoku(kf,HB.kemik*3,HB.n[i])}
const SK=HB.kare,yap=(H_,b_,bas_)=>{at=bas_;return H_.m.map(o=>{const al=(C,m)=>{const a=new C(b_,at,m);at+=Math.ceil(a.byteLength/4)*4;return a},p=al(Uint16Array,o.v*3),P=new Float32Array(o.v*3);for(let i=0;i<P.length;i++)P[i]=p[i]*o.s+o.lo[i%3];
 const nb=al(Int8Array,o.v*4),cb=al(Uint8Array,o.v*4),ix=al(Uint8Array,o.v*4),wg=al(Uint8Array,o.v*4),near=al(Uint16Array,o.i),far=o.f?al(Uint16Array,o.f):null;const d=dokular[o.poz];
 const N=new Float32Array(o.v*3),C=new Float32Array(o.v*3),bl=new Float32Array(o.v);for(let i=0;i<o.v;i++){for(let k=0;k<3;k++){N[i*3+k]=nb[i*4+k]/127;C[i*3+k]=cb[i*4+k]/127}bl[i]=nb[i*4+3]}
 const geo=i=>{const g=new T.BufferGeometry();g.setAttribute('position',ps);g.setAttribute('normal',ns);g.setAttribute('boya',cs);g.setAttribute('bolge',bs);g.setAttribute('kIx',is);g.setAttribute('kAg',ws);g.setIndex(new T.BufferAttribute(i,1));return g},ps=new T.BufferAttribute(P,3),ns=new T.BufferAttribute(N,3),cs=new T.BufferAttribute(C,3),bs=new T.BufferAttribute(bl,1),is=new T.BufferAttribute(Float32Array.from(ix),4),ws=new T.BufferAttribute(wg,4,true);
 const mt=()=>new T.MeshPhongMaterial({shininess:4,specular:0x0c0c0c,emissive:0x0a0a0a});return far?[kalabalik(geo(near),d,mt(),18,true,true),kalabalik(geo(far),d,mt(),40,true,false)]:[kalabalik(geo(near),d,mt(),6,true,true)]})};
const sivilCiz=yap(HU,hu,atU),kisiAg=yap(...basl(hk).reduce((l,x,i)=>i?[l[0],hk,x]:[x],0));
// ---------- yol ağı: sokaklar ve patikalar ----------
const dug=[],kova=new Map(),kk=(x,z)=>Math.floor(x/8)*4096+Math.floor(z/8);
const dugEkle=(x,z,y,tur)=>{const i=dug.length;dug.push({x,z,k:[],tur});const q=kk(x,z);kova.has(q)?kova.get(q).push(i):kova.set(q,[i]);return i};
const bag=(a,b)=>{if(a===b||dug[a].k.some(q=>q[0]===b))return;const d=uz(dug[a],dug[b]);dug[a].k.push([b,d]);dug[b].k.push([a,d])};
const cizgi=(p,tur)=>{let e=-1,r=[];p.forEach(([x,z],i)=>{const s=dug[e];if(s&&Math.hypot(s.x-x,s.z-z)<2.5&&i<p.length-1)return;const j=dugEkle(x,z,0,tur);if(e>=0)bag(e,j);r.push(j);e=j});return r};
const sokak=[];
{const E=new Set(W.urfa.V.age);sokak[2]=[];W.urfa.ag.forEach((p,i)=>{const q=cizgi(p,E.has(i)?3:0);if(E.has(i))sokak[2].push(q)})} // Urfa yolları: 3 yayaların taş sokakları, ötekiler yalnız navigasyon
// Gölbaşı Parkı'nın gezi yolları
sokak[3]=W.urfa.site.gezi.map(p=>cizgi(p,4));
// kaldırımlar ve karşıya geçişler
const kald=W.urfa.V.yaya.map(p=>cizgi(p.filter(([x,z])=>{const q={x,z};oyun.temas(q,.35);return Math.hypot(q.x-x,q.z-z)<.05}),5)).filter(l=>l.length>1);sokak[4]=kald.filter(l=>dug[l[0]].z>=-700);sokak[5]=kald.filter(l=>dug[l[0]].z<-700);const gecit=W.urfa.V.zeb;

for(let i=0;i<dug.length;i++){const d=dug[i];for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++)for(const j of kova.get(kk(d.x+a*8,d.z+b*8))||[])if(j>i&&uz(d,dug[j])<6.5)bag(i,j)}
const yakin=(x,z,f)=>{let b=-1,bd=1e9;for(let i=0;i<dug.length;i++){if(f&&!f(dug[i],i))continue;const d=(dug[i].x-x)**2+(dug[i].z-z)**2;if(d<bd){bd=d;b=i}}return b};
function rota(a,b,ceza){ // A*
 const g=new Float32Array(dug.length).fill(1e9),e=new Int32Array(dug.length).fill(-1),bit=new Uint8Array(dug.length),y=[[0,a]];g[a]=0;const B=dug[b];
 while(y.length){let m=0;for(let i=1;i<y.length;i++)if(y[i][0]<y[m][0])m=i;const i=y[m][1];y[m]=y[y.length-1];y.pop();if(bit[i])continue;bit[i]=1;if(i===b)break;for(const[j,d]of dug[i].k){const q=g[i]+d*(ceza?ceza(dug[j],j):1);if(q<g[j]){g[j]=q;e[j]=i;y.push([q+uz(dug[j],B),j])}}}
 if(e[b]<0&&a!==b)return null;const r=[];for(let i=b;i>=0;i=e[i])r.push(i);return r.reverse()}
for(const[x,z,a,w]of gecit){const e=[-1,1].map(s=>yakin(x+Math.cos(a)*(w/2+1.6)*s,z-Math.sin(a)*(w/2+1.6)*s,q=>q.tur===5));if(uz(dug[e[0]],dug[e[1]])<w+12)bag(e[0],e[1])}
for(const l of kald)for(const u of[l[0],l[l.length-1]]){let b=-1,bd=60;for(let i=0;i<dug.length;i++){const q=dug[i];if(q.tur!==5||l.includes(i))continue;const d=uz(q,dug[u]);if(d<bd){bd=d;b=i}}if(b>=0)bag(u,b)} // köşelerde karşı kaldırıma
const otur_=p=>{p.y=Math.max(H(p.x,p.z),-1.9)};
const kald_=t=>t>4?5:t+1; // Karaköprü'nün kaldırımları da 5. türdendir
const boy=y=>{const q=[0];for(let i=1;i<y.length;i++)q.push(q[i-1]+uz(dug[y[i-1]],dug[y[i]]));return q};
function yolKoy(e,y){e.yol=y;e.q=boy(y);e.s=0;e.L=e.q[e.q.length-1]}
const nokta=(e,s)=>{s=Math.max(0,Math.min(e.L,s));let a=0,b=e.q.length-1;while(b-a>1){const m=a+b>>1;e.q[m]<=s?a=m:b=m}const p=dug[e.yol[a]],r=dug[e.yol[b]]||p,k=(s-e.q[a])/((e.q[b]-e.q[a])||1);return{x:p.x+(r.x-p.x)*k,z:p.z+(r.z-p.z)*k,a:Math.atan2(r.x-p.x,r.z-p.z)}};
// ---------- siviller: günlük giysili, puşili şalvarlı, uzun elbiseli, fistanlı ----------
const renk=h=>new T.Color(h);
const siv=[];
const EVL=[];EVL[2]=EVL[3]={ev:W.urfa.V.ev.map(e=>[e[0],e[1],e[3],e[4],e[2]])};for(const t of[4,5])EVL[t]={ev:W.urfa.V.apt.filter(e=>(e[1]<-700)===(t===5)&&e[6]!==5).map(e=>[e[0],e[1],e[3],e[4],e[2]])};
{const U=l=>l.map(renk),MR=[[U([0xc9ced4,0x5a6e86,0x8a8d90,0x37424e,0xd8cdb8,0x6f3a34]),U([0x1a2438,0x24262a,0x4a4438,0x33405a])],[U([0x1c1c1e,0x3a3228,0x2a3040,0x4a3a2c]),U([0x57503f,0x33302c,0x6a6250,0x2b3038])],[U([0x3a4a5e,0x4a3a44,0x5a5a50,0x2f3a34,0x6a5648,0x22262e]),U([0x222222])],[U([0x8a1236,0x4a1f7a,0x0f5a5e,0xa8641a,0x1f3f86,0x8a2a6a]),U([0x1a0f30,0x3a0a14,0x0c2a26,0x101010])]],OR=[[0],[0,0,1,2,2,0],[1,6,5,3,7,4],[1,0,7,1,4]],yr=t=>R()<.5?(R()<.55?1:0):(R()<.5?3:2);
 const ek_=(t,is,m,o={})=>siv.push({t,m,or:sec(OR[m]),is,x:0,y:0,z:0,r:0,v:0,faz:R(),kare:'dur',A:sec(MR[m][0]),B:sec(MR[m][1]),olcek:.95+R()*.09,yan:(R()<.5?-1:1)*(.7+R()*1.1),korku:0,...o});
 for(let i=0;i<40;i++)ek_(2,'gezen',yr());for(let i=0;i<14;i++)ek_(3,'gezen',yr());for(let i=0;i<64;i++)ek_(4,'gezen',R()<.8?(R()<.58?0:2):yr(),{yan:(R()<.5?-1:1)*(.15+R()*.6)});for(let i=0;i<66;i++)ek_(5,'gezen',R()<.85?(R()<.55?0:2):yr(),{yan:(R()<.5?-1:1)*(.15+R()*.6)});
 {const K_=W.urfa.eski.KK;K_.oturak.forEach((q,i)=>{if(q.h||(i*7)%10<4)ek_(5,'oturan',i%5===0?3:i%3===0?2:i%4===1?1:0,{px:q.x,pz:q.z,pr:q.r,kalir:true,oy:-.1})});for(const[x,z,a,tek]of K_.ayakta)for(let i=0;i<(tek?1:2);i++)ek_(5,'sohbet',tek?0:[0,2,0,3,1][(x+i*3|0)%5],{px:x+(tek?0:Math.sin(a+i*3.14)*.72),pz:z+(tek?0:Math.cos(a+i*3.14)*.72),pr:a+(1-i)*3.14159,kon:i,kalir:!tek})}
 // Gümrük Hanı'nda çay içenler, çarşıda satıcılar, avluda ve hanın kapısında sohbet edenler
 W.urfa.eski.oturak.forEach((q,i)=>{if((i*7)%10<6)ek_(2,'oturan',(i*3)%5<3?1:0,{px:q.x,pz:q.z,pr:q.r,kalir:true,oy:-.13})});
 W.urfa.eski.satici.forEach((q,i)=>ek_(2,'satici',i%3?1:0,{px:q.x,pz:q.z,pr:q.r,kalir:true}));
 for(const[x,z,a,p]of[[1287.5,-8,.4,[1,0]],[1300,-2,1.6,[2,3]],[1319.4,97,0,[1,1]],[1276,127,1,[3,2]],[1240,36.6,.3,[1,0]],[1322,206,.8,[3,3]]])p.forEach((m,i)=>ek_(2,'sohbet',m,{px:x+Math.sin(a+i*3.14)*.72,pz:z+Math.cos(a+i*3.14)*.72,pr:a+(1-i)*3.14159,kon:i,kalir:true}))}
function gez(s){const a=s.dg??yakin(s.x,s.z,q=>q.tur===kald_(s.t));let b;for(let i=0;i<8;i++){b=sec(sec(sokak[s.t]));if(uz(dug[a],dug[b])>30)break}const y=rota(a,b,q=>q.tur===kald_(s.t)?1:9);if(y&&y.length>1){yolKoy(s,y)}else s.yol=null}
function sivBasla(s,ilk){s.korku=0;s.bekle=0;if(ilk&&uykuda(s)){eve(s);s.x=s.kapi.x;s.z=s.kapi.z;s.durum='ev';otur_(s);return}s.kare='dur';s.kos=0;if(s.px!=null){s.x=s.px;s.z=s.pz;s.r=s.pr;s.durum='is'}else{s.dg=sec(sec(sokak[s.t]));s.x=dug[s.dg].x;s.z=dug[s.dg].z;gez(s);if(s.yol)s.s=R()*s.L;s.durum='gez';if(s.yol){const q=nokta(s,s.s);s.x=q.x+Math.cos(q.a)*s.yan;s.z=q.z-Math.sin(q.a)*s.yan;s.r=q.a}}otur_(s)}
siv.forEach((s,i)=>{s.sr=i*7+3;s.uy=(i*.618)%1*1.5});for(const t of[2,4,5]){let n=0;for(const s of siv)if(s.t===t&&(s.is==='isinan'||s.is==='gezen'&&n++<(t>2?18:9)))s.kalir=true}
let sivK=0;
// gece: çoğu evine girer, sabah kapısından çıkıp işine döner; şehir başına birkaç kişi dışarıda kalır
function eve(s){const E=EVL[s.t].ev,e=s.ev??=E[s.sr%E.length],kx=e[0]+Math.sin(e[4])*(e[3]/2+.9),kz=e[1]+Math.cos(e[4])*(e[3]/2+.9);s.kapi={x:kx,z:kz};const y=rota(yakin(s.x,s.z,q=>q.tur===kald_(s.t)),yakin(kx,kz,q=>q.tur===kald_(s.t)),q=>q.tur===kald_(s.t)?1:9);if(y&&y.length>1)yolKoy(s,y);else s.yol=null;s.durum='eve';s.bekle=0}
const uykuda=s=>{if(s.kalir||!W.gun)return false;const h=(W.gun.saat+12)%24;return h>8.3+s.uy&&h<17.9+s.uy*.8};
function cik(s,yolda){if(!yolda){s.x=s.kapi.x;s.z=s.kapi.z}s.durum='gez';s.korku=0;if(s.px!=null){s.yol=rota(yakin(s.x,s.z,q=>q.tur===kald_(s.t)),yakin(s.px,s.pz,q=>q.tur===kald_(s.t)));if(s.yol&&s.yol.length>1)yolKoy(s,s.yol);else s.yol=null;s.durum='don'}else{s.dg=yakin(s.x,s.z,q=>q.tur===kald_(s.t));gez(s);s.durum='gez'}otur_(s)}
function sivil(s,dt){
 if(s.durum==='ev'){s.v=0;if(!uykuda(s))cik(s);return}
 if((s.durum==='is'||s.durum==='gez'||s.durum==='don')&&uykuda(s))eve(s);else if(s.durum==='eve'&&!uykuda(s))cik(s,true);
 if(s.durum==='is'){s.v=0;s.kare=s.is==='oturan'?'otur':s.is==='sohbet'?(((sivK*.12+s.faz*.2|0)+s.kon)%2?'konus':'dur'):s.is==='satici'?((sivK*.1+s.faz*3|0)%3?'dur':'konus'):'dur';s.r=don(s.r,s.pr,Math.min(1,dt*3));return}
 // gezen ya da işine dönen
 {const a=me.x-s.x,b=me.z-s.z,d=Math.hypot(a,b);if(d<1.5&&(a*Math.sin(s.r)+b*Math.cos(s.r))>d*.4){s.kare='dur';s.v=0;return}} // önünde oyuncu varsa durur
 if(s.bekle>0){s.bekle-=dt;s.kare='dur';s.v=0;return}
 let x,z,v=2.05;if(s.yol&&s.s<s.L){s.s+=v*dt;const q=nokta(s,s.s);x=q.x+Math.cos(q.a)*s.yan;z=q.z-Math.sin(q.a)*s.yan}else if(s.durum==='eve'){x=s.kapi.x;z=s.kapi.z;if(Math.hypot(x-s.x,z-s.z)<.5){s.durum='ev';return}}else if(s.durum==='don'){x=s.px;z=s.pz;if(Math.hypot(x-s.x,z-s.z)<.3){s.x=x;s.z=z;s.durum='is';otur_(s);return}}
 else{s.dg=s.yol?s.yol[s.yol.length-1]:null;s.bekle=1+R()*7;gez(s);return}
 const dx=x-s.x,dz=z-s.z,d=Math.hypot(dx,dz);if(d>2.2&&s.yol&&s.s<s.L)s.s-=v*dt;const m=Math.min(d,v*1.25*dt);if(d>.02){s.x+=dx/d*m;s.z+=dz/d*m;s.r=don(s.r,Math.atan2(dx,dz),Math.min(1,dt*6))}s.kare='yuru';s.v=v;otur_(s)}
// ---------- çizim ----------
const tum=[...sivilCiz.flat(),...kisiAg.flat()],yn=new T.Vector3();
// oyuncunun seçtiği kişi: kisi.bin'deki dört ayrıntılı model
const BYZ=renk(0xffffff);
function kisiCiz(o,dt,p0){const ag=(kisiAg[o.k]||kisiAg[0])[0];o.iz.v+=(o.v-o.iz.v)*Math.min(1,dt*12);const v=o.iz.v,ad=o.hava?'kos':v>4.7?'kos':v>.35?'yuru':'dur',[b,n]=SK[ad];if(!o.hava)o.iz.f=(o.iz.f+dt*(ad==='kos'?v/4.6:ad==='yuru'?v/2.5:.22))%1;const d=Math.hypot(o.x-p0.x,o.z-p0.z);if(d<Math.min(400,scene.fog.far))ag.koy(o.x,o.y,o.z,o.r,b+((o.hava?.32:o.iz.f)*n|0),1,BYZ,BYZ,0)}
function ciz(dt){for(const k of tum)k.bas();cam.getWorldDirection(yn);const z=cam.fov<30?.32:1,p0=cam.position,sis=scene.fog.far;
 for(const o of oyun.kisiler())kisiCiz(o,dt,p0);
 const gorunur=(p,d)=>{if(d<9)return true;const dx=p.x-p0.x,dz=p.z-p0.z;return(dx*yn.x+dz*yn.z)>-6||d<26};
 for(const s of siv){if(s.durum==='ev')continue;s.faz=(s.faz+dt*(s.kare==='yuru'?s.v/2.5:s.kare==='konus'?.3:.22))%1;const d=Math.hypot(s.x-p0.x,s.z-p0.z);if(d>Math.min(170,sis)||!gorunur(s,d))continue;const[b,n]=SK[s.kare],c_=sivilCiz[s.m];c_[d*z<13&&c_[0].n<9?0:1].koy(s.x,s.y+(s.kare==='otur'?s.oy||0:0),s.z,s.r,b+(s.faz*n|0),s.olcek,s.A,s.B,s.or)}
 for(const k of tum)k.son()}
let sira=0;
function sifirla(){for(const s of siv)sivBasla(s,true)}
function step(dt){sivK+=dt;sira=(sira+1)%6;
 for(let i=0;i<siv.length;i++){const s=siv[i];s.bk=(s.bk||0)+dt;if((Math.abs(s.z-me.z)>420||Math.abs(s.x-me.x)>420)&&i%6!==sira)continue;sivil(s,Math.min(s.bk,.4));s.bk=0}
 ciz(dt)}
return{temizle(){},parlak:tum.map(k=>k.m.material),S:[],siv,step,sifirla,ciz,dug,rota,tum,olc(){const a=performance.now();for(let i=0;i<30;i++)step(.016);return(performance.now()-a)/30}}}
