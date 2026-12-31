// AÇIK DÜNYA yaşamı: her ülkede 40 asker (nöbetçi, devriye, operasyon birliği) ve günlük hayatını süren siviller.
// Oyuncuya en yakın askerler tam modelle çizilir; ötekiler kemik hareketleri dokuda saklı, tek seferde çizilen kalabalıktır.
export async function halkKur(c){
const{T,scene,cam,W,D,H,G,oyun}=c,{me,others,TEAMS,HPMAX,DMG}=oyun;
const oku=async f=>{const r=await fetch(f);if(!r.ok)throw Error(f+' '+r.status);return r.arrayBuffer()};
const[hb,ub,govde,hu]=await Promise.all([oku('halk.bin'),oku('asker-uzak.bin'),oyun.govdeAl(),oku('halk-urfa.bin')]);
const sf=(a,b,v)=>{v=Math.max(0,Math.min(1,(v-a)/(b-a)));return v*v*(3-2*v)},R=Math.random,sec=l=>l[R()*l.length|0],uz=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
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
 mat.onBeforeCompile=s=>{Object.assign(s.uniforms,u);let v=s.vertexShader.replace('#include <common>','#include <common>\n'+KAFA+(renkli?'attribute vec3 ra;attribute vec3 rb;attribute float bolge;vec3 ortuR(){float i=ek.z+.5;if(i>2.&&i<3.)return mix(vec3(.93,.92,.9),vec3(.09,.09,.1),step(.0,sin(position.x*95.)*sin((position.y+position.z*.6)*95.)));return i<1.?vec3(.3,.17,.58):i<2.?vec3(.9,.89,.86):i<4.?vec3(.55,.08,.14):i<5.?vec3(.1,.42,.46):i<6.?vec3(.07,.07,.08):i<7.?vec3(.72,.62,.48):vec3(.62,.3,.42);}attribute vec3 boya;varying vec3 vBoya;varying vec3 vDin;':''))
  .replace('#include <beginnormal_vertex>','mat4 kms=kS();vec3 objectNormal=mat3(kms)*normal;{float cs=cos(yer.w),sn=sin(yer.w);objectNormal=vec3(objectNormal.x*cs+objectNormal.z*sn,objectNormal.y,objectNormal.z*cs-objectNormal.x*sn);}')
  .replace('#include <begin_vertex>',YER+(renkli?'vDin=position;vBoya=boya*(bolge>2.5?ortuR():bolge>1.5?rb:bolge>.5?ra:vec3(1.));':''));
  s.vertexShader=v;if(renkli)s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vBoya;varying vec3 vDin;').replace('#include <color_fragment>','{float d=.95+.05*sin(vDin.y*150.)*sin((vDin.x+vDin.z)*150.);diffuseColor.rgb*=vBoya*d;}')};
 mat.customProgramCacheKey=()=>'halk'+(renkli?1:0);
 const m=new T.Mesh(g,mat);m.frustumCulled=false;m.matrixAutoUpdate=false;m.castShadow=!!golge;m.receiveShadow=true;g.instanceCount=0;m.visible=false;G.add(m);
 if(golge){const d=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking});d.onBeforeCompile=s=>{Object.assign(s.uniforms,u);s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\n'+KAFA).replace('#include <begin_vertex>','mat4 kms=kS();'+YER)};m.customDepthMaterial=d}
 let n=0;return{m,bas(){n=0},koy(x,y,z,yaw,kare,olcek,A,B,o=0){if(n>=cok)return;yer.setXYZW(n,x,y,z,yaw);ek.setXYZ(n,kare,olcek,o);if(renkli){ra.setXYZ(n,A.r,A.g,A.b);rb.setXYZ(n,B.r,B.g,B.b)}n++},son(){g.instanceCount=n;m.visible=n>0;if(n){yer.needsUpdate=ek.needsUpdate=true;if(renkli)ra.needsUpdate=rb.needsUpdate=true}},get n(){return n}}}
// ---------- sivil modelleri ----------
const basl=b=>{const n=new DataView(b).getUint32(0,true);return[JSON.parse(new TextDecoder().decode(new Uint8Array(b,4,n))),4+n]},[HB,at0]=basl(hb),[HU,atU]=basl(hu),dokular=[];let at=at0,tampon=hb;
const SK=HB.kare,sivilCiz=[...HB.m,...HU.m].map((o,mi)=>{if(o===HU.m[0]){tampon=hu;at=atU}const al=(C,m)=>{const a=new C(tampon,at,m);at+=Math.ceil(a.byteLength/4)*4;return a},p=al(Uint16Array,o.v*3),P=new Float32Array(o.v*3);for(let i=0;i<P.length;i++)P[i]=p[i]*o.s+o.lo[i%3];
 const nb=al(Int8Array,o.v*4),cb=al(Uint8Array,o.v*4),ix=al(Uint8Array,o.v*4),wg=al(Uint8Array,o.v*4),near=al(Uint16Array,o.i),far=al(Uint16Array,o.f);let d;if(o.poz==null){const K=al(Int16Array,o.kare*HB.kemik*12),kf=new Float32Array(K.length);for(let i=0;i<K.length;i++)kf[i]=K[i]/(i%4===3?8000:30000);dokular[mi]=d=kemikDoku(kf,HB.kemik*3,o.kare)}else d=dokular[o.poz];
 const N=new Float32Array(o.v*3),C=new Float32Array(o.v*3),bl=new Float32Array(o.v);for(let i=0;i<o.v;i++){for(let k=0;k<3;k++){N[i*3+k]=nb[i*4+k]/127;C[i*3+k]=cb[i*4+k]/127}bl[i]=nb[i*4+3]}
 const geo=i=>{const g=new T.BufferGeometry();g.setAttribute('position',ps);g.setAttribute('normal',ns);g.setAttribute('boya',cs);g.setAttribute('bolge',bs);g.setAttribute('kIx',is);g.setAttribute('kAg',ws);g.setIndex(new T.BufferAttribute(i,1));return g},ps=new T.BufferAttribute(P,3),ns=new T.BufferAttribute(N,3),cs=new T.BufferAttribute(C,3),bs=new T.BufferAttribute(bl,1),is=new T.BufferAttribute(Float32Array.from(ix),4),ws=new T.BufferAttribute(wg,4,true);
 const mt=()=>new T.MeshPhongMaterial({shininess:4,specular:0x0c0c0c,emissive:0x0a0a0a});return[kalabalik(geo(near),d,mt(),o.poz==null?14:16,true,true),kalabalik(geo(far),d,mt(),o.poz==null?24:40,true,false)]});
// ---------- uzaktaki askerler: hareketler oyunun kendi asker modelinden kaydedilir ----------
const AK={};let askerCiz=null;
{const man=oyun.stickman(0,'',0);for(let i=0;i<200&&!man.skin;i++)await new Promise(r=>setTimeout(r,50));if(!man.skin)throw Error('asker modeli');
 let sm;man.skin.holder.traverse(o=>{if(o.isSkinnedMesh)sm=o});const nk=sm.skeleton.bones.length,GW=(nk+1)*3,kareler=[],m=new T.Matrix4(),ters=new T.Matrix4(),kok=man.root;
 const cek=()=>{kok.updateMatrixWorld(true);ters.copy(kok.matrixWorld).invert();const f=new Float32Array(GW*4),yaz=(i)=>{const e=m.elements;for(let r=0;r<3;r++)for(let k=0;k<4;k++)f[(i*3+r)*4+k]=e[k*4+r]};sm.skeleton.bones.forEach((b,i)=>{m.multiplyMatrices(b.matrixWorld,sm.skeleton.boneInverses[i]).premultiply(ters);yaz(i)});m.copy(man.gun.matrixWorld).premultiply(ters);yaz(nk);kareler.push(f)};
 const adim=(n,dt,v)=>{for(let i=0;i<n;i++){man.skin.ucycle=man.skin.cycle;kok.position.z+=v*dt;oyun.animate(man,dt,false)}},kayit=(ad,f)=>{const b=kareler.length;f();AK[ad]=[b,kareler.length-b]};
 kok.position.set(0,0,0);kok.rotation.y=0;adim(20,.05,0);kayit('dur',()=>{for(let i=0;i<16;i++){adim(1,.16,0);cek()}});
 for(const[ad,v,adimBoyu,n]of[['yuru',2.6,2.3,24],['kos',6,4.6,20]]){adim(40,.05,v);const s=2.3+(4.6-2.3)*sf(0,1,(v-4.3)/1.4);kayit(ad,()=>{for(let i=0;i<n;i++){cek();adim(1,s/v/n,v)}})}
 adim(30,.05,0);man.act='ates';man.t=9;adim(12,.05,0);kayit('nisan',cek);man.stance=1;man.t=9;adim(20,.05,0);kayit('comel',cek);man.stance=0;man.act='';man.t=0;man.ko=2;adim(40,.05,0);kayit('yat',cek);man.ko=0;
 const V=new Float32Array(GW*4*kareler.length);kareler.forEach((f,i)=>V.set(f,i*GW*4));const d=kemikDoku(V,GW,kareler.length);
 // tüfek tek parça olarak modele eklenir
 const go=govde.g,gn=go.attributes,Nv=gn.position.count,ep=[],en=[],ei=[],v=new T.Vector3(),nm=new T.Matrix3(),gt=new T.Matrix4().copy(man.gun.matrixWorld).invert();
 man.gun.traverse(o=>{if(!o.isMesh)return;m.multiplyMatrices(gt,o.matrixWorld);nm.getNormalMatrix(m);const q=o.geometry,b=ep.length/3;for(let i=0;i<q.attributes.position.count;i++){v.fromBufferAttribute(q.attributes.position,i).applyMatrix4(m);ep.push(v.x,v.y,v.z);v.fromBufferAttribute(q.attributes.normal,i).applyMatrix3(nm).normalize();en.push(v.x,v.y,v.z)}for(const i of q.index.array)ei.push(i+b)});
 const E=ep.length/3,X=Nv+E,P=new Float32Array(X*3),N=new Float32Array(X*3),U=new Float32Array(X*2),I=new Float32Array(X*4),A=new Float32Array(X*4);
 for(let i=0;i<Nv;i++){P[i*3]=gn.position.getX(i);P[i*3+1]=gn.position.getY(i);P[i*3+2]=gn.position.getZ(i);N[i*3]=gn.normal.getX(i)/127;N[i*3+1]=gn.normal.getY(i)/127;N[i*3+2]=gn.normal.getZ(i)/127;U[i*2]=gn.uv.getX(i)/65535;U[i*2+1]=gn.uv.getY(i)/65535;for(const[a,g]of[[I,gn.skinIndex],[A,gn.skinWeight]])['X','Y','Z','W'].forEach((k,j)=>a[i*4+j]=g['get'+k](i)/(a===A?255:1))}
 for(let i=0;i<Nv;i++){const l=Math.hypot(N[i*3],N[i*3+1],N[i*3+2])||1;for(let k=0;k<3;k++)N[i*3+k]/=l}
 P.set(ep,Nv*3);N.set(en,Nv*3);for(let i=Nv;i<X;i++){U[i*2]=U[i*2+1]=990/1024;I[i*4]=nk;A[i*4]=1}
 const uh=new Uint32Array(ub,0,2),L=[new Uint16Array(ub,8,uh[0]),new Uint16Array(ub,8+uh[0]*2,uh[1])],at_={position:[P,3],normal:[N,3],uv:[U,2],kIx:[I,4],kAg:[A,4]};for(const k in at_)at_[k]=new T.BufferAttribute(...at_[k]);
 const geo=l=>{const g=new T.BufferGeometry();for(const k in at_)g.setAttribute(k,at_[k]);g.setIndex([...l,...ei.map(i=>i+Nv)]);return g},gs=L.map(geo);
 askerCiz=[0,1].map(t=>gs.map((g,i)=>{const tx=oyun.giysi[t].mat.map;return kalabalik(g,d,new T.MeshPhongMaterial({map:tx,emissiveMap:tx,emissive:0x3a3a3a,specular:0x12151a,shininess:16,side:T.DoubleSide}),44,false,!i)}));
 scene.remove(man.root)}
// ---------- yol ağı: sokaklar ve patikalar ----------
const dug=[],kova=new Map(),kk=(x,z)=>Math.floor(x/8)*4096+Math.floor(z/8);
const dugEkle=(x,z,y,tur)=>{const i=dug.length;dug.push({x,z,k:[],tur});const q=kk(x,z);kova.has(q)?kova.get(q).push(i):kova.set(q,[i]);return i};
const bag=(a,b)=>{if(a===b||dug[a].k.some(q=>q[0]===b))return;const d=uz(dug[a],dug[b]);dug[a].k.push([b,d]);dug[b].k.push([a,d])};
const cizgi=(p,tur)=>{let e=-1,r=[];p.forEach(([x,z],i)=>{const s=dug[e];if(s&&Math.hypot(s.x-x,s.z-z)<2.5&&i<p.length-1)return;const j=dugEkle(x,z,0,tur);if(e>=0)bag(e,j);r.push(j);e=j});return r};
const sokak=D.seh.map((S,t)=>S.sok.map(([ad,,p])=>cizgi(p,t+1))),patika={};for(const y of D.yol)patika[y.ad]=cizgi(y.p,0);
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
// ---------- askerler ----------
const S=[],yon=t=>D.seh[t].yon,yerel=(t,a,b)=>{const[x,z,,,r]=yon(t),c=Math.cos(r),s=Math.sin(r);return{x:x+a*c+b*s,z:z-a*s+b*c}};
function asker(t,gorev,o={}){const p={id:'d'+S.length,bot:true,dny:true,team:t,hp:HPMAX,ko:0,angry:0,cool:1+R()*2,n:0,a:'',x:0,y:0,z:0,r:0,st:0,man:null,gorev,faz:R(),v:0,yan:(R()-.5)*2.4,dk:R()*.3,...o};S.push(p);return p}
const otur_=p=>{p.y=Math.max(H(p.x,p.z),-1.9)};
for(const t of[0,1]){const[, ,w,d,ya]=yon(t),Sh=D.seh[t],[mx,mz,mr]=Sh.mey[0],kp=Sh.sok[0][2],[gx,gz]=kp[1],ga=Math.atan2(kp[0][0]-kp[3][0],kp[0][1]-kp[3][1]);
 const nob=(x,z,r)=>asker(t,'nobet',{nx:x,nz:z,nr:r});
 for(const[a,b,r]of[[-4.3,d/2+1.7,0],[4.3,d/2+1.7,0],[-14,d/2+9,0],[14,d/2+9,0],[-3.4,3,0],[3.4,3,0],[-w/2-6,0,-Math.PI/2],[w/2+6,0,Math.PI/2]]){const q=yerel(t,a,b);nob(q.x,q.z,ya+r)}
 const kc=Math.cos(ga),ks=Math.sin(ga);for(const[a,b]of[[-4.6,3.4],[4.6,3.4],[-4.6,-4],[4.6,-4]])nob(gx+a*kc+b*ks,gz-a*ks+b*kc,b>0?ga:ga+Math.PI);
 for(let i=0;i<4;i++){const a=i*1.571+.8;nob(mx+Math.sin(a)*(mr-1.5),mz+Math.cos(a)*(mr-1.5),a)}
 for(let i=0;i<12;i++)asker(t,'devriye',{es:i>>1,ark:i%2});
 for(let i=0;i<12;i++)asker(t,'operasyon',{es:i/6|0,ark:i%6})}
const birlik=[0,1].map(t=>[0,1].map(b=>({t,b,yol:null,i:0,s:0,durum:'yuru',bekle:0,u:S.filter(p=>p.team===t&&p.gorev==='operasyon'&&p.es===b)}))),ekip=[0,1].map(t=>Array.from({length:6},(_,b)=>({t,b,yol:null,s:0,bekle:0,u:S.filter(p=>p.team===t&&p.gorev==='devriye'&&p.es===b)})));
const boy=y=>{const q=[0];for(let i=1;i<y.length;i++)q.push(q[i-1]+uz(dug[y[i-1]],dug[y[i]]));return q};
function yolKoy(e,y){e.yol=y;e.q=boy(y);e.s=0;e.L=e.q[e.q.length-1]}
const nokta=(e,s)=>{s=Math.max(0,Math.min(e.L,s));let a=0,b=e.q.length-1;while(b-a>1){const m=a+b>>1;e.q[m]<=s?a=m:b=m}const p=dug[e.yol[a]],r=dug[e.yol[b]]||p,k=(s-e.q[a])/((e.q[b]-e.q[a])||1);return{x:p.x+(r.x-p.x)*k,z:p.z+(r.z-p.z)*k,a:Math.atan2(r.x-p.x,r.z-p.z)}};
const merkezDug=[0,1].map(t=>yakin(...D.seh[t].mey[0].slice(0,2),q=>q.tur===t+1)),sarayDug=[0,1].map(t=>yakin(...D.seh[t].mey[1].slice(0,2),q=>q.tur===t+1));
// iki ülke arasında dört ayrı güzergâh: dağ ve kıyı yolları
const cz=(r)=>(q,i)=>r===0?1:r===1?(Math.abs(q.z)<420&&H(q.x,q.z)>45?3.2:1):(Math.abs(q.z)<420&&H(q.x,q.z)<40?3:1);
const GUZ=[0,1].map(t=>[1,2].map(r=>rota(sarayDug[t],merkezDug[1-t],cz(r))));
function sevk(b,ilk){yolKoy(b,GUZ[b.t][b.b]);b.durum='yuru';if(ilk)b.s=b.L*(b.b?.44:.2)}
function devriyeYol(e){const t=e.t;let a=e.yol?e.yol[e.yol.length-1]:sec(sec(sokak[t])),b;for(let i=0;i<9;i++){b=sec(sec(sokak[t]));if(uz(dug[a],dug[b])>45)break}const y=rota(a,b,q=>q.tur===t+1?1:6);if(y&&y.length>1)yolKoy(e,y)}
function dogur(p,ilk){p.hp=HPMAX;p.ko=0;p.angry=0;p.hedef=null;p.donus=null;p.sayildi=0;p.mag=20;p.pas=false;p.av=null;p.olum=0;p.st=0;p.v=0;if(p.man){p.man.ko=0;p.man.dead=false;p.man.last=null}
 if(p.gorev==='nobet'){p.x=p.nx;p.z=p.nz;p.r=p.nr}
 if(p.gorev==='avci'){const q=savasYeri(p.team);p.x=q.x;p.z=q.z}
 else if(!ilk){const q=yerel(p.team,(R()-.5)*16,yon(p.team)[3]/2+13+R()*6);p.x=q.x;p.z=q.z;p.donus=p.gorev==='nobet'?{x:p.nx,z:p.nz}:null}otur_(p)}
function sifirla(yalnizAsker){for(const p of S)if(p.asil){p.gorev=p.asil;p.asil=null}for(const e of ekip.flat()){e.yol=null;devriyeYol(e);e.s=R()*e.L}for(const b of birlik.flat())sevk(b,true);
 for(const p of S){birak(p);dogur(p,true);const e=p.gorev==='devriye'?ekip[p.team][p.es]:p.gorev==='operasyon'?birlik[p.team][p.es]:null;if(e){const q=nokta(e,e.s-(p.gorev==='devriye'?0:(p.ark>>1)*2.6));p.x=q.x;p.z=q.z;p.r=q.a;otur_(p)}}
 for(const p of S)p.son=null;if(!yalnizAsker)for(const s of siv)sivBasla(s,true)}
// ---------- tam model havuzu ----------
const bos=[[],[]],YAKIN=5;
function al(p){const m=bos[p.team].pop()||oyun.stickman(oyun.UNIFORM,'',p.team);m.root.visible=true;if(!m.root.parent)scene.add(m.root);m.root.position.set(p.x,p.y,p.z);m.root.rotation.y=p.r;m.last=null;m.yaw=p.r;m.ko=p.ko;m.dead=p.ko>0;m.down=p.ko?1:0;m.act='';m.t=0;m.spd=p.v;m.hl=false;m.stance=p.st;p.man=m;others[p.id]=p}
function birak(p){if(!p.man)return;p.man.root.visible=false;scene.remove(p.man.root);bos[p.team].push(p.man);p.man=null;delete others[p.id]}
let secT=0,insan=[me];const insanMi=o=>o===me||!!o.uid;
function secim(dt){if((secT-=dt)>0)return;secT=.35;for(const p of S){p.uzk=p.kam=Math.hypot(p.x-cam.position.x,p.z-cam.position.z);for(const o of insan)if(o!==me)p.uzk=Math.min(p.uzk,uz(p,o))}
 const l=S.filter(p=>!p.pas&&p.kam<46).sort((a,b)=>a.kam-(a.man?5:0)-b.kam+(b.man?5:0)).slice(0,YAKIN),k=new Set(l);for(const p of S)if(p.man&&!k.has(p))birak(p);let yeni=0;for(const p of l)if(!p.man&&yeni++<2)al(p)}
// ---------- çatışma ----------
const sahte={root:new T.Group(),muzzle:new T.Object3D(),eject:new T.Object3D(),kick:0};sahte.muzzle.position.set(-.16,1.95,1.5);sahte.eject.position.set(-.2,1.9,.7);sahte.root.add(sahte.muzzle,sahte.eject);
const goz=p=>new T.Vector3(p.x,p.y+(p.st===1?1.7:2.25),p.z);let bakis=0,sesT=0,oyuncuya=0;
const gorur=(p,o)=>{if(bakis<=0)return null;bakis--;return!oyun.blocked(goz(p),new T.Vector3(o.x,o.y+1.6,o.z))};
function vur(o,d,p){if(o===me){if(me.safe<=0)oyun.damageMe(d);return}if(o.uid){oyun.yolla(o.uid,d);return}const e=o.ko;oyun.strike(o,d);o.angry=6;if(!o.hedef&&!o.ko)o.hedef=p;if(o.ko&&!e)o.olum=0}
function atesEt(p,o){const d=uz(p,o),ben=insanMi(o),yk=ben?0:Math.min(p.uzk??1e9,Math.hypot(o.x-me.x,o.z-me.z));p.n++;p.a='ates';const hit=R()<Math.max(.08,.38-d/150)*(ben?.45:.8);
 if(yk>190){if(hit)vur(o,R()<.5?DMG.govde:DMG.uzuv,p);return}
 let end=new T.Vector3(o.x,o.y+(o.ko?.35:1.7),o.z);if(!hit){end.x+=(R()-.5)*4;end.z+=(R()-.5)*4;end.y+=(R()-.5)*2;end.add(new T.Vector3(end.x-p.x,0,end.z-p.z).normalize().multiplyScalar(12))}
 let cv=null;if(bakis>-6){bakis--;cv=oyun.blocked(goz(p),end)}if(cv)end=cv;
 let m=p.man;if(m){m.act='ates';m.t=.45}else{m=sahte;m.root.position.set(p.x,p.y,p.z);m.root.rotation.y=p.r}oyun.shot(m,end,cv?'yer':hit?'beden':null);ses(p.x,p.z);
 if(hit&&!cv){const r=R();vur(o,r<.06?DMG.kafa:r<.55?DMG.govde:DMG.uzuv,p)}}
// silah sesi: yakındaki siviller kaçar
const sesler=[];function ses(x,z){if(sesler.length<6)sesler.push({x,z})}
// 20 mermide bir şarjör değiştirir, bu sırada ateş edemez
function sarjorDegis(p){p.mag=20;p.seri=0;p.cool=oyun.DEGIS+.4;p.n++;p.a='sarjor';if(p.man){p.man.act='sarjor';p.man.t=oyun.DEGIS;p.man.dustu=false}}
function ara(p){const M=p.angry>0?78:p.gorev==='nobet'?52:60;let b=null,bd=M;
 for(const o of S){if(o.team===p.team||o.ko)continue;const dx=o.x-p.x,dz=o.z-p.z;if(dx>bd||dx<-bd||dz>bd||dz<-bd)continue;const d=Math.hypot(dx,dz);if(d<bd){bd=d;b=o}}
 for(const o of insan)if(o.team!==p.team&&!o.ko&&!((o.safe||0)>0)&&!W.baris(o.x,o.z)){let d=uz(p,o)*(p.angry>0?.6:1)*(o.st===2?1.7:o.st===1?1.25:1)*(W.gun?W.gun.gorus(o):1);const on=Math.cos(Math.atan2(o.x-p.x,o.z-p.z)-p.r);if(on<-.2&&!(p.angry>0)&&!o.gurultu)d*=2.2;if(d<bd){b=o;bd=d}}
 return b}
const siniri=(p,bx,bz)=>{oyun.collide(p,.55,p.y);if(oyun.tooSteep(bx,bz,p.x,p.z,p.y)||H(p.x,p.z)<-2.4){p.x=bx;p.z=bz;return true}return false};
function yuru(p,x,z,hiz,dt,serbest){const dx=x-p.x,dz=z-p.z,d=Math.hypot(dx,dz);if(d<.25){p.v*=.6;return true}let h=Math.atan2(dx,dz);if(p.kac>0){p.kac-=dt;h+=1.4*p.taraf}const m=Math.min(d,hiz*dt),bx=p.x,bz=p.z;p.x+=Math.sin(h)*m;p.z+=Math.cos(h)*m;
 if(serbest){siniri(p,bx,bz);if(!(p.kac>0)&&Math.hypot(p.x-bx,p.z-bz)<m*.5){p.taraf=R()<.5?1:-1;p.kac=.6+R()*.8}}p.r=don(p.r,h,Math.min(1,dt*9));p.v=p.v+(hiz-p.v)*Math.min(1,dt*6);return false}
function dusun(p,dt){
 if(p.pas)return;
 if(p.ko){if(!p.sayildi){p.sayildi=1;if(p.gorev==='avci')oyun.avciOldu?.(p.team)}p.v=0;p.olum+=dt;p.st=0;if(p.olum>(p.ko===1?14:9)){const g=p.man&&p.kam<46;if(!g||p.olum>26)dogur(p)}return}
 p.angry-=dt;p.cool-=dt;p.dk-=dt;
 if(p.dk<=0){p.dk=.28+R()*.14;const o=ara(p);if(o&&o!==p.hedef){if((p.uzk??1e9)>200||gorur(p,o)){p.hedef=o;p.cool=Math.max(p.cool,.5+R()*.7);p.gor=1}}
  else if(o&&o===p.hedef&&(p.uzk??1e9)<=200){const g=gorur(p,o);if(g!==null)p.gor=g?1:Math.max(0,(p.gor||0)-.34)}
  if(p.hedef&&(p.hedef.ko||W.baris(p.hedef.x,p.hedef.z)||!o&&!(p.angry>0)||uz(p,p.hedef)>85)){p.hedef=null;p.st=0;p.donus=p.gorev==='nobet'?{x:p.nx,z:p.nz}:p.donus}}
 const o=p.hedef;
 if(o){const d=uz(p,o),yz=Math.atan2(o.x-p.x,o.z-p.z);
  if(d>34||p.gor<=0){p.st=0;yuru(p,o.x,o.z,5,dt,true)}
  else{p.r=don(p.r,yz,Math.min(1,dt*10));p.v*=.7;p.dur=(p.dur??0)-dt;if(p.dur<-1.4)p.dur=1.5+R()*2.5;
   if(p.dur<0&&p.gorev!=='nobet'){p.st=0;p.taraf=p.taraf||1;const bx=p.x,bz=p.z,h=yz+1.57*p.taraf;p.x+=Math.sin(h)*2.6*dt;p.z+=Math.cos(h)*2.6*dt;if(siniri(p,bx,bz)||R()<dt*.5)p.taraf*=-1;p.v=2.6}else p.st=(p.faz*10|0)%2;
   if(p.cool<=0&&p.gor>0&&(!insanMi(o)||oyuncuya<4)){p.cool=1.3+R()*1.5;p.seri=3;p.seriT=0;if(insanMi(o))oyuncuya++}}
  if(p.seri>0){p.seriT-=dt;if(p.seriT<=0){p.seriT=.13;p.seri--;if(!o.ko){atesEt(p,o);p.mag=(p.mag??20)-1;if(p.mag<=0)sarjorDegis(p)}}}
  otur_(p);return}
 p.st=0;p.seri=0;
 if(p.donus){if(yuru(p,p.donus.x,p.donus.z,4.6,dt,true)||uz(p,p.donus)<.6)p.donus=null;otur_(p);return}
 if(p.gorev==='avci'){ // denge botu: en yakın rakip oyuncuyu patikalardan arar
  p.avT=(p.avT??0)-dt;if(!p.av||p.avT<=0){p.avT=6;let b=null,bd=1e9;for(const o of insan)if(o.team!==p.team&&!o.ko&&uz(p,o)<bd){bd=uz(p,o);b=o}if(!b){p.v*=.6;return}const y=rota(yakin(p.x,p.z),yakin(b.x,b.z));p.av=y&&y.length?y:null;p.avi=0;if(p.av&&p.av.length>1&&uz(dug[p.av[1]],p)<uz(dug[p.av[0]],dug[p.av[1]]))p.avi=1}
  const n=p.av&&dug[p.av[p.avi]];if(!n){p.av=null;p.v*=.6}else if(yuru(p,n.x,n.z,5.2,dt,true)||uz(p,n)<1.8)p.avi++;otur_(p);return}
 if(p.gorev==='nobet'){p.v*=.6;p.sal=(p.sal??R()*6)+dt*.35;p.r=don(p.r,p.nr+Math.sin(p.sal)*.35,Math.min(1,dt*2));return}
 const e=p.gorev==='devriye'?ekip[p.team][p.es]:birlik[p.team][p.es],q=nokta(e,e.s-(p.gorev==='devriye'?0:(p.ark>>1)*2.7)),yn=p.gorev==='devriye'?(p.ark?.85:-.85):(p.ark%2?.95:-.95),x=q.x+Math.cos(q.a)*yn,z=q.z-Math.sin(q.a)*yn,d=Math.hypot(x-p.x,z-p.z),hz=e.hiz||0;
 if(d>14){ // birliğinden uzak kalan yol ağını izleyerek yetişir
  if(!p.yol||p.yolH!==e.yol){const a=yakin(p.x,p.z),b=e.yol[Math.min(e.yol.length-1,Math.max(0,e.q.findIndex(v=>v>=e.s)))];p.yol=rota(a,b)||[a];p.yolH=e.yol;p.yi=0}
  const n=dug[p.yol[p.yi]];if(!n){p.yol=null}else if(yuru(p,n.x,n.z,6.4,dt,(p.uzk??1e9)<200)||uz(p,n)<1.6)p.yi++}
 else{p.yol=null;if(d>.35)yuru(p,x,z,Math.min(6.4,hz+d*1.1),dt,(p.uzk??1e9)<120&&d>2.5);else{p.v*=.8;if(hz<.1&&e.bekle>0)p.r=don(p.r,q.a+(p.ark-1)*.8,Math.min(1,dt*2))}}
 otur_(p)}
function birlikler(dt){if(barissiz)return;
 for(const e of ekip.flat()){if(e.u.some(p=>p.hedef)){e.hiz=0;continue}if(e.bekle>0){e.bekle-=dt;e.hiz=0;if(e.bekle<=0)devriyeYol(e);continue}e.hiz=2.6;e.s+=2.6*dt;if(e.s>=e.L)e.bekle=2+R()*5}
 for(const b of birlik.flat()){const yasar=b.u.filter(p=>!p.ko);if(b.durum==='topla'){b.hiz=0;b.bekle-=dt;if(b.bekle<=0&&yasar.length>=5)sevk(b);continue}
  if(b.u.some(p=>p.hedef)){b.hiz=0;b.cat=(b.cat||0)+dt}else b.cat=0;
  // birlik dağıldıysa kendi ülkesinde yeniden toplanır
  const q=nokta(b,b.s),yan=yasar.filter(p=>Math.hypot(p.x-q.x,p.z-q.z)<70).length;if(yan<2&&b.s>30){b.durum='topla';b.bekle=25+R()*20;yolKoy(b,GUZ[b.t][b.b]);b.s=6;continue}
  if(b.cat>0)continue;b.hiz=b.s<b.L?4.6:0;b.s=Math.min(b.L,b.s+b.hiz*dt);if(b.s>=b.L){b.bekle-=dt;if(b.bekle<-40){b.durum='topla';b.bekle=10;const y=[...GUZ[b.t][b.b]].reverse();yolKoy(b,GUZ[b.t][b.b]);b.s=6}}else b.bekle=0}}
// ---------- siviller ----------
const renk=h=>new T.Color(h),RA=[[0x8a6238,0x6a7040,0x7a4030,0x4a5a6a,0x9a7a40],[0xa8482e,0xb8863a,0x5a7a52,0x8a4a5a,0x4f6a86],[0x46586e,0x6a4a38,0x4a5a44,0x5a5560,0x7a3a34],[0x6e3a44,0x3f5a78,0x7a6a52,0x4a6a5c,0x84607a]].map(l=>l.map(renk)),RB=[[0x4a4038,0x5a5040,0x38404a],[0x5a4a3a,0x3a3230],[0x37322e,0x40444c,0x4a3a2c],[0x8a3030,0xb0b4bc,0x3a4a68]].map(l=>l.map(renk));
const siv=[],SAYI=20;
for(const t of[0,1]){const E=W.seh.esya.filter(e=>e.t===t),bn=E.filter(e=>e.tur==='bank'),tz=E.filter(e=>e.tur==='tezgah'),at_=E.find(e=>e.tur==='ates');
 const ekle=(is,kadin,o={})=>siv.push({t,k:kadin?1:0,is,x:0,y:0,z:0,r:0,v:0,faz:R(),kare:'dur',A:sec(RA[t*2+(kadin?1:0)]),B:sec(RB[t*2+(kadin?1:0)]),olcek:.95+R()*.1,yan:(R()<.5?-1:1)*(1.6+R()*.8),korku:0,...o});
 tz.slice(0,4).forEach((e,i)=>ekle('satici',i%2,{px:e.x-Math.sin(e.a)*1.3,pz:e.z-Math.cos(e.a)*1.3,pr:e.a}));
 bn.slice(0,t?2:3).forEach(e=>ekle('oturan',0,{px:e.x+Math.sin(e.a)*.28,pz:e.z+Math.cos(e.a)*.28,pr:e.a}));
 const[mx,mz,mr]=D.seh[t].mey[0];for(let g=0;g<2;g++){let x,z;for(let i=0;i<40;i++){const n=sec(sec(sokak[t])),d=dug[n];const a=R()*6.28;x=d.x+Math.sin(a)*4.6;z=d.z+Math.cos(a)*4.6;const q={x,z};oyun.temas(q,1.6);if(Math.hypot(q.x-x,q.z-z)<.01)break}const a=R()*6;for(let i=0;i<2;i++)ekle('sohbet',(i+g)%2,{px:x+Math.sin(a+i*3.14)*.75,pz:z+Math.cos(a+i*3.14)*.75,pr:a+(1-i)*3.14159+0,kon:i})}
 if(at_)for(let i=0;i<3;i++){const a=i*1.7+2.6;ekle('isinan',i%2,{px:at_.x+Math.sin(a)*3.3,pz:at_.z+Math.cos(a)*3.3,pr:a+Math.PI})}
 for(let i=0;siv.filter(s=>s.t===t).length<SAYI;i++)ekle('gezen',i%2)}
// ---------- Urfa City sivilleri: günlük giysili, puşili şalvarlı, uzun elbiseli, fistanlı ----------
const EVL=[...D.seh,{ev:W.urfa.V.ev.map(e=>[e[0],e[1],e[3],e[4],e[2]])}];EVL[3]=EVL[2];for(const t of[4,5])EVL[t]={ev:W.urfa.V.apt.filter(e=>(e[1]<-700)===(t===5)&&e[6]!==5).map(e=>[e[0],e[1],e[3],e[4],e[2]])};
{const U=l=>l.map(renk),MR=[[U([0xc9ced4,0x5a6e86,0x8a8d90,0x37424e,0xd8cdb8,0x6f3a34]),U([0x1a2438,0x24262a,0x4a4438,0x33405a])],[U([0x1c1c1e,0x3a3228,0x2a3040,0x4a3a2c]),U([0x57503f,0x33302c,0x6a6250,0x2b3038])],[U([0x3a4a5e,0x4a3a44,0x5a5a50,0x2f3a34,0x6a5648,0x22262e]),U([0x222222])],[U([0x8a1236,0x4a1f7a,0x0f5a5e,0xa8641a,0x1f3f86,0x8a2a6a]),U([0x1a0f30,0x3a0a14,0x0c2a26,0x101010])]],OR=[[0],[0,0,1,2,2,0],[1,6,5,3,7,4],[1,0,7,1,4]],yr=t=>R()<.5?(R()<.55?1:0):(R()<.5?3:2);
 const ek_=(t,is,m,o={})=>siv.push({t,k:m>>1,m:4+m,or:sec(OR[m]),is,x:0,y:0,z:0,r:0,v:0,faz:R(),kare:'dur',A:sec(MR[m][0]),B:sec(MR[m][1]),olcek:.95+R()*.09,yan:(R()<.5?-1:1)*(.7+R()*1.1),korku:0,...o});
 for(let i=0;i<40;i++)ek_(2,'gezen',yr());for(let i=0;i<14;i++)ek_(3,'gezen',yr());for(let i=0;i<64;i++)ek_(4,'gezen',R()<.8?(R()<.58?0:2):yr(),{yan:(R()<.5?-1:1)*(.15+R()*.6)});for(let i=0;i<66;i++)ek_(5,'gezen',R()<.85?(R()<.55?0:2):yr(),{yan:(R()<.5?-1:1)*(.15+R()*.6)});
 {const K_=W.urfa.eski.KK;K_.oturak.forEach((q,i)=>{if(q.h||(i*7)%10<4)ek_(5,'oturan',i%5===0?3:i%3===0?2:i%4===1?1:0,{px:q.x,pz:q.z,pr:q.r,kalir:true,oy:-.1})});for(const[x,z,a,tek]of K_.ayakta)for(let i=0;i<(tek?1:2);i++)ek_(5,'sohbet',tek?0:[0,2,0,3,1][(x+i*3|0)%5],{px:x+(tek?0:Math.sin(a+i*3.14)*.72),pz:z+(tek?0:Math.cos(a+i*3.14)*.72),pr:a+(1-i)*3.14159,kon:i,kalir:!tek})}
 // Gümrük Hanı'nda çay içenler, çarşıda satıcılar, avluda ve hanın kapısında sohbet edenler
 W.urfa.eski.oturak.forEach((q,i)=>{if((i*7)%10<6)ek_(2,'oturan',(i*3)%5<3?1:0,{px:q.x,pz:q.z,pr:q.r,kalir:true,oy:-.13})});
 W.urfa.eski.satici.forEach((q,i)=>ek_(2,'satici',i%3?1:0,{px:q.x,pz:q.z,pr:q.r,kalir:true}));
 for(const[x,z,a,p]of[[1287.5,-8,.4,[1,0]],[1300,-2,1.6,[2,3]],[1319.4,97,0,[1,1]],[1276,127,1,[3,2]],[1240,36.6,.3,[1,0]],[1322,206,.8,[3,3]]])p.forEach((m,i)=>ek_(2,'sohbet',m,{px:x+Math.sin(a+i*3.14)*.72,pz:z+Math.cos(a+i*3.14)*.72,pr:a+(1-i)*3.14159,kon:i,kalir:true}))}
function gez(s){const a=s.dg??yakin(s.x,s.z,q=>q.tur===s.t+1);let b;for(let i=0;i<8;i++){b=sec(sec(sokak[s.t]));if(uz(dug[a],dug[b])>30)break}const y=rota(a,b,q=>q.tur===s.t+1?1:9);if(y&&y.length>1){yolKoy(s,y)}else s.yol=null}
function sivBasla(s,ilk){s.korku=0;s.bekle=0;if(ilk&&uykuda(s)){eve(s);s.x=s.kapi.x;s.z=s.kapi.z;s.durum='ev';otur_(s);return}s.kare='dur';s.kos=0;if(s.px!=null){s.x=s.px;s.z=s.pz;s.r=s.pr;s.durum='is'}else{s.dg=sec(sec(sokak[s.t]));s.x=dug[s.dg].x;s.z=dug[s.dg].z;gez(s);if(s.yol)s.s=R()*s.L;s.durum='gez';if(s.yol){const q=nokta(s,s.s);s.x=q.x+Math.cos(q.a)*s.yan;s.z=q.z-Math.sin(q.a)*s.yan;s.r=q.a}}otur_(s)}
function kac(s,k){s.korku=9+R()*5;if(s.durum==='kac'&&s.yol&&s.s<s.L)return;const a=yakin(s.x,s.z,q=>q.tur===s.t+1),uy=Math.atan2(s.x-k.x,s.z-k.z);let b=-1,bs=-1e9;for(let i=0;i<26;i++){const n=sec(sec(sokak[s.t])),q=dug[n],d=uz(q,s);if(d<22||d>95)continue;const p=uz(q,k)*1.1+Math.cos(Math.atan2(q.x-s.x,q.z-s.z)-uy)*38-d*.25;if(p>bs){bs=p;b=n}}
 const y=b>=0&&rota(a,b,q=>(q.tur===s.t+1?1:4)*(uz(q,k)<11?7:1));if(y&&y.length>1){while(y.length>2&&uz(dug[y[0]],k)<uz(dug[y[1]],k)&&uz(dug[y[0]],s)<5)y.shift();yolKoy(s,y);s.durum='kac'}else s.durum='sin'}
siv.forEach((s,i)=>{s.sr=i*7+3;s.uy=(i*.618)%1*1.5});for(const t of[0,1,2,4,5]){let n=0;for(const s of siv)if(s.t===t&&(s.is==='isinan'||s.is==='gezen'&&n++<(t>2?18:t>1?9:2)))s.kalir=true}
let sivK=0;
// gece: çoğu evine girer, sabah kapısından çıkıp işine döner; şehir başına birkaç kişi dışarıda kalır
function eve(s){const E=EVL[s.t].ev,e=s.ev??=E[s.sr%E.length],kx=e[0]+Math.sin(e[4])*(e[3]/2+.9),kz=e[1]+Math.cos(e[4])*(e[3]/2+.9);s.kapi={x:kx,z:kz};const y=rota(yakin(s.x,s.z,q=>q.tur===s.t+1),yakin(kx,kz,q=>q.tur===s.t+1),q=>q.tur===s.t+1?1:9);if(y&&y.length>1)yolKoy(s,y);else s.yol=null;s.durum='eve';s.bekle=0}
const uykuda=s=>{if(s.kalir||!W.gun)return false;const h=(W.gun.saat+12)%24;return h>8.3+s.uy&&h<17.9+s.uy*.8};
function cik(s,yolda){if(!yolda){s.x=s.kapi.x;s.z=s.kapi.z}s.durum='gez';s.korku=0;if(s.px!=null){s.yol=rota(yakin(s.x,s.z,q=>q.tur===s.t+1),yakin(s.px,s.pz,q=>q.tur===s.t+1));if(s.yol&&s.yol.length>1)yolKoy(s,s.yol);else s.yol=null;s.durum='don'}else{s.dg=yakin(s.x,s.z,q=>q.tur===s.t+1);gez(s);s.durum='gez'}otur_(s)}
function sivil(s,dt){
 if(s.durum==='ev'){s.v=0;if(!uykuda(s))cik(s);return}
 if((s.durum==='is'||s.durum==='gez'||s.durum==='don')&&uykuda(s))eve(s);else if(s.durum==='eve'&&!uykuda(s))cik(s,true);
 if(s.t<2){let k_=me,dm=Math.hypot(s.x-me.x,s.z-me.z);for(const o of insan){const d=Math.hypot(s.x-o.x,s.z-o.z);if(d<dm){dm=d;k_=o}}
 if(dm<17&&k_.ko!==2&&!(s.durum==='kac'&&s.korku>7)){const on=Math.cos(Math.atan2(k_.x-s.x,k_.z-s.z)-s.r);if(dm<7||on>.1){if(s.durum!=='sin'||dm>5)kac(s,k_)}}
 for(const q of sesler)if(!(s.korku>5)&&Math.hypot(q.x-s.x,q.z-s.z)<48){kac(s,q);break}
 if(s.durum==='kac'){s.korku-=dt;if(!s.yol||s.s>=s.L){if(dm<13){kac(s,k_);if(s.s>=s.L)s.durum='sin'}else{s.durum='sin'}}
  else{s.s+=6.3*dt;const q=nokta(s,s.s),k=Math.min(1,dt*5),x=q.x+Math.cos(q.a)*s.yan*.6,z=q.z-Math.sin(q.a)*s.yan*.6,bx=s.x,bz=s.z,d=Math.hypot(x-s.x,z-s.z),m=Math.min(d,7*dt);if(d>.01){s.x+=(x-s.x)/d*m;s.z+=(z-s.z)/d*m}if(d>3)s.s-=5*dt;if(d>2.4)oyun.temas(s,.5);s.r=don(s.r,Math.atan2(s.x-bx,s.z-bz),k*2);s.kare='kos';s.v=6.3}otur_(s);return}}
 if(s.durum==='sin'){s.korku-=dt;s.kare='sin';s.v=0;if(s.korku<=0){if(s.px!=null){s.yol=rota(yakin(s.x,s.z,q=>q.tur===s.t+1),yakin(s.px,s.pz,q=>q.tur===s.t+1));if(s.yol&&s.yol.length>1)yolKoy(s,s.yol);else s.yol=null;s.durum='don'}else{s.dg=null;s.durum='gez';gez(s);if(!s.yol)sivBasla(s)}}return}
 if(s.durum==='is'){s.v=0;s.kare=s.is==='oturan'?'otur':s.is==='sohbet'?(((sivK*.12+s.faz*.2|0)+s.kon)%2?'konus':'dur'):s.is==='satici'?((sivK*.1+s.faz*3|0)%3?'dur':'konus'):'dur';s.r=don(s.r,s.pr,Math.min(1,dt*3));return}
 // gezen ya da işine dönen
 if(s.t>1){const a=me.x-s.x,b=me.z-s.z,d=Math.hypot(a,b);if(d<1.5&&(a*Math.sin(s.r)+b*Math.cos(s.r))>d*.4){s.kare='dur';s.v=0;return}} // önünde oyuncu varsa durur
 if(s.bekle>0){s.bekle-=dt;s.kare='dur';s.v=0;return}
 let x,z,v=2.05;if(s.yol&&s.s<s.L){s.s+=v*dt;const q=nokta(s,s.s);x=q.x+Math.cos(q.a)*s.yan;z=q.z-Math.sin(q.a)*s.yan}else if(s.durum==='eve'){x=s.kapi.x;z=s.kapi.z;if(Math.hypot(x-s.x,z-s.z)<.5){s.durum='ev';return}}else if(s.durum==='don'){x=s.px;z=s.pz;if(Math.hypot(x-s.x,z-s.z)<.3){s.x=x;s.z=z;s.durum='is';otur_(s);return}}
 else{s.dg=s.yol?s.yol[s.yol.length-1]:null;s.bekle=1+R()*7;gez(s);return}
 const dx=x-s.x,dz=z-s.z,d=Math.hypot(dx,dz);if(d>2.2&&s.yol&&s.s<s.L)s.s-=v*dt;const m=Math.min(d,v*1.25*dt);if(d>.02){s.x+=dx/d*m;s.z+=dz/d*m;s.r=don(s.r,Math.atan2(dx,dz),Math.min(1,dt*6))}s.kare='yuru';s.v=v;otur_(s)}
// ---------- vurulabilir uzak askerler ----------
const kure=new T.SphereGeometry(1,8,6),sil=new T.CylinderGeometry(1,1,1,7),mt=new T.MeshBasicMaterial(),hed=[];
function hedefler(){const l=S.filter(p=>!p.man&&p.ko!==2&&(p.kam??1e9)<340);let i=0;for(const p of l)for(const[g,y,r,h,ad]of p.ko?[[sil,.35,.5,.7,'govde']]:[[kure,2.5-(p.st?.75:0),.3,.3,'kafa'],[sil,1.75-(p.st?.6:0),.4,1.1,'govde'],[sil,.65,.32,1.3,'uzuv']]){const m=hed[i]||(hed[i]=new T.Mesh(g,mt));m.geometry=g;m.position.set(p.x,p.y+y,p.z);m.scale.set(r,h,r);m.updateMatrixWorld();m.userData={part:ad,root:p,asker:p};i++}return hed.slice(0,i)}
// ---------- çizim ----------
const tum=[...askerCiz.flat(),...sivilCiz.flat()],yn=new T.Vector3();
function ciz(dt){for(const k of tum)k.bas();cam.getWorldDirection(yn);const z=cam.fov<30?.32:1,p0=cam.position,sis=scene.fog.far;
 const gorunur=(p,d)=>{if(d<9)return true;const dx=p.x-p0.x,dz=p.z-p0.z;return(dx*yn.x+dz*yn.z)>-6||d<26};
 for(const p of S){p.faz=(p.faz+dt*(p.v>4?p.v/4.6:p.v>.4?p.v/2.3:.2))%1;if(p.pas||p.man||p.ko===2&&p.olum>8)continue;const d=Math.hypot(p.x-p0.x,p.z-p0.z);if(d>Math.min(620,sis)||!gorunur(p,d))continue;
  let k;if(p.ko)k=AK.yat[0];else if(p.hedef&&p.v<1)k=(p.st===1?AK.comel:AK.nisan)[0];else{const[b,n]=p.v>4?AK.kos:p.v>.4?AK.yuru:AK.dur;k=b+(p.v>.4?p.faz*n|0:Math.abs(p.faz*2-1)*(n-1)|0)}askerCiz[p.team][d*z<48?0:1].koy(p.x,p.y,p.z,p.r,k,1)}
 for(const s of siv){if(s.durum==='ev')continue;s.faz=(s.faz+dt*(s.kare==='kos'?s.v/4.6:s.kare==='yuru'?s.v/2.5:s.kare==='konus'?.3:.22))%1;const d=Math.hypot(s.x-p0.x,s.z-p0.z);if(d>Math.min(s.m==null?380:170,sis)||!gorunur(s,d))continue;const[b,n]=SK[s.kare];{const c_=sivilCiz[s.m??s.t*2+s.k];c_[d*z<(s.m==null?30:13)&&(s.m==null||c_[0].n<6)?0:1].koy(s.x,s.y+(s.kare==='otur'?s.oy||0:0),s.z,s.r,b+(s.faz*n|0),s.olcek,s.A,s.B,s.or)}}
 for(const k of tum)k.son()}
// ---------- online: oda kurucusu askerleri yönetir, ötekiler izler ----------
let barissiz=false,tik=0;const bul=id=>S[+String(id).slice(1)],yv=v=>Math.round(v*10)/10;
const pasif=p=>{birak(p);p.pas=true;p.ko=2;p.olum=99;p.hedef=null};
// dağın iki yanında, birbirine yakın başlangıç noktaları
const SY=[0,1].map(t=>{const[a,b]=W.ob.zirve,s=t?-1:1,l=[];for(const d of dug){if(d.tur)continue;const v=(d.z-b)*s;if(v>115&&v<175&&Math.abs(d.x-a)<150&&!l.some(q=>uz(q,d)<30))l.push(d)}return l});
function savasYeri(t){const d=insan.filter(o=>o.team!==t&&!o.ko);let b=null,bs=-1;for(let i=0;i<4;i++){const q=sec(SY[t]),m=d.length?Math.min(...d.map(o=>uz(o,q))):R();if(m>bs){bs=m;b=q}}return{x:b.x+(R()-.5)*3,z:b.z+(R()-.5)*3}}
function savas(v){barissiz=v;for(const p of S){if(v)pasif(p);p.son=null}if(!v&&oyun.yonetici())sifirla(true)}
// eksik ülkeyi botla tamamlar
function denge(gerek){for(const t of[0,1]){const l=S.filter(p=>p.team===t&&p.gorev==='avci');while(l.length>gerek[t]){const p=l.pop();p.gorev=p.asil;p.asil=null;pasif(p)}while(l.length<gerek[t]){const p=S.find(p=>p.team===t&&p.pas&&!p.asil);p.asil=p.gorev;p.gorev='avci';dogur(p);l.push(p)}}}
// değişen askerler: oyuncuya yakınlar saniyede 5, uzaktakiler 2 saniyede bir
function gonder(){tik++;const o={};let var_=false;S.forEach((p,i)=>{let yk=false;for(const q of insan)if(q!==me&&uz(p,q)<170)yk=true;if(p.son!=null&&!(yk?tik%2===0:(tik+i)%20===0))return;
  const v=p.pas?null:{x:yv(p.x),y:yv(p.y),z:yv(p.z),r:yv(p.r),name:'',hp:p.hp,ko:p.ko,a:p.a||'',n:p.n,st:(p.st||0)+(p.hedef?4:0),tm:p.team},k=v?JSON.stringify(v):'-';if(k===p.son)return;p.son=k;o[p.id]=v;var_=true});return var_?o:null}
function al_(l){for(const p of S){const q=l&&l[p.id];if(!q){if(!p.pas)pasif(p);continue}
 const yeni=p.pas;if(yeni){p.pas=false;p.x=+q.x||0;p.z=+q.z||0;p.r=+q.r||0;p.n=+q.n||0;p.ko=0;p.olum=0;p.hx=p.x;p.hz=p.z;p.iz=0;otur_(p)}
 if(q.x!==p.hx||q.z!==p.hz){p.hx=+q.x||0;p.hz=+q.z||0;p.iz=uz(p,me)<180?.28:2.1;if(Math.hypot(p.hx-p.x,p.hz-p.z)>40){p.x=p.hx;p.z=p.hz;if(p.man)p.man.last=null}}
 p.hr=+q.r||0;p.hp=+q.hp||0;p.st=(+q.st||0)&3;p.hedef=(+q.st||0)&4?p:null;const ko=+q.ko||0;if(ko!==p.ko){p.ko=ko;p.olum=0;if(p.man){p.man.ko=ko;p.man.dead=ko>0}}
 if(+q.n!==p.n){p.n=+q.n||0;const d=uz(p,me);if(q.a==='sarjor'){if(p.man){p.man.act='sarjor';p.man.t=oyun.DEGIS;p.man.dustu=false}}else if(d<190&&!p.ko){let m=p.man;if(m){m.act='ates';m.t=.45}else{m=sahte;m.root.position.set(p.x,p.y,p.z);m.root.rotation.y=p.hr}oyun.shot(m,new T.Vector3(p.x+Math.sin(p.hr)*45,p.y+1.8,p.z+Math.cos(p.hr)*45),null);ses(p.x,p.z)}}}}
function izle(dt){for(const p of S){if(p.pas)continue;if(p.ko)p.olum+=dt;const bx=p.x,bz=p.z;if(p.iz>0){const k=Math.min(1,dt/p.iz);p.x+=(p.hx-p.x)*k;p.z+=(p.hz-p.z)*k;p.iz-=dt}p.r=don(p.r,p.hr??p.r,Math.min(1,dt*8));p.v+=(Math.hypot(p.x-bx,p.z-bz)/Math.max(dt,.001)-p.v)*Math.min(1,dt*6);otur_(p)}}
// yönetim başka telefondan bu telefona geçti
function devral(){if(!barissiz&&S.every(p=>p.pas)){sifirla(true);return}for(const p of S){p.son=null;p.hedef=null;p.yol=null;p.iz=0;p.bk=0;if(p.pas&&!barissiz)dogur(p)}if(barissiz){for(const p of S)if(!p.pas&&p.gorev!=='avci'){p.asil=p.gorev;p.gorev='avci'}return}
 for(const e of ekip.flat()){e.bekle=0;e.yol=[yakin(e.u[0].x,e.u[0].z,q=>q.tur===e.t+1)];devriyeYol(e)}
 for(const b of birlik.flat()){const u=b.u.find(p=>!p.ko)||b.u[0];yolKoy(b,GUZ[b.t][b.b]);let en=1e9,s=6;for(let q=0;q<b.L;q+=6){const n=nokta(b,q),d=uz(n,u);if(d<en){en=d;s=q}}b.s=s;b.durum=en<60?'yuru':'topla';b.bekle=5}}
let sira=0;
function step(dt){sivK+=dt;bakis=5;oyuncuya=Math.max(0,oyuncuya-dt*2.2);me.gurultu=Math.max(0,(me.gurultu||0)-dt);if(me.ates){me.ates=0;me.gurultu=3;ses(me.x,me.z)}
 insan=oyun.insanlar();for(const o of insan)if(o!==me&&o.gurultu>0)o.gurultu-=dt;secim(dt);sira=(sira+1)%6;const yon_=oyun.yonetici();if(yon_)birlikler(dt);else izle(dt);
 if(yon_)for(let i=0;i<S.length;i++){const p=S[i];p.bk=(p.bk||0)+dt;if((p.uzk??0)>260&&i%6!==sira)continue;dusun(p,Math.min(p.bk,.4));p.bk=0}
 for(let i=0;i<siv.length;i++){const s=siv[i];s.bk=(s.bk||0)+dt;if((Math.abs(s.z-me.z)>420||Math.abs(s.x-me.x)>420)&&i%6!==sira)continue;sivil(s,Math.min(s.bk,.4));s.bk=0}
 sesler.length=0;ciz(dt)}
function temizle(){for(const p of S)birak(p)}
return{parlak:tum.map(k=>k.m.material),bul,savas,denge,gonder,al:al_,devral,savasYeri,SY,sesEkle:ses,hepsiPasif(){for(const p of S)pasif(p)},S,siv,birlik,ekip,step,sifirla,hedefler,temizle,ciz,dug,rota,tum,olc(){const a=performance.now();for(let i=0;i<30;i++)step(.016);return(performance.now()-a)/30}}}
