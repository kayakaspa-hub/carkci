// URFA CITY trafiği: araba, taksi, dolmuş ve otobüsler şeridinde gider, dönel kavşakta döner, öndekine, yayaya ve oyuncuya fren yapar.
// Yalnız oyuncunun çevresinde yaşar; online odada her oyuncu kendi trafiğini görür.
const uz=(a,b,c,d)=>Math.hypot(a-c,b-d);
export function trafikKur({T,G,H,V,cam,W,oyun,arac,softTex,korna,$,say,yaw,pitch,bakiyor,harita,applyView,setScope,kokKoy,fps,bitti}){
const me=oyun.me,R=Math.random,N=40;
// ---------- şerit ağı: düğümler kavşaklar, kenarlar aralarındaki yol parçaları ----------
const yollar=V.yol.filter(y=>(y.t==='ana'||y.t==='cadde')&&!y.bag),dug=V.donel.map(([x,z,r,ri])=>({x,z,r:r+2,don:(r+ri)/2,c:[]}));
for(const[x,z,w]of V.kav)if(yollar.filter(y=>y.p.some(p=>uz(...p,x,z)<6.5)).length>1)dug.push({x,z,r:w*.62+1.5,don:0,c:[]});
let ken=[];for(const y of yollar){let b=null,l=[];const kapat=d=>{if(l.length>1){let L=0;for(let i=1;i<l.length;i++)L+=uz(...l[i],...l[i-1]);if(L>5)ken.push({p:l,n:[b,d],w:y.w,ana:y.t==='ana',L})}b=d;l=[]};
 for(let i=0;i<y.p.length-1;i++){const[a,c]=y.p[i],[d,e]=y.p[i+1],n=Math.max(1,Math.ceil(uz(a,c,d,e)/1.5));for(let j=0;j<n;j++){const x=a+(d-a)*j/n,z=c+(e-c)*j/n,k=dug.find(q=>uz(q.x,q.z,x,z)<q.r);if(k){if(k!==b||l.length)kapat(k)}else l.push([x,z])}}l.push(y.p[y.p.length-1]);kapat(null)}
// çıkmaz yollar budanır
for(let t=0;t<30;t++){const o=ken.length;ken=ken.filter(k=>k.n[0]&&k.n[1]&&k.n.every(d=>ken.filter(q=>q.n.includes(d)).length>1));if(o===ken.length)break}
for(const k of ken){k.p=k.p.filter((q,i)=>i%2===0||i===k.p.length-1);k.n[0].c.push([k,0]);k.n[1].c.push([k,1])}
// kenarın bir yönünün şeridi: yolun sağı
const serit=(k,ters,ic)=>{const l=ters?[...k.p].reverse():k.p,o=k.ana?(ic?3.9:8.1):1.95;return l.map((p,i)=>{const a=l[Math.max(0,i-1)],b=l[Math.min(l.length-1,i+1)],n=uz(...a,...b)||1;return[p[0]-(b[1]-a[1])/n*o,p[1]+(b[0]-a[0])/n*o]})};
const sec=l=>l[R()*l.length|0];
// iki şerit arasına dönüş: kavşakta eğri, dönel kavşakta halka boyunca saat yönünün tersine
function bagla(d,a,b,da,db){let l=[];const a0=Math.atan2(a[0]-d.x,a[1]-d.z),fark=((Math.atan2(b[0]-d.x,b[1]-d.z)-a0)%6.28318+6.28318)%6.28318;if(d.don&&fark>1.05){let u=Math.atan2(a[0]-d.x,a[1]-d.z)+.42,v=Math.atan2(b[0]-d.x,b[1]-d.z)-.42;while(v<u)v+=6.28318;while(v-u>6.28318)v-=6.28318;const n=Math.max(1,Math.ceil((v-u)*d.don/2.6));for(let i=0;i<=n;i++){const t=u+(v-u)*i/n;l.push([d.x+Math.sin(t)*d.don,d.z+Math.cos(t)*d.don])}l=[a,...l,b];for(let t=0;t<2;t++){const o=[l[0]];for(let i=0;i<l.length-1;i++){const p=l[i],q=l[i+1];o.push([p[0]*.75+q[0]*.25,p[1]*.75+q[1]*.25],[p[0]*.25+q[0]*.75,p[1]*.25+q[1]*.75])}o.push(l[l.length-1]);l=o}return l.slice(1,-1)}
 const k=uz(...a,...b)*.42,p1=[a[0]+da[0]*k,a[1]+da[1]*k],p2=[b[0]-db[0]*k,b[1]-db[1]*k],n=Math.max(3,Math.ceil(k*2.4/1.6));for(let i=1;i<n;i++){const t=i/n,m=1-t;l.push([0,1].map(j=>m*m*m*a[j]+3*m*m*t*p1[j]+3*m*t*t*p2[j]+t*t*t*b[j]))}return l}
const yon=(a,b)=>{const n=uz(...a,...b)||1;return[(b[0]-a[0])/n,(b[1]-a[1])/n]};
// ---------- modeller: A boyanan gövde, B cam, teker, ayrıntı ----------
const C=new T.Color(),yap=()=>({p:[],n:[],c:[],i:[]}),va=new T.Vector3(),vb=new T.Vector3();
const dort=(k,a,b,c,d,r)=>{const s=k.p.length/3;va.set(c[0]-a[0],c[1]-a[1],c[2]-a[2]);vb.set(d[0]-b[0],d[1]-b[1],d[2]-b[2]);va.cross(vb).normalize();C.setHex(r);for(const q of[a,b,c,d]){k.p.push(...q);k.n.push(va.x,va.y,va.z);k.c.push(C.r,C.g,C.b)}k.i.push(s,s+1,s+2,s,s+2,s+3)};
// kesit dizisi [z, yalt, yüst, yarım en alt, yarım en üst]: önden arkaya kaplanır
const kabuk=(k,L,r,uc=1)=>{for(let i=0;i<L.length-1;i++){const[a,y0,y1,w0,w1]=L[i],[b,Y0,Y1,W0,W1]=L[i+1];dort(k,[w0,y0,a],[W0,Y0,b],[W1,Y1,b],[w1,y1,a],r);dort(k,[-W0,Y0,b],[-w0,y0,a],[-w1,y1,a],[-W1,Y1,b],r);dort(k,[w1,y1,a],[W1,Y1,b],[-W1,Y1,b],[-w1,y1,a],r)}if(uc){const f=L[0],g=L[L.length-1];dort(k,[-f[3],f[1],f[0]],[f[3],f[1],f[0]],[f[4],f[2],f[0]],[-f[4],f[2],f[0]],r);dort(k,[g[3],g[1],g[0]],[-g[3],g[1],g[0]],[-g[4],g[2],g[0]],[g[4],g[2],g[0]],r)}};
const yama=(k,x,y,z,w,h,r,yn)=>dort(k,[x-w/2*yn,y,z],[x+w/2*yn,y,z],[x+w/2*yn,y+h,z],[x-w/2*yn,y+h,z],r);
const teker=(k,x,z,r)=>{const n=10,o=x>0?1:-1;for(let i=0;i<n;i++){const a=i/n*6.283,b=(i+1)/n*6.283,p=(t,q,e)=>[x+e,r+Math.cos(t)*q,z+Math.sin(t)*q];dort(k,p(a,r,o*.12),p(b,r,o*.12),p(b,r,-o*.3),p(a,r,-o*.3),0x141518);dort(k,p(a,r,o*.12),p(b,r,o*.12),p(b,r*.58,o*.13),p(a,r*.58,o*.13),0x1c1d20);dort(k,p(a,r*.58,o*.13),p(b,r*.58,o*.13),p(b,.02,o*.1),p(a,.02,o*.1),i%2?0x9a9fa5:0x6e747a)}};
const ONF=0xf6f4e8,ARF=0xb01c22,CAM=0x1a232c;
const araba=ht=>{const a=yap(),b=yap(),z=ht?2.75:3.25,w=1.3;kabuk(a,[[z,.5,.92,w*.86,w*.8],[z-.35,.42,1.16,w*.98,w*.9],[z-1.5,.4,1.32,w,w*.94],[z-2.1,.4,1.4,w,w*.94],[-z+1.6,.4,1.46,w,w*.94],[-z+.4,.42,1.4,w*.98,w*.92],[-z,.5,ht?1.35:1.12,w*.88,w*.84]],0xffffff);
 // cam kuşağı ve boyalı tavan
 const o=z-1.75,ar=ht?-z+.25:-z+1.25,t0=o-1.35,t1=ar+(ht?.55:1.05);kabuk(b,[[o,1.3,1.36,w*.9,w*.9],[t0,1.36,2.1,w*.92,w*.76],[t1,1.4,2.12,w*.92,w*.76],[ar,1.38,1.44,w*.9,w*.9]],CAM);kabuk(a,[[t0+.12,2.08,2.17,w*.77,w*.74],[t1-.12,2.09,2.18,w*.77,w*.74]],0xffffff);
 for(const s of[1,-1])for(const q of[t0,(t0+t1)/2-.1,t1])dort(a,[s*w*.935,1.38,q+.09],[s*w*.935,1.38,q-.09],[s*w*.775,2.1,q-.09],[s*w*.775,2.1,q+.09],0xffffff);
 for(const s of[1,-1]){for(const q of[z-1.15,-z+1.2])teker(b,s*(w-.05),q,.5);yama(b,s*.82,.86,z-.02,.42,.2,ONF,1);yama(b,s*.86,ht?1.05:.9,-z-.012,.36,.24,ARF,-1);dort(b,[s*(w+.02),1.42,o-.5],[s*(w+.26),1.42,o-.5],[s*(w+.26),1.62,o-.5],[s*(w+.02),1.62,o-.5],0x22262a)}
 yama(b,0,.58,z+.005,1.1,.22,0x15181b,1);yama(b,0,.6,z+.012,.6,.15,0xe8e8e8,1);yama(b,0,.66,-z-.012,.6,.15,0xe8e8e8,-1);return{a,b,L:z*2,w:w*2,f:[z,.95,.82],k:[-z,1,.86]}};
const dolmus=()=>{const a=yap(),b=yap(),z=4,w=1.5;kabuk(a,[[z,.55,1.1,w*.9,w*.86],[z-.3,.5,1.65,w*.98,w*.93],[z-1.1,.48,1.8,w,w*.97],[-z+.1,.48,1.8,w,w*.97],[-z,.55,1.78,w*.96,w*.94]],0xffffff);kabuk(b,[[z-.95,1.75,1.85,w*.94,w*.92],[z-1.85,1.8,2.85,w*.97,w*.9],[-z+.12,1.8,2.85,w*.97,w*.92]],CAM);kabuk(a,[[z-1.8,2.82,3.25,w*.91,w*.84],[-z+.1,2.82,3.25,w*.93,w*.86]],0xffffff);for(const s of[1,-1]){for(let i=0;i<5;i++){const q=z-2+(-z*2+2.3)*i/4;dort(a,[s*w*.985,1.78,q+.1],[s*w*.985,1.78,q-.1],[s*w*.925,2.86,q-.1],[s*w*.925,2.86,q+.1],0xffffff)}dort(b,[s*w*1.008,1.28,z-1.2],[s*w*1.008,1.28,-z+.15],[s*w*1.0,1.5,-z+.15],[s*w*1.0,1.5,z-1.2],0x1f5fae);for(const q of[z-1.35,-z+1.6])teker(b,s*(w-.05),q,.55);yama(b,s*1.05,.95,z+.004,.4,.28,ONF,1);yama(b,s*1.2,1.1,-z-.01,.24,.5,ARF,-1)}yama(b,0,2.88,z-1.76,1.7,.28,0xf2b21a,1);yama(b,0,.86,z+.006,1.25,.2,0x1c2024,1);yama(b,0,.62,z+.01,.66,.16,0xe8e8e8,1);yama(b,0,.8,-z-.01,.66,.16,0xe8e8e8,-1);yama(b,0,1.85,-z-.0,1.9,.8,CAM,-1);return{a,b,L:z*2,w:w*2,f:[z,1.1,1.05],k:[-z,1.35,1.2]}};
const otobus=()=>{const a=yap(),b=yap(),z=7.4,w=1.75;kabuk(a,[[z,.6,1.75,w*.96,w*.94],[z-.2,.5,1.8,w,w*.99],[-z+.1,.5,1.8,w,w*.99],[-z,.6,1.8,w*.97,w*.96]],0xffffff);kabuk(b,[[z,1.72,3.55,w*.94,w*.88],[z-.25,1.76,3.6,w*.985,w*.95],[-z+.12,1.76,3.6,w*.985,w*.95]],CAM);kabuk(a,[[z-.02,3.5,4.05,w*.93,w*.84],[-z,3.5,4.05,w*.96,w*.88]],0xffffff);kabuk(a,[[z-3,4.02,4.4,w*.7,w*.62],[z-6,4.02,4.4,w*.7,w*.62]],0xffffff);for(const s of[1,-1]){for(let i=0;i<8;i++){const q=z-1.7+(-z*2+1.9)*i/7;dort(a,[s*w*1.0,1.76,q+.09],[s*w*1.0,1.76,q-.09],[s*w*.965,3.6,q-.09],[s*w*.965,3.6,q+.09],0xffffff)}dort(b,[s*w*1.006,.95,z-.2],[s*w*1.006,.95,-z+.1],[s*w*1.004,1.3,-z+.1],[s*w*1.004,1.3,z-.2],0xc8281e);for(const q of[z-2.6,-z+3.2])teker(b,s*(w-.05),q,.68);yama(b,s*1.3,.95,z+.01,.45,.3,ONF,1);yama(b,s*1.45,1.1,-z-.01,.3,.55,ARF,-1)}for(const q of[z-1.2,-.4])dort(b,[-w*1.01,.62,q+.65],[-w*1.01,.62,q-.65],[-w*.99,3.3,q-.65],[-w*.99,3.3,q+.65],0x2c3842);yama(b,0,3.62,z+.0,2.1,.36,0xf2b21a,1);yama(b,0,2.1,-z-.01,2.4,1.2,CAM,-1);yama(b,0,.7,z+.012,.7,.17,0xe8e8e8,1);return{a,b,L:z*2,w:w*2,f:[z,1.1,1.3],k:[-z,1.4,1.45]}};
const geo=k=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(k.p,3));g.setAttribute('normal',new T.Float32BufferAttribute(k.n,3));g.setAttribute('color',new T.Float32BufferAttribute(k.c,3));g.setIndex(k.i);return g};
const mA=new T.MeshPhongMaterial({vertexColors:true,shininess:70,specular:0x55595e,side:T.DoubleSide}),mB=new T.MeshPhongMaterial({vertexColors:true,shininess:60,specular:0x4a5058,side:T.DoubleSide});
// taksi: tepe lambası ve damalı şerit
const taksi=()=>{const m=araba(0),b=m.b;dort(b,[-.42,2.18,.2],[.42,2.18,.2],[.36,2.5,.14],[-.36,2.5,.14],0xfff2c0);dort(b,[.42,2.18,-.2],[-.42,2.18,-.2],[-.36,2.5,-.14],[.36,2.5,-.14],0xfff2c0);for(const s of[1,-1]){dort(b,[s*.42,2.18,.2],[s*.42,2.18,-.2],[s*.36,2.5,-.14],[s*.36,2.5,.14],0xfff2c0);for(let i=0;i<14;i++)for(const j of[0,1]){if((i+j)%2)continue;const z=1.55-i*.24,y=.98+j*.13;dort(b,[s*1.312,y,z],[s*1.312,y,z-.24],[s*1.312,y+.13,z-.24],[s*1.312,y+.13,z],0x17191c)}}dort(b,[-.36,2.5,.14],[.36,2.5,.14],[.36,2.5,-.14],[-.36,2.5,-.14],0xf0e0a0);return m};
const TIP=[[araba(0),16],[araba(1),14],[dolmus(),9],[otobus(),5],[taksi(),12]].map(([m,cok])=>{const o=[m.a,m.b].map((k,i)=>{const q=new T.InstancedMesh(geo(k),i?mB:mA,cok);q.instanceMatrix.setUsage(T.DynamicDrawUsage);q.frustumCulled=false;q.castShadow=!i;q.receiveShadow=true;q.count=0;q.matrixAutoUpdate=false;G.add(q);return q});return{...m,o,cok,n:0}});
const RENK=[0xf2f2ee,0xf2f2ee,0xc4c8cc,0x8e9399,0x2a2d32,0x8e1f2b,0x23406e,0x5a6b4c,0xd8cdb4,0xb8622a];for(const t of TIP)t.o[0].instanceColor=new T.InstancedBufferAttribute(new Float32Array(t.cok*3).fill(1),3);
// farlar: gece önde beyaz, arkada kırmızı parıltı
const FN=N*4,fp=new Float32Array(FN*3),fc=new Float32Array(FN*3),fg=new T.BufferGeometry();fg.setAttribute('position',new T.BufferAttribute(fp,3));fg.setAttribute('color',new T.BufferAttribute(fc,3));const fm=new T.PointsMaterial({map:softTex,size:1.7,vertexColors:true,transparent:true,opacity:0,depthWrite:false,blending:T.AdditiveBlending}),fpt=new T.Points(fg,fm);fpt.frustumCulled=false;fpt.visible=false;G.add(fpt);
// ---------- araçlar ----------
const buyuk=t=>t===2||t===3,L=[],YOK=-1e6;for(let i=0;i<N;i++){const d={x:0,z:-3000,w:1,d:1,a:0,type:3,h:-1,arac:1,trf:1,alt:YOK,ust:YOK};W.walls.push(d);L.push({i,var:false,duvar:d})}
const P=(c,s)=>{const q=c.q;s=Math.max(0,Math.min(q[q.length-1],s));let a=0,b=q.length-1;while(b-a>1){const m=a+b>>1;q[m]<=s?a=m:b=m}const k=(s-q[a])/((q[b]-q[a])||1),p=c.p[a],r=c.p[b];return[p[0]+(r[0]-p[0])*k,p[1]+(r[1]-p[1])*k,c.hz[b]]};
const ekle=(c,l,h,e)=>{for(const p of l){const n=c.p.length,d=n?uz(...p,...c.p[n-1]):0;if(n&&d<.05)continue;c.p.push(p);c.q.push(n?c.q[n-1]+d:0);c.hz.push(h);c.e.push(e)}};
function uzat(c){while(c.rota?.length||c.q[c.q.length-1]-c.s<75&&!(c.hd&&c.dur!=null)){const d=c.k.n[c.t?0:1],s=d.c.filter(([k])=>k!==c.k),ro=c.rota?.shift(),[k,u]=ro||sec(s.length?s:d.c),ic=k.ana&&!ro?(buyuk(c.tip)?0:c.k.ana?c.ic:R()<.5):0,l=serit(k,u,ic),n=c.p.length,e=[k,u,ic];ekle(c,bagla(d,c.p[n-1],l[0],yon(c.p[n-2],c.p[n-1]),yon(l[0],l[1])),d.don?7:5.6,e);ekle(c,l,k.ana?13.5:9.5,e);c.k=k;c.t=u;c.ic=ic;if(ro&&!c.rota.length){c.rota=null;durak(c)}}
 if(c.s>90){let i=0;while(c.q[i+1]<c.s-40)i++;if(i>12){const o=c.q[i];c.p.splice(0,i);c.hz.splice(0,i);c.q.splice(0,i);c.e.splice(0,i);if(c.dur!=null)c.dur-=o;for(let j=0;j<c.q.length;j++)c.q[j]-=o;c.s-=o}}}
// hedefe en yakın durma noktası: son kenar üzerinde
function durak(c){let b=-1,bd=1e9;const e=c.e[c.e.length-1];for(let i=c.p.length-1;i>=0&&c.e[i]===e;i--){if(c.q[i]<c.s+4)break;const d=uz(...c.p[i],c.hd.x,c.hd.z);if(d<bd){bd=d;b=i}}if(b<0)b=c.p.length-1;c.dur=Math.min(c.q[b],c.q[c.q.length-1]-1)}
// yolun ilerisindeki fazlalık atılır: araç üzerinde bulunduğu parçanın sonuna kadar gider
function kes(c){let i=0;while(i<c.q.length-1&&c.q[i]<c.s+c.l*.5+9)i++;const e=c.e[i];while(i<c.e.length-1&&c.e[i+1]===e)i++;for(const k of['p','q','hz','e'])c[k].length=i+1;[c.k,c.t,c.ic]=e;c.rota=null;c.dur=null}
const ornek=[];for(const k of ken)for(const u of[0,1])ornek.push([k,u,serit(k,u,0)]);
const yakin=(x,z)=>ornek.map(([k,u,l])=>{let d=1e9,i=0;l.forEach((p,j)=>{const q=uz(...p,x,z);if(q<d){d=q;i=j}});return{k,u,d,i,l}}).sort((a,b)=>a.d-b.d);
// şerit ağında en kısa yol: c'nin bulunduğu parçanın sonundan hedefin parçasına
function rotaBul(c,h){const Y=yakin(h.x,h.z),en=Y[0].d,A=Y.filter(y=>y.d<en+9),D=new Map(),kod=(k,u)=>ken.indexOf(k)*2+u,bas=kod(c.k,c.t),q=[[0,bas]];D.set(bas,[0,-1]);const bit=new Set();
 while(q.length){let m=0;for(let i=1;i<q.length;i++)if(q[i][0]<q[m][0])m=i;const[v,n]=q.splice(m,1)[0];if(bit.has(n))continue;bit.add(n);const k=ken[n>>1],d=k.n[n&1?0:1],s=d.c.filter(([o])=>o!==k);for(const[o,u]of s.length?s:d.c){const j=kod(o,u),w=v+o.L/(o.ana?13:9)+2;if(!D.has(j)||D.get(j)[0]>w){D.set(j,[w,n]);q.push([w,j])}}}
 // hedef bulunulan parçada ve ilerideyse doğrudan
 const son=c.e[c.e.length-1];for(const y of A)if(y.k===c.k&&y.u===c.t){for(let i=c.p.length-1;i>=0&&c.e[i]===son;i--)if(c.q[i]>c.s+c.l+8&&uz(...c.p[i],h.x,h.z)<en+7){c.hd=h;c.rota=null;durak(c);return true}}
 let b=null,bw=1e9;for(const y of A){const j=kod(y.k,y.u);let w;if(j===bas){w=1e9;for(const[o,u]of y.k.n[y.u?0:1].c)for(const[n,[v]]of D)if(ken[n>>1].n[n&1?0:1]===y.k.n[y.u?1:0]&&n>>1!==ken.indexOf(y.k))w=Math.min(w,v+y.k.L/11)}else if(D.has(j))w=D.get(j)[0]-(y.k.L-y.i/y.l.length*y.k.L)/11;else continue;w+=y.d*.8;if(w<bw){bw=w;b=[y,j]}}
 if(!b)return false;const l=[];let n=b[1];if(n===bas){const nd=b[0].k.n[b[0].u?1:0];let g=-1,gw=1e9;for(const[m,[v]]of D)if(ken[m>>1].n[m&1?0:1]===nd&&m>>1!==bas>>1&&v<gw){gw=v;g=m}if(g<0)return false;l.push([b[0].k,b[0].u]);n=g}while(n!==bas&&n>=0){l.unshift([ken[n>>1],n&1]);n=D.get(n)[1]}
 c.hd=h;c.dur=null;c.rota=l;uzat(c);return true}
const gorur=(x,z)=>{cam.getWorldDirection(va);return(x-cam.position.x)*va.x+(z-cam.position.z)*va.z>-8};
let yk=ken,yX=1e9,yZ=0;
function dogur(c,ilk){if(uz(yX,yZ,me.x,me.z)>30){yX=me.x;yZ=me.z;yk=ken.filter(k=>k.p.some(p=>uz(...p,yX,yZ)<215));if(!yk.length)yk=ken}const say=TIP.map((_,t)=>L.filter(q=>q.var&&q.tip===t).length);for(let e=0;e<40;e++){const k=sec(yk),t=R()<.5?1:0,r=R(),tip=r<.32?0:r<.6?1:r<.75?4:r<.91?2:3;if(say[tip]>=TIP[tip].cok)continue;const ic=k.ana&&!buyuk(tip)&&R()<.5?1:0,l=serit(k,t,ic),j=R()*(l.length-2)|0,[x,z]=l[j],d=uz(x,z,me.x,me.z);if(d>(e<26?165:230)||d<(ilk?22:60)||!ilk&&d<150&&gorur(x,z))continue;if(L.some(q=>q.var&&uz(q.x,q.z,x,z)<17))continue;
  Object.assign(c,{var:true,tip,k,t,ic,p:[],q:[],hz:[],e:[],s:0,v:0,bek:0,tik:0,hay:0,kor:0,hedef:9,l:TIP[tip].L,w:TIP[tip].w,y:null,yuk:0,renk:tip===3?0xf4f4f0:tip===2?0xf6f6f2:tip===4?0xf2b81a:sec(RENK),rota:null,hd:null,dur:null,cagri:0,dn:0,sonra:R()*.2,dr:6+R()*14});ekle(c,l,k.ana?13.5:9.5,[k,t,ic]);c.s=c.q[j]+c.l*.4;uzat(c);c.v=k.ana?9:6;yerles(c,1);return true}return false}
function yerles(c,k){const e=c.l*.31,a=P(c,c.s-e),b=P(c,c.s+e);c.x=(a[0]+b[0])/2;c.z=(a[1]+b[1])/2;c.r=Math.atan2(b[0]-a[0],b[1]-a[1]);const h0=H(a[0],a[1]),h1=H(b[0],b[1]),y=(h0+h1)/2,yu=-Math.atan2(h1-h0,e*2);c.y=c.y==null?y:c.y+(y-c.y)*k;c.yuk+=(yu-c.yuk)*k;const d=c.duvar;d.x=c.x;d.z=c.z;d.a=c.r;d.w=c.w;d.d=c.l;d.R=Math.hypot(c.w,c.l)/2+4;d.h=2.2}
const sil=c=>{if(c===cagrili)cagrili=null;c.var=false;c.duvar.h=-1;c.duvar.z=-3000};
let yaya=[],yT=0,yolcu=null,cagrili=null,inIst=false,vard=false,bT=0,durT=0;
// yolun ilerisi: en yakın engele boşluk ve onun hızı
function bak(c){const D=c.l/2+3+c.v*c.v/11+4,on=[];for(let s=c.l/2+.4;s<D+c.l/2;s+=1.8)on.push([...P(c,c.s+s),s-c.l/2]);const ex=c.x+Math.sin(c.r)*D*.5,ez=c.z+Math.cos(c.r)*D*.5,R0=D*.75+9;let en=1e9,vh=0,kim=null;
 const dene=(x,z,r,v,k)=>{if(uz(x,z,ex,ez)>R0+r)return;for(const o of on){if(o[3]>=en)break;if((o[0]-x)**2+(o[1]-z)**2<r*r){en=o[3];vh=v;kim=k;break}}},yr=c.w/2;
 if(!(c.hay>0))for(const q of L){if(q===c||!q.var)continue;if(uz(q.x,q.z,ex,ez)>R0+q.l/2)continue;const f=Math.atan2(Math.sin(q.r-c.r),Math.cos(q.r-c.r)),es=Math.abs(f)<.7,on_=(q.x-c.x)*Math.sin(c.r)+(q.z-c.z)*Math.cos(c.r);if(es&&(on_<-.3||on_<.3&&c.i<q.i))continue;if(Math.abs(f)>2.5)continue;if(!es&&c.i<q.i&&uz(c.x,c.z,q.x,q.z)>(c.l+q.l)/2+1.5)continue;const n=q.l>10?3:1;for(let i=-n;i<=n;i++){const e=i/n*(q.l/2-q.w*.35);dene(q.x+Math.sin(q.r)*e,q.z+Math.cos(q.r)*e,yr+q.w/2-.15,es?q.v*Math.cos(f):0,q)}}
 for(const o of oyun.insanlar()){if(o.ko||o===me&&yolcu)continue;const a=arac.L.find(a=>a===arac.ben&&o===me||a.surucu&&a.surucu===o.uid);if(!a)dene(o.x,o.z,yr+1.15,0,'oyuncu')}
 for(const a of arac.L){if(uz(a.x,a.z,ex,ez)>R0+4)continue;const ko=Math.cos(a.r-c.r);for(const e of[-2.6,0,2.6])dene(a.x+Math.sin(a.r)*e,a.z+Math.cos(a.r)*e,yr+1.6,Math.max(0,a.v*ko),a===arac.ben?'oyuncu':a)}
 for(const s of yaya)dene(s.x,s.z,yr+.75,0,s);
 c.bos=en;c.on=kim;return en>1e8?99:Math.sqrt(vh*vh+2*6.5*Math.max(0,en-2.4))}
let sonX=0,sonZ=0,ilk=true,kapali=true,gT=0;const O=new T.Object3D();O.rotation.order='YXZ';
function step(dt){const ac=me.x>700;if(!ac){if(!kapali){kapali=true;ilk=true;for(const c of L)sil(c);for(const t of TIP)for(const o of t.o)o.count=0;fpt.visible=false;b1.hidden=b2.hidden=true}return}
 if(!ilk&&uz(sonX,sonZ,me.x,me.z)>120){ilk=true;for(const c of L)if(c!==yolcu)sil(c)}sonX=me.x;sonZ=me.z;
 if(ilk){ilk=false;for(const c of L)if(!c.var)dogur(c,true)}kapali=false;
 if((yT-=dt)<=0){yT=.4;yaya=W.halk.siv.filter(s=>s.t>1&&s.durum!=='ev'&&Math.abs(s.x-me.x)<300&&Math.abs(s.z-me.z)<300&&W.asfalt(s.x,s.z));gT=0}
 const geceMi=W.gun.lamba;for(const t of TIP)t.n=0;let f=0;
 for(const c of L){if(!c.var){if(gT<2){gT++;dogur(c,false)}if(!c.var)continue}const d=uz(c.x,c.z,me.x,me.z);if(d>255&&c!==yolcu){sil(c);continue}
  if((c.sonra-=dt)<=0){c.sonra=.12;c.hedef=bak(c)}c.hay-=dt;
  let vm=P(c,c.s)[2];for(const s of[4,9,16,26]){const h=P(c,c.s+s+c.l/2)[2];vm=Math.min(vm,Math.sqrt(h*h+2*4.5*s))}if(c.tip===3)vm*=.82;vm*=c===yolcu?1.25:.92+(c.i%5)*.045;if(c.dur!=null){const k=c.dur-c.s;vm=k<.7?0:Math.min(vm,Math.sqrt(2*3.6*k)+.25)}if(c===yolcu&&(inIst||c.dur==null&&!c.rota))vm=0;
  // dolmuş ve otobüs ara sıra yolcu alır
  if(buyuk(c.tip)&&c.dur==null&&c!==yolcu&&(c.dr-=dt)<0){if(c.bek>0){c.bek-=dt;vm=0;c.dr=0;if(c.bek<=0)c.dr=22+R()*26}else if(c.k.ana&&P(c,c.s)[2]>10&&P(c,c.s+16)[2]>10){c.bek=3.2;c.dr=-.01}else c.dr=2}
  const he=Math.min(vm,c.hedef),fr=c.v>he+.4;c.v+=Math.max(-13*dt,Math.min((c.tip===3?3:4.6)*dt,he-c.v));if(c.v<.05)c.v=0;c.fr=fr||c.v<.3;
  if(c.v<.4&&c.bek<=0){c.tik+=dt;if(c.on==='oyuncu'&&c.tik>2.2&&(c.kor-=dt)<=0){c.kor=3.5+R()*4;if(d<70)korna(c,c.tip)}
   if(c.tik>5&&c.on&&c.on.duvar&&c.on.var!=null&&Math.cos(c.on.r-c.r)<.75){c.hay=2.2;c.tik=0;if(d>110)sil(c)}}else c.tik=0;
  if(!c.var)continue;c.s+=c.v*dt;uzat(c);yerles(c,Math.min(1,dt*9));if(c===yolcu)tasi(c);
  const t=TIP[c.tip];if(t.n<t.cok){O.position.set(c.x,c.y+.03,c.z);O.rotation.set(c.yuk,c.r,0);O.updateMatrix();t.o[0].setMatrixAt(t.n,O.matrix);t.o[1].setMatrixAt(t.n,O.matrix);t.o[0].setColorAt(t.n,C.setHex(c.renk));t.n++}
  if(geceMi>.02||c.fr){const e=O.matrix.elements;for(const[z,y,x,on]of[[...t.f,1],[...t.k,0]])for(const s of[1,-1]){const X=x*s,Z=z+(on?.12:-.12),i=f*3;fp[i]=e[0]*X+e[4]*y+e[8]*Z+e[12];fp[i+1]=e[1]*X+e[5]*y+e[9]*Z+e[13];fp[i+2]=e[2]*X+e[6]*y+e[10]*Z+e[14];const g=on?geceMi:Math.max(geceMi*.4,c.fr?.75:0);fc[i]=g*(on?1:.95);fc[i+1]=g*(on?.95:.1);fc[i+2]=g*(on?.82:.06);f++}}}
 for(const t of TIP){for(const o of t.o){o.count=t.n;o.instanceMatrix.needsUpdate=true}t.o[0].instanceColor.needsUpdate=true}
 fg.setDrawRange(0,f);fg.attributes.position.needsUpdate=fg.attributes.color.needsUpdate=true;fpt.visible=f>0;fm.opacity=.9;dugme(dt)}
// ---------- yolculuk ----------
const b1=$('taksi'),b2=$('takin'),AD=c=>c.tip===2?['Dolmuş','DOLMUŞ']:['Taksi','TAKSİ'],E=c=>c.tip===2?'DOLMUŞA':'TAKSİYE';let durum='',sonR=0;
const yaz=(d,t,k)=>{if(durum===d+t)return;durum=d+t;b1.hidden=!d;b1.dataset.d=d;b1.textContent=t;b1.classList.toggle('sade',!!k)};
// oyuncunun yanından geçecek araç: yol üzerindeki en yakın nokta
const gececek=(c,m)=>{let bd=1e9,bs=0;for(let i=0;i<c.p.length;i++){const s=c.q[i]-c.s;if(s<c.v*c.v/7+4)continue;if(s>m)break;const d=uz(...c.p[i],me.x,me.z);if(d<bd){bd=d;bs=c.q[i]}}return bd<13?bs:null};
function cagir(tip){const Y=yakin(me.x,me.z)[0];if(!Y||Y.d>16){say('Taksi için cadde kenarına çık');return}
 let b=null,bd=1e9;for(const c of L){if(!c.var||c.tip!==tip||c.dur!=null||c.bek>0)continue;const s=gececek(c,110);if(s!=null&&s-c.s<bd){bd=s-c.s;b=c;c.sd=s}}
 if(b){b.dur=b.sd;b.hd=null}else{if(tip!==4)return;
  // yakında boş taksi yok: şeridin gerisinden, görünmeyen bir yerden gelir
  let k=Y.k,u=Y.u,top=Y.i/Y.l.length*k.L;const zin=[[k,u]];while(top<95&&zin.length<5){const d=k.n[u?1:0],s=d.c.filter(([o])=>o!==k);if(!s.length)break;const[o,v]=sec(s);k=o;u=v?0:1;zin.unshift([k,u]);top+=k.L}
  const aday=L.filter(c=>c!==yolcu&&(!c.var||uz(c.x,c.z,me.x,me.z)>120)&&TIP[4].cok>L.filter(q=>q.var&&q.tip===4).length||c.var&&c.tip===4&&c!==yolcu&&uz(c.x,c.z,me.x,me.z)>90).sort((a,b)=>(a.var?1:0)-(b.var?1:0)||uz(b.x,b.z,me.x,me.z)-uz(a.x,a.z,me.x,me.z));const c=aday[0]||L.find(c=>c!==yolcu&&!c.var);if(!c){say('Şu an boş taksi yok, birazdan dene');return}
  Object.assign(c,{var:true,tip:4,k,t:u,ic:0,p:[],q:[],hz:[],e:[],s:0,v:7,bek:0,tik:0,hay:0,kor:0,hedef:9,l:TIP[4].L,w:TIP[4].w,y:null,yuk:0,renk:0xf2b81a,sonra:0,dr:20,rota:null,dur:null,dn:0});const l=serit(k,u,0);ekle(c,l,k.ana?13.5:9.5,[k,u,0]);const L0=c.q[c.q.length-1];c.s=Math.max(c.l*.6,Math.min(L0-6,zin.length>1?Math.max(0,top-100):Math.max(0,Y.i/Y.l.length*L0-60)));c.hd={x:me.x,z:me.z};if(zin.length>1){c.rota=zin.slice(1);uzat(c)}else durak(c);yerles(c,1);b=c}
 cagrili=b;durT=0;navigator.vibrate?.(20);say(AD(b)[0]+' geliyor, kaldırımda bekle')}
const birak=c=>{c.dur=null;c.hd=null;c.rota=null;if(cagrili===c)cagrili=null;uzat(c)};
function bin(c){if(me.dead||yolcu)return;cagrili=null;yolcu=c;c.dur=null;c.hd=null;inIst=vard=false;setScope(false);me.st=0;me.vx=me.vy=me.vz=0;me.fps=false;harita.bitir();$('wrap').classList.add('yolcuda');sonR=c.r;yaw(c.r+Math.PI);pitch(.28);applyView();navigator.vibrate?.(25);say('Haritadan gideceğin yere dokun');harita.ac(true)}
function tasi(c){me.x=c.x;me.z=c.z;me.y=c.y+.35;me.r=c.r;me.ground=true;me.vx=Math.sin(c.r)*c.v;me.vz=Math.cos(c.r)*c.v;kokKoy(true);
 if(c.v<.3){if(inIst)in_();else if(c.dur!=null&&c.dur-c.s<.8&&!vard){vard=true;const h=c.asil;in_();if(h&&uz(h.x,h.z,me.x,me.z)>14)say('Geldik! Gerisini haritadaki çizgiden yürü'),harita.git(h);else say('Geldik!')}}}
function in_(){const c=yolcu;if(!c)return false;yolcu=null;inIst=false;$('wrap').classList.remove('yolcuda');const s=Math.sin(c.r),q=Math.cos(c.r);let y=null;for(let w=c.w/2+1;w<16&&!y;w+=.6)for(const yn of[-1,1]){if(y||yn>0&&w<9)continue;const p={x:c.x+q*w*yn,z:c.z-s*w*yn},o={...p};oyun.collide(o,.6,H(p.x,p.z));if(uz(o.x,o.z,p.x,p.z)<.1&&!W.asfalt(p.x,p.z))y=p}
 for(let r=4;r<60&&!y;r+=1.5)for(let i=0;i<20&&!y;i++){const a=i*.314,p={x:c.x+Math.sin(a)*r,z:c.z+Math.cos(a)*r},o={...p};oyun.collide(o,.6,H(p.x,p.z));if(uz(o.x,o.z,p.x,p.z)<.1&&!W.asfalt(p.x,p.z))y=p}
 y??={x:c.x-q*3,z:c.z+s*3};me.x=y.x;me.z=y.z;me.y=H(y.x,y.z);me.vx=me.vy=me.vz=0;me.r=c.r;kokKoy();me.fps=fps();harita.bitir();applyView();birak(c);durT=0;return true}
// haritada seçilen yer
function git(h,ad){const c=yolcu;if(!c)return false;if(!(h.x>640)){say('Taksi yalnız Urfa City içinde gider');return true}kes(c);c.asil=h;if(!rotaBul(c,{x:h.x,z:h.z})){say('Oraya araç yolu yok, başka yer seç');return true}
 const yol=[{x:c.x,z:c.z}],q=[0];for(let i=0;i<c.p.length;i++){if(c.q[i]<=c.s||c.q[i]>c.dur)continue;const p={x:c.p[i][0],z:c.p[i][1]};q.push(q[q.length-1]+uz(p.x,p.z,yol[yol.length-1].x,yol[yol.length-1].z));yol.push(p)}if(yol.length<2)yol.push({x:c.x+.1,z:c.z}),q.push(.1);harita.basla({yol,q,L:q[q.length-1],hedef:yol[yol.length-1],s:0},ad);inIst=vard=false;say(AD(c)[0]+' yola çıktı');return true}
function dugme(dt){if(yolcu){const c=yolcu;b2.hidden=inIst;$('bin').hidden=true;c.dur==null&&!c.rota?yaz('sec','YER SEÇ'):c.dur-c.s>40?yaz('atla','HEMEN VAR'):yaz('','');return}b2.hidden=true;
 if((bT-=dt)>0)return;bT=.2;if(me.ko||me.dead||arac.ben||bitti()||W.kat||!$('bin').hidden||!$('lift').hidden){yaz('','');return}
 const c=cagrili;if(c){const d=uz(c.x,c.z,me.x,me.z);if(c.v<.6&&d<c.l/2+8){durT+=.2;if(durT>25){say(AD(c)[0]+' beklemekten vazgeçti');birak(c);return}yaz('bin',E(c)+' BİN')}else{if(c.v<.3&&c.dur-c.s<1){durT+=.2;if(durT>25)birak(c)}if(d>150||!c.var)birak(c);yaz('iptal',AD(c)[0]+' geliyor · '+Math.max(5,Math.round(d*.665/5)*5)+' m',1)}return}
 const Y=me.x>700&&yakin(me.x,me.z)[0];if(!Y||Y.d>13){yaz('','');return}
 const D=L.find(c=>c.var&&c.tip===2&&c.dur==null&&uz(c.x,c.z,me.x,me.z)<75&&gececek(c,80)!=null);D?yaz('dolmus','DOLMUŞU DURDUR'):yaz('taksi','TAKSİ ÇAĞIR',1)}
b1.onpointerdown=e=>{e.preventDefault();const d=b1.dataset.d;if(d==='taksi')cagir(4);else if(d==='dolmus')cagir(2);else if(d==='iptal'){say('Vazgeçtin');birak(cagrili)}else if(d==='bin')bin(cagrili);else if(d==='sec')harita.ac(true);else if(d==='atla'){const c=yolcu;c.s=c.dur-1;c.v=2;c.y=null;yerles(c,1);sonR=c.r;yaw(c.r+Math.PI);for(const q of L)if(q!==c&&q.var&&uz(q.x,q.z,c.x,c.z)<14)sil(q)}durum='';bT=0};
b2.onpointerdown=e=>{e.preventDefault();if(!yolcu)return;if(yolcu.v<.5)in_();else{inIst=true;say('Müsait bir yerde iniyorsun')}};
const kF=new T.Vector3(),kW=new T.Vector3();
function kamera(dt){const c=yolcu;let f=Math.atan2(Math.sin(c.r-sonR),Math.cos(c.r-sonR));sonR=c.r;let y=yaw()+f;if(!bakiyor()&&c.v>2)y+=Math.atan2(Math.sin(c.r+Math.PI-y),Math.cos(c.r+Math.PI-y))*Math.min(1,dt*.7);yaw(y);const p=Math.max(.06,Math.min(1.1,pitch())),D=c.tip===2?13.5:11;kF.set(c.x,c.y+2.3,c.z);kW.set(c.x+Math.sin(y)*Math.cos(p)*D,c.y+2.3+Math.sin(p)*D,c.z+Math.cos(y)*Math.cos(p)*D);const t=W.kamera(kF,kW);if(t<1)kW.lerpVectors(kF,kW.clone(),Math.max(.12,t-.03));kW.y=Math.max(kW.y,H(kW.x,kW.z)+.7);cam.position.copy(kW);cam.lookAt(kF);cam.updateMatrixWorld()}
return{L,ken,dug,step,TIP,git,in_,kamera,cagir,bin,get yolcu(){return yolcu},get cagrili(){return cagrili},sifirla(){if(yolcu)in_();if(cagrili)birak(cagrili);b1.hidden=b2.hidden=true;durum=''}}}
