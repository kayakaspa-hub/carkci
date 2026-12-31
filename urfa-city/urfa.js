// URFA CITY: Balıklıgöl ve çevresinin yol ağı. Yol çizgileri © OpenStreetMap katkıda bulunanlar (ODbL), 1/4 ölçekle uyarlandı.
// Arazi dunya.bin ve urfa-zemin.webp içindedir; burada asfalt, şeritler, refüj, dönel kavşaklar, tabelalar kurulur.
import{balikliKur}from'./balikli.js';
import{nevaliKur}from'./nevali.js';
import{eskiKur}from'./eskisehir.js';
export async function urfaKur({T,G,H,ANISO,walls,ekle,dalga,rock,lambalar,softTex}){
const V=await fetch('urfa.json').then(r=>{if(!r.ok)throw Error('urfa '+r.status);return r.json()});
const S0=600,HUC=160,tuval=(w,h,f)=>{const k=document.createElement('canvas');k.width=w;k.height=h;const g=k.getContext('2d');f(g,w,h);const t=new T.CanvasTexture(k);t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=ANISO;return t};
let th=77;const R=()=>(th=th*16807%2147483647)/2147483647;
// ---------- asfalt dokuları: x yolun eni, y 12 birimlik boy ----------
const asfalt=(g,w,h)=>{g.fillStyle='#33353a';g.fillRect(0,0,w,h);for(let i=0;i<w*h/26;i++){const v=36+R()*36|0;g.fillStyle=`rgba(${v},${v},${v+3},.55)`;g.fillRect(R()*w,R()*h,1+R()*1.6,1+R()*1.6)}for(let i=0;i<7;i++){const x=R()*w,y=R()*h,r=18+R()*46;for(const o of[-h,0,h]){const q=g.createRadialGradient(x,y+o,0,x,y+o,r);q.addColorStop(0,'rgba(14,15,17,.28)');q.addColorStop(1,'rgba(14,15,17,0)');g.fillStyle=q;g.fillRect(x-r,y+o-r,2*r,2*r)}}};
const cizgi=(g,x,k,h,r,kes)=>{g.fillStyle=r;if(kes)g.fillRect(x-k/2,h*.12,k,h*.46);else g.fillRect(x-k/2,0,k,h)};
const kenar=(g,w,h,b)=>{for(const x of[0,w-b]){g.fillStyle='#8f8b82';g.fillRect(x,0,b,h);g.fillStyle='rgba(40,38,34,.5)';for(let y=0;y<h;y+=h/8)g.fillRect(x,y,b,1.5);g.fillStyle='rgba(20,20,20,.6)';g.fillRect(x?x-1:b,0,2,h)}};
const DOKU={ana:tuval(512,256,(g,w,h)=>{const u=w/23;asfalt(g,w,h);for(const s of[-1,1]){const m=w/2+s*0;cizgi(g,m+s*1.75*u,3.4,h,'#e2b544');cizgi(g,m+s*6*u,3.2,h,'#eceae4',1);cizgi(g,m+s*10.2*u,3,h,'#dcdad4')}kenar(g,w,h,.95*u)}),
 cadde:tuval(256,256,(g,w,h)=>{const u=w/11.5;asfalt(g,w,h);cizgi(g,w/2,3.4,h,'#eceae4',1);for(const s of[-1,1])cizgi(g,w/2+s*4.65*u,2.8,h,'#d8d6d0');kenar(g,w,h,.8*u)}),
 sokak:tuval(256,256,(g,w,h)=>{asfalt(g,w,h);for(const s of[-1,1])cizgi(g,w/2+s*w*.43,2.2,h,'rgba(214,212,206,.75)')}),
 duz:tuval(256,256,asfalt),
 kal:tuval(256,256,(g,w,h)=>{g.fillStyle='#8f897e';g.fillRect(0,0,w,h);for(let j=0;j<8;j++)for(let i=0;i<8;i++){const v=158+R()*30|0,s=(i+j)%4===0;g.fillStyle=s?`rgb(${v-10},${v-46},${v-60})`:`rgb(${v},${v-4},${v-12})`;g.fillRect(i*32+1,j*32+1,30,30)}for(let i=0;i<500;i++){g.fillStyle=`rgba(40,34,28,${R()*.14})`;g.fillRect(R()*w,R()*h,1+R()*5,1+R()*4)}}),
 zeb:tuval(256,128,(g,w,h)=>{g.clearRect(0,0,w,h);for(let i=0;i<8;i++){g.fillStyle='#e6e4de';g.fillRect(i*32+6,4,19,h-8)}}),
 // eski şehir: bazalt ve kireç taşı döşeme, ortada su yolu
 eski:tuval(256,512,(g,w,h)=>{g.fillStyle='#5c554c';g.fillRect(0,0,w,h);const n=22,b=h/n;for(let j=0;j<n;j++){let x=j%2?-14:0;while(x<w){const k=24+((j*31+x)%5+5)%5*4,o=Math.abs(x+k/2-w/2)<24,v=(o?84:138)+R()*34|0;g.fillStyle=o?`rgb(${v},${v},${v+3})`:`rgb(${v},${v-9},${v-24})`;g.fillRect(x+1,j*b+1,k-2,b-2);g.fillStyle='rgba(255,250,235,.12)';g.fillRect(x+1,j*b+1,k-2,2);x+=k}}for(let i=0;i<1500;i++){g.fillStyle=`rgba(${R()<.6?'30,24,18':'240,230,210'},${R()*.16})`;g.fillRect(R()*w,R()*h,1+R()*3,1+R()*2)}for(const x of[0,w-10]){const q=g.createLinearGradient(x?w:0,0,x?w-22:22,0);q.addColorStop(0,'rgba(40,30,20,.45)');q.addColorStop(1,'rgba(40,30,20,0)');g.fillStyle=q;g.fillRect(x?w-22:0,0,22,h)}}),
 eskid:tuval(256,256,(g,w,h)=>{g.fillStyle='#5c554c';g.fillRect(0,0,w,h);for(let j=0;j<11;j++)for(let x=j%2?-14:0;x<w;x+=28){const v=132+R()*36|0;g.fillStyle=`rgb(${v},${v-9},${v-24})`;g.fillRect(x+1,j*w/11+1,26,w/11-2)}for(let i=0;i<700;i++){g.fillStyle=`rgba(${R()<.6?'30,24,18':'240,230,210'},${R()*.16})`;g.fillRect(R()*w,R()*h,1+R()*3,1+R()*2)}}),halka:tuval(256,256,(g,w,h)=>{asfalt(g,w,h);cizgi(g,7,3.2,h,'#e2b544');cizgi(g,w*.52,3,h,'#e4e2dc',1)})};
// uzaktan bakınca yol, sadeleşen arazinin altında kalmasın diye hafifçe kalkar
const mat=(t,o)=>{const m=new T.MeshPhongMaterial({map:t,color:0xe6e6e6,shininess:9,specular:0x1b1c1e,polygonOffset:true,polygonOffsetFactor:-o,polygonOffsetUnits:-o*2});m.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n transformed.y+=min(1.6,distance(cameraPosition,transformed)*.0018);')};m.customProgramCacheKey=()=>'urfayol';return m};
const M={ana:mat(DOKU.ana,3),cadde:mat(DOKU.cadde,3),sokak:mat(DOKU.sokak,3),duz:mat(DOKU.duz,6),eski:mat(DOKU.eski,1),kal:mat(DOKU.kal,2),zeb:Object.assign(mat(DOKU.zeb,8),{transparent:true,alphaTest:.4}),eskid:mat(DOKU.eskid,2),halka:mat(DOKU.halka,7),tas:new T.MeshPhongMaterial({vertexColors:true,shininess:4,specular:0x111111,side:T.DoubleSide})};
// ---------- kurucu: 160 birimlik karolar ----------
const karo=new Map(),kova=(m,x,z)=>{const k=Math.floor(x/HUC)+'|'+Math.floor(z/HUC);let q=karo.get(k);if(!q)karo.set(k,q={x:(Math.floor(x/HUC)+.5)*HUC,z:(Math.floor(z/HUC)+.5)*HUC,p:{}});return q.p[m]??={p:[],n:[],u:[],c:[],i:[]}};
const nrm=(x,z)=>{const a=H(x-2,z)-H(x+2,z),b=H(x,z-2)-H(x,z+2),l=Math.hypot(a,4,b);return[a/l,4/l,b/l]};
const nokta=(k,x,z,u,v,y)=>{const n=nrm(x,z);k.p.push(x,y??H(x,z)+.06,z);k.n.push(...n);k.u.push(u,v);return k.p.length/3-1};
const uzk=(a,b,c,d)=>Math.hypot(a-c,b-d),kavAc=(x,z,p)=>V.donel.some(d=>uzk(x,z,d[0],d[1])<d[2]+p)||V.kav.some(k=>uzk(x,z,k[0],k[1])<k[2]*.62+p);
const zebU=(x,z)=>V.zeb.some(q=>uzk(x,z,q[0],q[1])<4.6);
const ornek=[],kIx=new Map(),kk=(x,z)=>Math.floor(x/24)*4096+Math.floor(z/24);
const RT=new T.Color(),yuz=(k,a,b,c,d,r)=>{const A=new T.Vector3(...a),n=new T.Vector3(...b).sub(A).cross(new T.Vector3(...d).sub(A)).normalize(),s=k.p.length/3;RT.setHex(r);for(const q of[a,b,c,d]){k.p.push(...q);k.n.push(n.x,n.y,n.z);k.c.push(RT.r,RT.g,RT.b)}k.i.push(s,s+1,s+2,s,s+2,s+3)};
for(const y of V.yol){const p=y.p,n=p.length,L=[0];for(let i=1;i<n;i++)L.push(L[i-1]+uzk(...p[i],...p[i-1]));y.L=L;
 y.d=p.map((_,i)=>{const a=p[Math.max(0,i-1)],b=p[Math.min(n-1,i+1)],l=uzk(...a,...b)||1;return[(b[0]-a[0])/l,(b[1]-a[1])/l]});
 p.forEach(([x,z],i)=>{const o={x,z,y,i};ornek.push(o);const k=kk(x,z);kIx.has(k)?kIx.get(k).push(o):kIx.set(k,[o])});
 const kol=Math.max(2,Math.ceil(y.w/2.9)),gen=i=>y.tap?.5+.5*Math.min(1,(L[n-1]-L[i])/34,1):1;y.gen=gen;
 const ic=i=>V.donel.some(d=>uzk(...p[i],d[0],d[1])<d[2]-2.2);
 for(let i=0;i<n-1;i++){if(ic(i)&&ic(i+1))continue;const k=kova(y.t,(p[i][0]+p[i+1][0])/2,(p[i][1]+p[i+1][1])/2),s=[];
  for(const j of[i,i+1])for(let q=0;q<=kol;q++){const o=(q/kol-.5)*y.w*gen(j),x=p[j][0]-y.d[j][1]*o,z=p[j][1]+y.d[j][0]*o;s.push(nokta(k,x,z,q/kol,L[j]/12))}
  for(let q=0;q<kol;q++){const a=s[q],b=s[q+1],c=s[kol+1+q],d=s[kol+2+q];k.i.push(a,b,c,b,d,c)}
  // refüj: ana caddede ortadaki yükseltilmiş ada, kavşaklarda kesilir
  if(y.t==='ana'&&gen(i)>.98&&!kavAc(...p[i],7)&&!kavAc(...p[i+1],7)&&!zebU(...p[i])&&!zebU(...p[i+1])){const t=kova('tas',...p[i]),q=j=>[-1.05,-.8,.8,1.05].map(o=>[p[j][0]-y.d[j][1]*o,H(...p[j])+(Math.abs(o)>1?.02:.3),p[j][1]+y.d[j][0]*o]),a=q(i),b=q(i+1);yuz(t,a[0],b[0],b[1],a[1],0xa9a498);yuz(t,a[1],b[1],b[2],a[2],0x8a8250);yuz(t,a[2],b[2],b[3],a[3],0xa9a498);
   const uc=(e,w)=>yuz(t,w[0],w[1],w[2],w[3],0xa9a498);const kes=q=>kavAc(...q,7)||zebU(...q);if(!i||kes(p[i-1]||p[i]))uc(0,a);if(i===n-2||kes(p[Math.min(n-1,i+2)]))uc(1,b)}}}
// ---------- kavşak dolguları ve dönel kavşaklar ----------
const daire=(m,x,z,r0,r1,f)=>{const k=kova(m,x,z),n=Math.max(20,Math.ceil(r1*2)),h=Math.max(1,Math.ceil((r1-r0)/2.8)),s=k.p.length/3;for(let j=0;j<=h;j++)for(let i=0;i<=n;i++){const a=i/n*6.28318,r=r0+(r1-r0)*j/h,X=x+Math.sin(a)*r,Z=z+Math.cos(a)*r;const[u,v]=f(j/h,a,X,Z);nokta(k,X,Z,u,v)}
 for(let j=0;j<h;j++)for(let i=0;i<n;i++){const a=s+j*(n+1)+i,b=a+n+1;k.i.push(a,b,a+1,a+1,b,b+1)}};
for(const[x,z,w]of V.kav)daire(V.yol.some(y=>y.t!=='eski'&&y.p.some(p=>uzk(x,z,...p)<13))?'duz':'eskid',x,z,0,w*.62,(q,a,X,Z)=>[X/9,Z/9]);
for(const[x,z,r,ri]of V.donel){const tur=Math.round(6.283*(r+ri)/2/12);daire('halka',x,z,ri-.3,r,(q,a)=>[q*.94+.01,a/6.28318*tur]);const y=H(x,z),t=kova('tas',x,z),n=28;for(let i=0;i<n;i++){const P=(q,rr,h)=>[x+Math.sin(q/n*6.28318)*rr,y+h,z+Math.cos(q/n*6.28318)*rr];yuz(t,P(i,ri,-.3),P(i+1,ri,-.3),P(i+1,ri,.34),P(i,ri,.34),i%2?0xd8d4ca:0x3a3b3e);yuz(t,P(i,ri,.34),P(i+1,ri,.34),P(i+1,ri-.5,.34),P(i,ri-.5,.34),0xb4afa3);yuz(t,P(i,ri-.5,.3),P(i+1,ri-.5,.3),P(i+1,ri*.45,1.05),P(i,ri*.45,1.05),0x7f8148);yuz(t,P(i,ri*.45,1.05),P(i+1,ri*.45,1.05),[x,y+1.2,z],[x,y+1.2,z],0x878a4e)}
 // çarpışma: iç adanın kenarına dizilen kısa direkler
 for(let i=0,m=Math.ceil(ri*1.6);i<m;i++)ekle({x:x+Math.sin(i/m*6.283)*(ri-2.2),z:z+Math.cos(i/m*6.283)*(ri-2.2),r:2.2,y,top:y+1.1})}
// ---------- kaldırımlar ve yaya geçitleri ----------
for(const l of V.kal){let s=0;for(let i=0;i<l.length-1;i++){const a=l[i],b=l[i+1],d=uzk(a[0],a[1],b[0],b[1]),k=kova('kal',a[0],a[1]),w=uzk(a[0],a[1],a[2],a[3]),v=[nokta(k,a[0],a[1],0,s/3.2,H(a[0],a[1])+.09),nokta(k,a[2],a[3],w/3.2,s/3.2,H(a[2],a[3])+.09),nokta(k,b[0],b[1],0,(s+d)/3.2,H(b[0],b[1])+.09),nokta(k,b[2],b[3],w/3.2,(s+d)/3.2,H(b[2],b[3])+.09)];const q=(a[2]-a[0])*(b[1]-a[1])-(a[3]-a[1])*(b[0]-a[0]);q<0?k.i.push(v[0],v[1],v[2],v[1],v[3],v[2]):k.i.push(v[0],v[2],v[1],v[1],v[2],v[3]);s+=d}}
for(const[x,z,a,w]of V.zeb){const k=kova('zeb',x,z),n=Math.round(w/2.9),s=Math.sin(a),c=Math.cos(a),v=[];for(let i=0;i<=n;i++)for(const t of[-1.7,1.7]){const o=(i/n-.5)*(w-1.8),X=x+c*o+s*t,Z=z-s*o+c*t;v.push(nokta(k,X,Z,o/9.6+.5,t<0?0:1,H(X,Z)+.08))}for(let i=0;i<n;i++){const q=i*2;k.i.push(v[q],v[q+1],v[q+2],v[q+1],v[q+3],v[q+2])}}
// ---------- tabelalar ----------
const yaz=[],SAT=22,TW=2048,TH=2112,lv=document.createElement('canvas');lv.width=TW;lv.height=TH;const g=lv.getContext('2d');
const levhaYaz=(t,zem,cer='#fff',fs=58)=>{let i=yaz.findIndex(q=>q===t+zem);if(i<0){i=yaz.push(t+zem)-1;const x=(i/SAT|0)*1024,y=i%SAT*96;g.fillStyle=zem;g.fillRect(x,y,1024,96);g.strokeStyle=cer;g.lineWidth=6;g.strokeRect(x+7,y+7,1010,82);g.fillStyle=cer;g.textAlign='center';g.textBaseline='middle';let f=fs;do{g.font='800 '+f+'px "Roboto Condensed",system-ui,sans-serif';f-=3}while(g.measureText(t).width>970);g.fillText(t,x+512,y+51)}const x=(i/SAT|0)/2,y=1-(i%SAT+1)*96/TH;return[x,y,x+.5,y+96/TH]};
const lp={p:[],n:[],u:[],i:[]},levhaKoy=(x,y,z,a,w,h,uv)=>{const s=Math.sin(a),c=Math.cos(a);for(const yn of[1,-1]){const b=lp.p.length/3;for(const[i,j]of[[-1,0],[1,0],[1,1],[-1,1]]){const e=i*w/2*yn;lp.p.push(x+c*e+s*.07*yn,y+j*h,z-s*e+c*.07*yn);lp.n.push(s*yn,0,c*yn);lp.u.push(i<0?uv[0]:uv[2],j?uv[3]:uv[1])}lp.i.push(b,b+1,b+2,b,b+2,b+3)}};
const kutu=(x,y,z,w,h,d,a,r)=>{const t=kova('tas',x,z),s=Math.sin(a),c=Math.cos(a),P=(i,j,k)=>[x+c*i*w/2+s*k*d/2,y+j*h,z-s*i*w/2+c*k*d/2];yuz(t,P(-1,0,1),P(1,0,1),P(1,1,1),P(-1,1,1),r);yuz(t,P(1,0,-1),P(-1,0,-1),P(-1,1,-1),P(1,1,-1),r);yuz(t,P(1,0,1),P(1,0,-1),P(1,1,-1),P(1,1,1),r);yuz(t,P(-1,0,-1),P(-1,0,1),P(-1,1,1),P(-1,1,-1),r);yuz(t,P(-1,1,1),P(1,1,1),P(1,1,-1),P(-1,1,-1),r)};
const boyda=(y,s)=>{const L=y.L;s=Math.max(0,Math.min(L[L.length-1]-.01,s));let i=0;while(L[i+1]<=s)i++;const t=(s-L[i])/(L[i+1]-L[i]);return{x:y.p[i][0]+(y.p[i+1][0]-y.p[i][0])*t,z:y.p[i][1]+(y.p[i+1][1]-y.p[i][1])*t,d:y.d[i],i}};
const direk=(x,z,h,r=.09)=>{kutu(x,H(x,z)-.3,z,r*2,h+.3,r*2,0,0x8d9196);ekle({x,z,r:.18,y:H(x,z),top:H(x,z)+h})};
// yolun sağında, gelen araca bakan levha
const yanda=(y,s,yn,t,zem,cer,w,h,yk)=>{const q=boyda(y,s),o=(y.w*y.gen(q.i)/2+1.6+w/2)*yn,x=q.x-q.d[1]*o,z=q.z+q.d[0]*o,a=Math.atan2(q.d[0],q.d[1]),k=w>4?w*.36:0,b=H(x,z);if(k)for(const e of[-k,k])direk(x+Math.cos(a)*e,z-Math.sin(a)*e,yk+h*.6);else direk(x,z,yk+h*.6);levhaKoy(x,b+yk,z,a,w,h,levhaYaz(t,zem,cer))};
const son=y=>y.L[y.L.length-1];
for(const y of V.yol){if(!y.ad||y.bag)continue;const L=son(y),kc=new Set([Math.min(34,L*.3),L-Math.min(34,L*.3)]);if(L>640)kc.add(L*.5);let i=0;for(const s of kc){let q=s;for(let e=0;e<60&&kavAc(...(({x,z})=>[x,z])(boyda(y,q)),6);e++)q+=s<L/2?3:-3;yanda(y,q,i++%2?-1:1,y.ad,'#1d4f9c','#ffffff',4,.42,2.9)}}
// yön levhaları ve kapanan yol uçları
const yer_=ad=>V.yol.find(y=>y.ad===ad),YON=[['Gaziantep Yolu',.8,'GAZİANTEP'],['Atatürk Bulvarı',.22,'KARAKÖPRÜ'],['Recep Tayyip Erdoğan Blv.',.5,'VİRANŞEHİR · MARDİN'],['Sadun Paşa Bulvarı',.45,'HARRAN OVASI'],['Akçakale Caddesi',.1,'SIBERIA'],['Akçakale Caddesi',.9,'ALDERON'],['Haleplibahçe Caddesi',.55,'BALIKLIGÖL'],['Balıklıgöl Caddesi',.62,'BALIKLIGÖL'],['Harran Kapı Caddesi',.3,'URFA KALESİ'],['Mevlana Caddesi',.62,'ŞEHİR MERKEZİ']];
for(const[ad,o,t]of YON){const y=yer_(ad);if(y)yanda(y,son(y)*o,1,t,'#0f6b3a','#ffffff',8,.75,3.6)}
const uclar=[];for(const y of V.yol)if(y.t!=='eski'&&!y.tek)for(const u of[0,1]){const i=u?y.p.length-1:0,[x,z]=y.p[i];if(y.bag||y.tap||V.donel.some(d=>uzk(x,z,d[0],d[1])<d[2]+12)||V.kav.some(k=>uzk(x,z,k[0],k[1])<14))continue;const a=Math.atan2(y.d[i][0],y.d[i][1]),yk=H(x,z),n=Math.round(y.w/1.6);uclar.push([x,z]);for(let j=0;j<n;j++){const o=((j+.5)/n-.5)*y.w;kutu(x+Math.cos(a)*o,yk+.65,z-Math.sin(a)*o,y.w/n,.55,.22,a,j%2?0xf0ede6:0xc8281e)}for(const o of[-.45,0,.45])kutu(x+Math.cos(a)*o*y.w,yk-.1,z-Math.sin(a)*o*y.w,.3,.8,.5,a,0x55585c);walls.push({x,z,w:y.w,d:.7,a,h:1.3,arac:1});levhaKoy(x,yk+1.35,z,a,5.2,.5,levhaYaz('YOL SONU','#c8281e'))}
// karşılama kapıları ve iki şehirdeki yön levhası
for(const y of V.yol.filter(y=>y.bag)){const q=boyda(y,son(y)-150),a=Math.atan2(q.d[0],q.d[1]),b=H(q.x,q.z),e=y.w/2+3,TS=0xd9c08c,T2=0xc2a56c;for(const s of[-1,1]){const x=q.x+Math.cos(a)*e*s,z=q.z-Math.sin(a)*e*s,h=H(x,z);kutu(x,h-1.5,z,3,1.5+b-h+10,3,a,TS);kutu(x,h-1.5,z,3.8,2.6,3.8,a,T2);kutu(x,b+10,z,3.8,.7,3.8,a,T2);kutu(x,b+10.7,z,2,1.6,2,a,TS);walls.push({x,z,w:3.8,d:3.8,a,h:10})}
 kutu(q.x,b+7.6,q.z,e*2-3,2.6,1.6,a,TS);kutu(q.x,b+10.2,q.z,e*2-3,.5,2,a,T2);for(const s of[1,-1])levhaKoy(q.x+q.d[0]*.85*s,b+8.05,q.z+q.d[1]*.85*s,a,12,1.7,levhaYaz('URFA CITY','#1d2a38','#f2c14a',72));
 yanda(y,34,1,'URFA CITY','#0f6b3a','#ffffff',8,.75,3.6);yanda(y,son(y)*.5,1,'URFA CITY','#0f6b3a','#ffffff',8,.75,3.6)}
// ---------- ağ geometrisi ----------
const parca=[];for(const q of karo.values()){const l=[];for(const m in q.p){const k=q.p[m],b=new T.BufferGeometry();b.setAttribute('position',new T.Float32BufferAttribute(k.p,3));b.setAttribute('normal',new T.Float32BufferAttribute(k.n,3));if(k.u.length)b.setAttribute('uv',new T.Float32BufferAttribute(k.u,2));if(k.c.length)b.setAttribute('color',new T.Float32BufferAttribute(k.c,3));b.setIndex(k.i);b.computeBoundingSphere();b.boundingSphere.radius+=2;const o=new T.Mesh(b,M[m]);o.receiveShadow=true;o.castShadow=m==='tas';o.matrixAutoUpdate=false;o.visible=false;G.add(o);l.push(o)}parca.push({x:q.x,z:q.z,l})}
const lt=new T.CanvasTexture(lv);lt.anisotropy=ANISO;const lb=new T.BufferGeometry();lb.setAttribute('position',new T.Float32BufferAttribute(lp.p,3));lb.setAttribute('normal',new T.Float32BufferAttribute(lp.n,3));lb.setAttribute('uv',new T.Float32BufferAttribute(lp.u,2));lb.setIndex(lp.i);
// levhalar gece farla parlar gibi hafifçe kendinden aydınlıktır
const levhaM=new T.MeshPhongMaterial({map:lt,emissiveMap:lt,emissive:0x2a2a2a,shininess:20,specular:0x222222}),lm=new T.Mesh(lb,levhaM);lm.matrixAutoUpdate=false;G.add(lm);
// ---------- sorgular ----------
const enYakin=(x,z,m=24)=>{let b=null,bd=m*m;const i0=Math.floor(x/24),j0=Math.floor(z/24);for(let i=-1;i<2;i++)for(let j=-1;j<2;j++)for(const o of kIx.get((i0+i)*4096+j0+j)||[]){const d=(o.x-x)**2+(o.z-z)**2;if(d<bd){bd=d;b=o}}return b&&{y:b.y,d:Math.sqrt(bd)}};
const site=balikliKur({T,G,H,ANISO,walls,ekle,dalga,rock,lambalar,softTex});
const eski=eskiKur({T,G,H,ANISO,walls,ekle,rock,lambalar,V,dalga});
const nevali=nevaliKur({T,G,H,ANISO,walls,ekle,lambalar,donel:V.donel[0]});
return{site,nevali,eski,V,ag:V.ag,merkez:{x:1390,z:20},S0,levhaM,uclar,
 baris:(x,z)=>x>S0,
 anaYol(x,z){const o=enYakin(x,z,9);return!!o&&o.y.t==='ana'&&o.d<5&&!kavAc(x,z,3)},
 asfalt(x,z){const o=enYakin(x,z,16);return!!o&&o.d<o.y.w/2+.8||V.donel.some(d=>Math.abs(d[0]-x)<27&&uzk(x,z,d[0],d[1])<d[2])},
 bolge(x,z){const s_=site.yer(x,z)||nevali.yer(x,z)||eski.yer(x,z);if(s_)return(z<-712?'Karaköprü · ':'Urfa City · ')+s_;const o=enYakin(x,z);if(x<=S0)return o&&o.d<14&&o.y.bag?'Urfa Yolu':'';const ad=o&&o.d<o.y.w/2+9&&(o.y.t==='eski'?'Eski Şehir':o.y.ad);return ad&&o.y.bag?'Urfa Yolu':(z<-712&&x>1130?'Karaköprü':'Urfa City')+(ad?' · '+ad:'')},
 ciz(p,sis){for(const q of parca){const v=Math.hypot(q.x-p.x,q.z-p.z)<Math.min(sis,720)+115;for(const o of q.l)o.visible=v}},
 ucgen:parca.reduce((t,q)=>t+q.l.reduce((a,o)=>a+o.geometry.index.count/3,0),0)}}
