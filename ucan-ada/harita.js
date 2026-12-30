// Büyük harita (parmakla büyütme, net çizim), navigasyon ve şehir pusulası
export function haritaKur(c){
const{$,me,others,TEAMS,flags,trails,groundH,tooSteep,walls,trunksNear,say,WL}=c,ORT=.665; // 1 birim ≈ 0,665 m
const uz=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z),aci=(a,b)=>Math.atan2(Math.sin(b-a),Math.cos(b-a)),metre=u=>{const m=u*ORT;return m<950?Math.max(5,Math.round(m/5)*5)+' m':(m/1000).toFixed(1).replace('.',',')+' km'},sure=u=>{const d=u/(c.arac?.()?.ben?15:5.4);return d<50?Math.max(5,Math.round(d/5)*5)+' sn':Math.round(d/60)+' dk'};
const kap=$('bigmap'),tuval=kap.querySelector('canvas'),g=tuval.getContext('2d'),kat=document.createElement('canvas'),kg=kat.getContext('2d');
let acik=false,W=1,H=1,D=1,gor={cx:0,cz:0,z:1,r:0,s0:1},kGor=null,kZaman=0,gecerli='',secili=null,hesap=null;
const ZMAX=()=>c.level()===0?6:Math.max(6,7/gor.s0);
// ---------- görünüm ----------
const S=()=>gor.s0*gor.z;
function ekran(x,z,v=gor){const s=v.s0*v.z,dx=(x-v.cx)*s,dz=(z-v.cz)*s,k=Math.cos(v.r),n=Math.sin(v.r);return[W/2+dx*k-dz*n,H/2+dx*n+dz*k]}
function yer(px,py){const s=S(),dx=(px-W/2)/s,dy=(py-H/2)/s,k=Math.cos(gor.r),n=Math.sin(gor.r);return{x:gor.cx+dx*k+dy*n,z:gor.cz-dx*n+dy*k}}
const sinir=()=>{const l=c.level();return l===3?[1512,936,936]:l?[260,462]:[66,152]};
function kis(){gor.z=Math.max(1,Math.min(ZMAX(),gor.z));const[a,b,o=0]=sinir(),k=gor.z<=1.02?0:1;gor.cx=k?Math.max(o-a,Math.min(o+a,gor.cx)):o;gor.cz=Math.max(-b,Math.min(b,gor.cz))*k}
function buyut(k,px=W/2,py=H/2){const a=yer(px,py);gor.z*=k;gor.z=Math.max(1,Math.min(ZMAX(),gor.z));const b=yer(px,py);gor.cx+=a.x-b.x;gor.cz+=a.z-b.z;kis()}
function olc(){W=kap.clientWidth;H=kap.clientHeight;D=Math.min(window.devicePixelRatio||1,2);for(const t of[tuval,kat])if(t.width!==Math.round(W*D)||t.height!==Math.round(H*D)){t.width=Math.round(W*D);t.height=Math.round(H*D);kGor=null}
 const[a,b]=sinir(),yan=W>H;gor.s0=Math.min((W-20)/2/(yan?b+8:a+8),(H-20)/2/(yan?a+8:b+8));gor.r=(flags[me.team].z>0?0:Math.PI)+(yan?Math.PI/2:0);if(c.level()===3){gor.s0=Math.min((W-16)/2/(yan?a:b),(H-16)/2/(yan?b:a));gor.r=yan?0:Math.PI/2}}
function ac(v){if(v===acik)return;acik=v;kap.style.display=v?'block':'none';if(v){olc();const l=c.level()+'|'+me.team;if(l!==gecerli){gecerli=l;gor.z=1;gor.cx=gor.cz=0;kGor=null}if(c.level()===3){gor.z=Math.max(gor.z,2.1);gor.cx=me.x;gor.cz=me.z;kGor=null}kis();kart()}else{secili=null;hesap=null}}
// ---------- eşyükselti çizgileri: karolar hâlinde, görüldükçe hesaplanır ----------
const karo=new Map();
function egri(i,j,ar){const an=c.level()+'|'+i+'|'+j+'|'+ar;let k=karo.get(an);if(k)return k;const B=96,n=ar>4?24:32,a=B/n,h=[];for(let q=0;q<=n;q++)for(let p=0;p<=n;p++)h.push(groundH(i*B+p*a,j*B+q*a));
 const ince=new Path2D(),kalin=new Path2D(),su=new Path2D();const iz=(P,L)=>{for(let q=0;q<n;q++)for(let p=0;p<n;p++){const v=[h[q*(n+1)+p],h[q*(n+1)+p+1],h[(q+1)*(n+1)+p+1],h[(q+1)*(n+1)+p]],o=[];for(let e=0;e<4;e++){const u=v[e],w=v[(e+1)%4];if(u<L!==w<L){const t=(L-u)/(w-u),[x0,z0]=[[0,0],[1,0],[1,1],[0,1]][e],[x1,z1]=[[1,0],[1,1],[0,1],[0,0]][e];o.push([(p+x0+(x1-x0)*t)*a+i*B,(q+z0+(z1-z0)*t)*a+j*B])}}for(let e=0;e+1<o.length;e+=2){P.moveTo(...o[e]);P.lineTo(...o[e+1])}}};
 const mn=Math.min(...h),mx=Math.max(...h);for(let L=Math.max(ar,Math.ceil(mn/ar)*ar);L<mx;L+=ar)iz(Math.round(L/ar)%5?ince:kalin,L+.01);if(mn<WL&&mx>WL)iz(su,WL);
 k={ince,kalin,su};if(karo.size>900)karo.clear();karo.set(an,k);return k}
// ---------- adlar ----------
const YOLAD={'ana yol alderon':'Alderon Dağ Yolu','ana yol siberia':'Siberia Dağ Yolu','batı kıyı yolu':'Batı Kıyı Yolu','doğu kıyı 1':'Doğu Kıyı Yolu','doğu kıyı 2':'Doğu Kıyı Yolu','zirve alderon':'Zirve Patikası','zirve siberia':'Zirve Patikası','kuzeybatı omuz':'Kuzeybatı Sırtı','doğu omuz':'Doğu Sırtı','gd omuz':'Güneydoğu Sırtı','batı omuz':'Batı Sırtı'};
let adL=null,adK='';
function adlar(){const l=c.level(),w=c.W(),k=l+'';if(adK===k)return adL;adK=k;const A=[],e=(x,z,t,n,m,p,r,b)=>A.push({x,z,t,n,m,p,r,b}); // n: en az, m: en çok ölçek; p: öncelik
 if(l===3){const o=w.ob;for(const s of w.D.seh){const A_=s.s>0,on=A_?'#ffd9a0':'#dbe8ff',[ax,az]=s.yon;e(s.cx+(A_?-20:20),s.cz+(A_?20:-20),A_?'ALDERON':'SIBERIA',0,1.5,0,on,16);
   e(ax,az,A_?'★ Yönetim Sarayı':'★ Yönetim Kalesi',.8,99,1,'#ffe9a8',12);e(s.mey[0][0],s.mey[0][1],A_?'Çeşme Meydanı':'Ateş Meydanı',1.1,99,2,'#fff',11);e(s.mey[1][0],s.mey[1][1],A_?'Saray Meydanı':'Kale Meydanı',1.5,99,3,'#fff',11);
   const kp=s.sok[0][2][1];e(kp[0],kp[1],A_?'Alderon Kapısı':'Siberia Kapısı',.8,99,2,'#fff',11);const g_={};s.sok.forEach(([ad,,p])=>{if(ad==='Çeşme Meydanı'||g_[ad]&&g_[ad]>=p.length)return;g_[ad]=p.length;const q=p[p.length*.55|0];A.push({x:q[0],z:q[1],t:ad,n:1.6,m:99,p:4,r:'#fff3d8',b:10.5,s:ad+s.s})})}
  {const U=w.urfa;e(U.merkez.x+60,-30,'URFA CITY',0,1.2,0,'#ffe3a0',17);for(const[ad,x,,z]of[...U.site.adlar,...U.nevali.adlar])e(x,z,ad,ad==='Balıklıgöl'||ad==='Nevali Hotel'?.8:ad==='Urfa Kalesi'?1.05:2.3,99,2,/göl|Ayn/i.test(ad)?'#cfeaf5':'#fbe3bd',ad==='Balıklıgöl'||ad==='Urfa Kalesi'?12:10.5);for(const y of U.V.yol)if(y.ad){const q=y.p[y.p.length*.5|0];A.push({x:q[0],z:q[1],t:y.bag?'Urfa Yolu':y.ad,n:y.bag?.25:y.t==='ana'?.45:.95,m:99,p:y.t==='ana'?3:4,r:'#fff6dc',b:10.5,s:'u'+y.ad})}}
  e(...o.zirve,'▲ ZİRVE',0,99,0,'#fff',14);e(o.gol[0],o.gol[1],'Alderon Gölü',.3,99,1,'#cfeaf5',11);e(o.buz[0],o.buz[1],'Buz Gölü',.3,99,1,'#e4f3fb',11);
  for(const y of w.D.yol)if(YOLAD[y.ad]){const q=y.p[y.p.length*(y.ad==='doğu kıyı 2'?.6:.45)|0];e(q[0],q[1],YOLAD[y.ad],.6,99,5,'#f3e6c4',10.5)}}
 else for(const f of flags)(e(f.x,f.z,TEAMS[f.team].name.toUpperCase()+' ÜSSÜ',0,99,0,f.team?'#dbe8ff':'#ffd9a0',14),A[A.length-1].dy=26);
 return adL=A}
// ---------- değişmeyen katman ----------
function katman(){const v=kGor={...gor},s=S(),l=c.level(),w=c.W();kZaman=performance.now();const G=kg;G.setTransform(D,0,0,D,0,0);G.fillStyle=l?'#2b5f74':'#2c5a80';G.fillRect(0,0,W,H);
 G.save();G.translate(W/2,H/2);G.rotate(gor.r);G.translate(-gor.cx*s,-gor.cz*s);G.imageSmoothingQuality='high';
 if(l===3){G.drawImage(w.zemin,w.X0*s,w.Z0*s,w.GW*s,w.GH*s);G.drawImage(w.ek.zemin,w.ek.xe*s,w.Z0*s,w.ek.we*s,w.ek.h*s)}else c.paintWorld(G,s,true);
 G.scale(s,s);G.lineCap=G.lineJoin='round';const u=1/s,kose=[[0,0],[W,0],[0,H],[W,H]].map(p=>yer(...p)),x0=Math.min(...kose.map(p=>p.x)),x1=Math.max(...kose.map(p=>p.x)),z0=Math.min(...kose.map(p=>p.z)),z1=Math.max(...kose.map(p=>p.z)),icinde=(x,z,r)=>x>x0-r&&x<x1+r&&z>z0-r&&z<z1+r;
 if(l&&s>.75){const ar=s>2?4:s>1.2?8:16,[a,b,a0]=l===3?[w.x1,w.GH/2,w.X0]:[270,470,-270];for(let i=Math.floor(Math.max(x0,a0)/96);i*96<Math.min(x1,a);i++)for(let j=Math.floor(Math.max(z0,-b)/96);j*96<Math.min(z1,b);j++){const k=egri(i,j,ar);G.strokeStyle='rgba(52,36,20,.26)';G.lineWidth=.7*u;G.stroke(k.ince);G.strokeStyle='rgba(52,36,20,.45)';G.lineWidth=1.2*u;G.stroke(k.kalin);G.strokeStyle='rgba(235,248,255,.85)';G.lineWidth=1.6*u;G.stroke(k.su)}}
 const cizgi=p=>{G.beginPath();p.forEach(([x,z],i)=>G[i?'lineTo':'moveTo'](x,z));G.stroke()};
 // ağaçlar
 if(l&&s>1.7){const gr=new Map();for(let x=Math.floor(x0/12)*12;x<x1+12;x+=12)for(let z=Math.floor(z0/12)*12;z<z1+12;z+=12)for(const t of trunksNear(x+6,z+6)||[])if(t.r<1.3&&icinde(t.x,t.z,3))gr.set(t,1);
  let n=0;for(const t of gr.keys()){if(n++>2600)break;const kr=l===3&&w.kar(t.x,t.y,t.z)>.5,r=l===3?1.7:1.5;G.fillStyle='rgba(12,20,12,.28)';G.beginPath();G.arc(t.x+.35,t.z+.35,r,0,7);G.fill();G.fillStyle=l!==3?'#3f6a3a':kr?'#8fa8a4':t.z>150&&t.x<700?['#b9742c','#a5512a','#c49a3a'][(t.x*7|0)%3&3]||'#b9742c':'#4d6f45';G.beginPath();G.arc(t.x,t.z,r,0,7);G.fill();G.fillStyle='rgba(255,255,255,.2)';G.beginPath();G.arc(t.x-.45,t.z-.45,r*.45,0,7);G.fill()}}
 if(l===3){
  {const U=w.urfa.V;w.urfa.site.harita(G);w.urfa.nevali.harita(G);for(const[r,e]of[['#efe8d6',Math.max(2.4,2.2*u)],['#25272b',0]]){G.strokeStyle=G.fillStyle=r;for(const y of U.yol){G.lineWidth=Math.max(y.w,(y.t==='ana'?3.6:y.t==='cadde'?2.4:1.6)*u)+e;cizgi(y.p)}for(const[x,z,R]of U.donel){G.beginPath();G.arc(x,z,Math.max(R,4*u)+e/2,0,7);G.fill()}}G.fillStyle='#8c9152';for(const[x,z,,R]of U.donel){G.beginPath();G.arc(x,z,Math.max(R,1.8*u),0,7);G.fill()}if(s>.5){G.strokeStyle='#e2b544';G.lineWidth=Math.max(.5,.9*u);for(const y of U.yol)if(y.t==='ana')cizgi(y.p)}}
  for(const y of w.D.yol){G.strokeStyle='rgba(58,40,22,.6)';G.lineWidth=Math.max(3.4,3.4*u);cizgi(y.p);G.strokeStyle='#d9bf8c';G.lineWidth=Math.max(2.2,2*u);cizgi(y.p)}
  for(const s_ of w.D.seh){const A=s_.s>0;if(!icinde(s_.cx,s_.cz,170))continue;const sk=A?['#7a6448','#d8c4a0']:['#4d535c','#c3cad3'];for(const k of[0,1]){G.strokeStyle=G.fillStyle=sk[k];for(const[,g_,p]of s_.sok){G.lineWidth=g_+(k?0:Math.max(.8,1.6*u));cizgi(p)}for(const[x,z,r]of s_.mey){G.beginPath();G.arc(x,z,r+(k?0:Math.max(.4,.8*u)),0,7);G.fill()}}
   {const[x,z,r]=s_.mey[0];G.strokeStyle=A?'rgba(122,100,72,.5)':'rgba(77,83,92,.5)';G.lineWidth=.35;for(const q of[.4,.72]){G.beginPath();G.arc(x,z,r*q,0,7);G.stroke()}if(A){G.fillStyle='#8f8672';G.beginPath();G.arc(x,z,6,0,7);G.fill();G.fillStyle='#6fb6cc';G.beginPath();G.arc(x,z,5,0,7);G.fill();G.fillStyle='#8f8672';G.beginPath();G.arc(x,z,1.4,0,7);G.fill()}else{G.fillStyle='#e0762c';G.beginPath();G.arc(x+5,z-2,2.1,0,7);G.fill();G.fillStyle='#ffd05a';G.beginPath();G.arc(x+5,z-2,1.1,0,7);G.fill();G.fillStyle='#3f5a68';G.beginPath();G.arc(x-5,z+3,1.9,0,7);G.fill()}}
   if(s>1.5)for(const q of w.walls){if(q.arac||q.w*q.d>190||Math.hypot(q.x-s_.cx,q.z-s_.cz)>170||q.h<0)continue;G.save();G.translate(q.x,q.z);G.rotate(-q.a);G.fillStyle=q.w>8?'#6d6252':'#7a5230';G.fillRect(-q.w/2,-q.d/2,q.w,q.d);G.restore()}
   for(const b of[...s_.ev,s_.yon]){const yon=b===s_.yon,[x,z,bw,bd,ba]=b;if(!icinde(x,z,30))continue;G.save();G.translate(x,z);G.rotate(-ba);const cat=yon?(A?['#8e3a22','#b2563a']:['#22365c','#3a5488']):A?['#96432c','#bf6244']:['#40352f','#66564b'],uzun=bw>=bd;G.fillStyle='rgba(0,0,0,.3)';G.fillRect(-bw/2+.7,-bd/2+.7,bw,bd);G.fillStyle=cat[0];G.fillRect(-bw/2,-bd/2,bw,bd);G.fillStyle=cat[1];uzun?G.fillRect(-bw/2,-bd/2,bw,bd/2):G.fillRect(-bw/2,-bd/2,bw/2,bd);
    G.strokeStyle='rgba(20,12,8,.85)';G.lineWidth=Math.max(.25,.9*u);G.strokeRect(-bw/2,-bd/2,bw,bd);if(s>1.2){G.beginPath();uzun?(G.moveTo(-bw/2,0),G.lineTo(bw/2,0)):(G.moveTo(0,-bd/2),G.lineTo(0,bd/2));G.stroke();G.fillStyle='#f3d27a';G.fillRect(-1,bd/2-.35,2,.8)}if(!A&&!yon){G.fillStyle='rgba(240,246,255,.42)';G.fillRect(-bw/2,-bd/2,bw,bd)}G.restore()}}}
 G.restore();
 // yazılar: harita dönse de düz durur, üst üste binen yazılmaz
 G.textAlign='center';G.textBaseline='middle';const dolu=[],gd=new Set();for(const a of[...adlar()].sort((a,b)=>a.p-b.p)){if(s<a.n||s>a.m||gd.has(a.s))continue;let[x,y]=ekran(a.x,a.z);y+=a.dy||0;if(x<-60||x>W+60||y<-20||y>H+20)continue;const b=a.b+(s>3.5&&a.b<13?1.5:0);G.font=(a.p<2?800:650)+' '+b+'px "CF",system-ui,sans-serif';const m=G.measureText(a.t).width/2+5,k=[x-m,y-b*.75,x+m,y+b*.75];if(dolu.some(q=>q[0]<k[2]&&k[0]<q[2]&&q[1]<k[3]&&k[1]<q[3]))continue;dolu.push(k);if(a.s)gd.add(a.s);G.lineWidth=3.6;G.lineJoin='round';G.strokeStyle='rgba(8,16,28,.82)';G.strokeText(a.t,x,y);G.fillStyle=a.r;G.fillText(a.t,x,y)}}
// ---------- navigasyon: çevre ızgarası + yol ağı ----------
// çeşme, kule, kaya gibi iri yuvarlak engeller
const agacta=(x,z)=>trunksNear(x,z).some(t=>Math.hypot(t.x-x,t.z-z)<t.r+.55);
const engelli=(x,z)=>trunksNear(x,z).some(t=>t.r>=.85&&Math.hypot(t.x-x,t.z-z)<t.r+.8);
function izgara(p,R,ters,b=2.5){ // p çevresinde yürünebilir yerlerin uzaklığı
 const w=c.W(),n=2*Math.ceil(R/b)+1,m=n>>1,g_=new Float32Array(n*n).fill(1e9),e=new Int32Array(n*n).fill(-1),h=new Float32Array(n*n).fill(NaN),mal=new Float32Array(n*n),bit=new Uint8Array(n*n);
 const dv=walls.filter(q=>q.h>0&&Math.abs(q.x-p.x)<R+30&&Math.abs(q.z-p.z)<R+30).map(q=>({...q,c:Math.cos(q.a),n:Math.sin(q.a)})),X=i=>p.x+(i%n-m)*b,Z=i=>p.z+((i/n|0)-m)*b;
 const oku=i=>{if(h[i]===h[i])return mal[i];const x=X(i),z=Z(i),y=h[i]=groundH(x,z);let k=y<-6.2||Math.abs(z)>915?0:y<WL-1?4:w.yolD(x,z)<3?1:1.25;if(k)for(const q of dv){const dx=x-q.x,dz=z-q.z;if(Math.abs(dx*q.c-dz*q.n)<q.w/2+.75&&Math.abs(dx*q.n+dz*q.c)<q.d/2+.75){k=0;break}}if(k&&(b<3?agacta(x,z):engelli(x,z)))k=0;return mal[i]=k};
 const yg=[],ek=(v,i)=>{let k=yg.length;yg.push([v,i]);while(k){const a=k-1>>1;if(yg[a][0]<=yg[k][0])break;[yg[a],yg[k]]=[yg[k],yg[a]];k=a}},al=()=>{const t=yg[0],s=yg.pop();if(yg.length){yg[0]=s;let k=0;for(;;){let a=2*k+1;if(a>=yg.length)break;if(a+1<yg.length&&yg[a+1][0]<yg[a][0])a++;if(yg[k][0]<=yg[a][0])break;[yg[a],yg[k]]=[yg[k],yg[a]];k=a}}return t};
 const o=m*n+m;oku(o);g_[o]=0;ek(0,o);while(yg.length){const[v,i]=al();if(bit[i])continue;bit[i]=1;const ix=i%n,iz=i/n|0;for(const[a,d]of[[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]){const jx=ix+a,jz=iz+d;if(jx<0||jz<0||jx>=n||jz>=n)continue;const j=jz*n+jx;if(bit[j])continue;const k=oku(j);if(!k||a&&d&&(!oku(iz*n+jx)||!oku(jz*n+ix)))continue;const[q,r]=ters?[j,i]:[i,j];if(!(k===1&&mal[i]===1)&&!egim({x:X(q),z:Z(q)},{x:X(r),z:Z(r)}))continue;const t=v+k*b*(a&&d?1.414:1);if(t<g_[j]){g_[j]=t;e[j]=i;ek(t,j)}}}
 const ind=q=>{const x=Math.round((q.x-p.x)/b)+m,z=Math.round((q.z-p.z)/b)+m;return x<0||z<0||x>=n||z>=n?-1:z*n+x};
 return{mal:q=>{const i=ind(q);return i<0?1e9:g_[i]},yol(q){const r=[];for(let i=ind(q);i>=0;i=e[i])r.push({x:X(i),z:Z(i)});r.reverse();r[r.length-1]={x:q.x,z:q.z};return r},duz(l){const acik_=(a,d)=>{const L=uz(a,d),k=Math.ceil(L/.8);for(let i=1;i<k;i++){const j=ind({x:a.x+(d.x-a.x)*i/k,z:a.z+(d.z-a.z)*i/k});if(j<0||!oku(j)||mal[j]>3||agacta(a.x+(d.x-a.x)*i/k,a.z+(d.z-a.z)*i/k))return false}return true};const r=[l[0]];let i=0;while(i<l.length-1){let j=Math.min(l.length-1,i+14);while(j>i+1&&!(acik_(l[i],l[j])&&egim(l[i],l[j])))j--;r.push(l[j]);i=j}return r}}}
const egim=(a,b)=>{const L=uz(a,b),k=Math.ceil(L/.85);let x=a.x,z=a.z;for(let i=1;i<=k;i++){const u=a.x+(b.x-a.x)*i/k,v=a.z+(b.z-a.z)*i/k;if(tooSteep(x,z,u,v,groundH(x,z)))return false;x=u;z=v}return true};
function duzelt(t){ // suya, kayalığa ya da duvara dokunulduysa en yakın yürünebilir yer
 const uy=(x,z)=>groundH(x,z)>WL-.4&&Math.abs(z)<910&&!engelli(x,z)&&!walls.some(q=>{if(!(q.h>0))return false;const dx=x-q.x,dz=z-q.z,k=Math.cos(q.a),n=Math.sin(q.a);return Math.abs(dx*k-dz*n)<q.w/2+.9&&Math.abs(dx*n+dz*k)<q.d/2+.9})&&[[2.5,0],[-2.5,0],[0,2.5],[0,-2.5]].some(([a,b])=>!tooSteep(x+a,z+b,x,z,groundH(x+a,z+b)));
 if(uy(t.x,t.z))return t;for(let r=2;r<420;r+=r<40?2:6){const n=Math.ceil(6.3*r/4);for(let i=0;i<n;i++){const a=i/n*6.283,x=t.x+Math.sin(a)*r,z=t.z+Math.cos(a)*r;if(uy(x,z))return{x,z}}}return t}
// patika bir duvarın ya da kulenin içinden geçiyorsa çevresinden dolaştırır
const duvarda=(x,z,r=.65)=>walls.some(q=>{if(!(q.h>0)||Math.abs(q.x-x)>30||Math.abs(q.z-z)>30)return false;const dx=x-q.x,dz=z-q.z,k=Math.cos(q.a),n=Math.sin(q.a);return Math.abs(dx*k-dz*n)<q.w/2+r&&Math.abs(dx*n+dz*k)<q.d/2+r})||trunksNear(x,z).some(t=>t.r>=.45&&Math.hypot(t.x-x,t.z-z)<t.r+.4);
function onar(l){const y=[];for(let i=0;i<l.length;i++){if(!i){y.push(l[0]);continue}const a=l[i-1],b=l[i],k=Math.max(1,Math.ceil(uz(a,b)/.7));for(let q=1;q<=k;q++)y.push({x:a.x+(b.x-a.x)*q/k,z:a.z+(b.z-a.z)*q/k,o:q===k})}
 const kt=y.map(p=>duvarda(p.x,p.z)),r=[];for(let i=0;i<y.length;i++){if(!kt[i]||!i){if(!i||y[i].o||i===y.length-1)r.push(y[i]);continue}
  let s=i;while(s<y.length-1&&kt[s])s++;let a=Math.max(0,i-5),b=Math.min(y.length-1,s+5);while(a>0&&kt[a])a--;while(b<y.length-1&&kt[b])b++;const G=izgara(y[a],Math.max(16,uz(y[a],y[b])+12),false,1.2);if(G.mal(y[b])<1e8){while(r.length&&r[r.length-1].i>a)r.pop();r.push(...G.duz(G.yol(y[b])))}i=b}
 return r}
function yolBul(bas,son){const w=c.W(),dug=w.halk.dug,t=duzelt(son),genis=(p,ters)=>{let q;for(const[R,b]of[[95,2.5],[200,3.5],[340,5]]){q=izgara(p,R,ters,b);if(dug.some(d=>q.mal(d)<1e8))break}return q},A=genis(bas,false),dogru=A.mal(t);
 const B=genis(t,true),g_=new Float32Array(dug.length).fill(1e9),e=new Int32Array(dug.length).fill(-1),bit=new Uint8Array(dug.length),y=[];
 dug.forEach((d,i)=>{const m=A.mal(d);if(m<1e8){g_[i]=m;y.push(i)}});if(!y.length){let b=0;dug.forEach((d,i)=>{if(uz(d,bas)<uz(dug[b],bas))b=i});g_[b]=uz(dug[b],bas);y.push(b)}
 const ic=new Uint8Array(dug.length);y.forEach(i=>ic[i]=1);while(y.length){let m=0;for(let i=1;i<y.length;i++)if(g_[y[i]]<g_[y[m]])m=i;const i=y[m];y[m]=y[y.length-1];y.pop();bit[i]=1;for(const[j,d]of dug[i].k){if(bit[j])continue;const v=g_[i]+d;if(v<g_[j]){g_[j]=v;e[j]=i;if(!ic[j]){ic[j]=1;y.push(j)}}}}
 let b=-1,en=1e9;dug.forEach((d,i)=>{const v=g_[i]+B.mal(d);if(v<en){en=v;b=i}});
 let yol;if(dogru<=en+1&&dogru<1e8)yol=A.duz(A.yol(t));else{let hedef=t;if(b<0){dug.forEach((d,i)=>{if(b<0||uz(d,t)<uz(dug[b],t))b=i});hedef=dug[b]}const l=[];let i=b;for(;;){l.push({x:dug[i].x,z:dug[i].z});if(e[i]<0)break;i=e[i]}l.reverse();
  const on=A.mal(l[0])<1e8?A.duz(A.yol(l[0])):[{x:bas.x,z:bas.z}],ar=hedef===t?B.duz(B.yol(l[l.length-1])).reverse():[];yol=[...on,...l.slice(on.length>1?1:0),...ar.slice(1)];if(hedef===t)yol[yol.length-1]=t}
 yol=onar(yol).filter((p,i,l)=>!i||uz(p,l[i-1])>.3);if(yol.length<2)yol=[{x:bas.x,z:bas.z},t];if(c.arac?.()?.ben){ // araçtayken yol duvar ve ağaçlardan araç genişliğince uzaklaşır
  const l=[yol[0]];for(let i=1;i<yol.length;i++){const p=yol[i-1],r=yol[i],k=Math.max(1,Math.ceil(uz(p,r)/3));for(let j=1;j<=k;j++)l.push({x:p.x+(r.x-p.x)*j/k,z:p.z+(r.z-p.z)*j/k})}
  for(let t=0;t<3;t++)for(let i=1;i<l.length-1;i++){const q={x:(l[i-1].x+l[i+1].x+2*l[i].x)/4,z:(l[i-1].z+l[i+1].z+2*l[i].z)/4};c.genis(q);l[i]=q}yol=l}const q=[0];for(let i=1;i<yol.length;i++)q.push(q[i-1]+uz(yol[i-1],yol[i]));return{yol,q,L:q[q.length-1],hedef:yol[yol.length-1],s:0}}
const konum=(n,s)=>{s=Math.max(0,Math.min(n.L,s));let a=0,b=n.q.length-1;while(b-a>1){const m=a+b>>1;n.q[m]<=s?a=m:b=m}const k=(s-n.q[a])/((n.q[b]-n.q[a])||1),p=n.yol[a],r=n.yol[b];return{x:p.x+(r.x-p.x)*k,z:p.z+(r.z-p.z)*k}};
let nav=null,navT=0,disT=0;const panel=$('nav');
function basla(n,ad){nav=n;nav.ad=ad;navT=disT=0;panel.hidden=false}
function bitir(){nav=null;panel.hidden=true;if(acik)kart()}
function ilerle(){let en=1e9,b=nav.s;for(let i=0;i+1<nav.yol.length;i++){if(nav.q[i+1]<nav.s-25||nav.q[i]>nav.s+70)continue;const p=nav.yol[i],r=nav.yol[i+1],dx=r.x-p.x,dz=r.z-p.z,L=dx*dx+dz*dz||1,t=Math.max(0,Math.min(1,((me.x-p.x)*dx+(me.z-p.z)*dz)/L)),d=Math.hypot(p.x+dx*t-me.x,p.z+dz*t-me.z);if(d<en-.01){en=d;b=nav.q[i]+Math.sqrt(L)*t}}if(en<1e8)nav.s=b;return en}
function adim(dt){if(!nav)return;if(c.level()!==3)return bitir();if((navT-=dt)<=0){navT=.2;if(!me.ko){const d=ilerle(),kal=nav.L-nav.s;
   if(uz(me,nav.hedef)<(c.arac?.()?.ben?8:4.5)||kal<2.5&&d<4){say('Hedefe vardın');navigator.vibrate?.(60);bitir();return}
   disT=d>13?disT+.2:0;if(disT>1.2){const ad=nav.ad;try{basla(yolBul(me,nav.hedef),ad)}catch(e){console.error(e)}disT=-2}
   // sıradaki dönüş
   const yon=s=>{const a=konum(nav,s-3),b=konum(nav,s+5);return Math.atan2(b.x-a.x,b.z-a.z)};let don='Düz git',ok='';for(let t=6;t<75&&nav.s+t+8<nav.L;t+=3){const f=aci(yon(nav.s+t-5),yon(nav.s+t+6));if(Math.abs(f)>.75){don=metre(t)+' sonra '+(f>0?'sola':'sağa')+' dön';if(t<11)don=(f>0?'Sola':'Sağa')+' dön';break}}if(nav.L-nav.s<30)don='Hedefe yaklaştın';{const p=konum(nav,nav.s+9),f=aci(c.yaw()+Math.PI,Math.atan2(p.x-me.x,p.z-me.z));if(Math.abs(f)>2.2)don='Arkana dön';else if(Math.abs(f)>1)don=f>0?'Sola yönel':'Sağa yönel'}
   panel.querySelector('b').textContent=metre(nav.L-nav.s);panel.querySelector('i').textContent=' · '+sure(nav.L-nav.s);panel.querySelector('small').textContent=don}}
 if(nav){const p=konum(nav,nav.s+9),h=Math.atan2(p.x-me.x,p.z-me.z);panel.querySelector('svg').style.transform=`rotate(${-aci(c.yaw()+Math.PI,h)}rad)`}}
// yol çizgisi: g, birim → piksel dönüşümü yapılmış tuval; u = 1 pikselin birim karşılığı
function yolCiz(G,n,u,k=1){G.save();G.lineCap=G.lineJoin='round';const ciz=()=>{G.beginPath();const p=konum(n,n.s);G.moveTo(p.x*k,p.z*k);n.yol.forEach((q,i)=>{if(n.q[i]>n.s)G.lineTo(q.x*k,q.z*k)});G.stroke()};G.strokeStyle='rgba(6,30,60,.9)';G.lineWidth=7*u;ciz();G.strokeStyle='#28c8ff';G.lineWidth=4*u;ciz();G.restore()}
// ---------- büyük haritanın hareketli kısmı ----------
function pin(G,x,y,r='#ff4b3e'){G.save();G.translate(x,y);G.fillStyle='rgba(0,0,0,.35)';G.beginPath();G.ellipse(0,1,6,2.6,0,0,7);G.fill();G.fillStyle=r;G.strokeStyle='#fff';G.lineWidth=2;G.beginPath();G.moveTo(0,0);G.bezierCurveTo(-4,-9,-11,-13,-11,-21);G.arc(0,-21,11,Math.PI,0);G.bezierCurveTo(11,-13,4,-9,0,0);G.fill();G.stroke();G.fillStyle='#fff';G.beginPath();G.arc(0,-21,4,0,7);G.fill();G.restore()}
function ciz(){if(!acik)return;if(kap.clientWidth!==W||kap.clientHeight!==H){olc();kis()}const simdi=performance.now(),l=c.level();
 if(!kGor)katman();else{const o=S()/(kGor.s0*kGor.z),[x,y]=ekran(kGor.cx,kGor.cz);if((o!==1||x!==W/2||y!==H/2)&&(simdi-kZaman>(parmak.size?260:90)||o>1.8||o<.6))katman()}
 g.setTransform(D,0,0,D,0,0);g.fillStyle=l?'#2b5f74':'#2c5a80';g.fillRect(0,0,W,H);const o=S()/(kGor.s0*kGor.z),[x,y]=ekran(kGor.cx,kGor.cz);g.drawImage(kat,x-W/2*o,y-H/2*o,W*o,H*o);
 const s=S(),nk=(x,z,r,yc,hl)=>{const[a,b]=ekran(x,z);if(a<-9||b<-9||a>W+9||b>H+9)return;g.fillStyle=r;g.beginPath();g.arc(a,b,yc,0,7);g.fill();if(hl){g.strokeStyle=hl;g.lineWidth=1.6;g.stroke()}},b=Math.min(1.7,Math.max(1,s*.6));
 const n=nav||hesap;if(n&&l===3){g.save();g.translate(W/2,H/2);g.rotate(gor.r);g.scale(s,s);g.translate(-gor.cx,-gor.cz);yolCiz(g,n,1/s);g.restore()}
 if(l!==3)for(const f of flags){const[a,b]=ekran(f.x,f.z);g.fillStyle=TEAMS[f.team].css;g.strokeStyle='#fff';g.lineWidth=2;g.beginPath();g.rect(a-7,b-26,14,14);g.fill();g.stroke()}
 const izi=(id,r)=>{const t=trails.get(id)||[];t.forEach((q,i)=>{g.globalAlpha=.15+.65*(i+1)/t.length;nk(q.x,q.z,r,2.2)});g.globalAlpha=1};
 if(l===3)for(const p of c.askerler()){if(!p.ko&&(p.uid||p.team===me.team||uz(p,me)<120))nk(p.x,p.z,TEAMS[p.team].css,(p.uid?6.5:3.4)*b,p.uid?'#fff':'rgba(255,255,255,.8)')}
 else for(const id in others){const p=others[id],r=TEAMS[p.team].css;if(!p.ko){izi(id,r);nk(p.x,p.z,r,5.5*b,'#fff')}else if(p.ko===1&&p.team===me.team){nk(p.x,p.z,'#fff',6);nk(p.x,p.z,'#d8322a',3.5)}}
 {const A=c.arac?.();if(A)for(const a of A.L){if(a===A.ben)continue;const[x,y]=ekran(a.x,a.z);if(x<-9||y<-9||x>W+9||y>H+9)continue;g.save();g.translate(x,y);g.rotate(gor.r-a.r);c.simge(g,Math.min(1.7,.95+s*.12),a);g.restore()}}
 izi('ben',TEAMS[me.team].css);
 {const[a,q]=ekran(me.x,me.z);g.save();g.translate(a,q);g.rotate(gor.r-me.r+Math.PI);g.fillStyle='#ffe14a';g.strokeStyle='#000';g.lineWidth=2;g.beginPath();g.moveTo(0,-13);g.lineTo(9,9);g.lineTo(0,4);g.lineTo(-9,9);g.closePath();g.stroke();g.fill();g.restore()}
 const h=nav?nav.hedef:secili;if(h&&l===3)pin(g,...ekran(h.x,h.z));
 // kuzey oku ve ölçek çubuğu
 g.save();g.translate(30,32);g.fillStyle='rgba(8,16,28,.7)';g.beginPath();g.arc(0,0,19,0,7);g.fill();g.rotate(gor.r);g.fillStyle='#ff5b4d';g.beginPath();g.moveTo(0,-14);g.lineTo(5,0);g.lineTo(-5,0);g.fill();g.fillStyle='#fff';g.beginPath();g.moveTo(0,14);g.lineTo(5,0);g.lineTo(-5,0);g.fill();g.restore();g.font='800 10px system-ui';g.textAlign='center';g.textBaseline='middle';{const[a,b]=[30+Math.sin(gor.r)*26,32-Math.cos(gor.r)*26];g.lineWidth=3;g.strokeStyle='#08101c';g.strokeText('K',a,b);g.fillStyle='#fff';g.fillText('K',a,b)}
 if(l===3){g.font='600 10px system-ui';g.textAlign='right';g.lineWidth=3;g.strokeStyle='rgba(8,16,28,.8)';g.strokeText('© OpenStreetMap',W-12,H-14);g.fillStyle='#e8edf2';g.fillText('© OpenStreetMap',W-12,H-14)}
 {let m=2000;for(const q of[10,20,50,100,200,500,1000,2000])if(q/ORT*s>46){m=q;break}const L=m/ORT*s;g.lineWidth=5;g.strokeStyle='rgba(8,16,28,.8)';for(const k of[0,1]){g.beginPath();g.moveTo(16,H-24);g.lineTo(16,H-18);g.lineTo(16+L,H-18);g.lineTo(16+L,H-24);g.stroke();g.lineWidth=2;g.strokeStyle='#fff'}g.textAlign='left';g.font='700 11px system-ui';g.lineWidth=3;g.strokeStyle='#08101c';const t=m<1000?m+' m':m/1000+' km';g.strokeText(t,17,H-33);g.fillStyle='#fff';g.fillText(t,17,H-33)}}
// ---------- dokunma ----------
const parmak=new Map();let bas=null;
const yerl=e=>c.turned()?[e.clientY,innerWidth-e.clientX]:[e.clientX,e.clientY];
tuval.onpointerdown=e=>{e.preventDefault();try{tuval.setPointerCapture(e.pointerId)}catch(_){}parmak.set(e.pointerId,yerl(e));bas=parmak.size===1?{p:yerl(e),t:performance.now(),oy:false}:null};
tuval.onpointermove=e=>{const o=parmak.get(e.pointerId);if(!o)return;const y=yerl(e);if(bas&&Math.hypot(y[0]-bas.p[0],y[1]-bas.p[1])>9)bas.oy=true;
 if(parmak.size===1){if(!bas||bas.oy){const a=yer(...o),b=yer(...y);gor.cx+=a.x-b.x;gor.cz+=a.z-b.z;kis()}else return}
 else{const d=[...parmak.entries()].find(([k])=>k!==e.pointerId)[1],m0=[(o[0]+d[0])/2,(o[1]+d[1])/2],m1=[(y[0]+d[0])/2,(y[1]+d[1])/2],a=yer(...m0);const k=Math.hypot(y[0]-d[0],y[1]-d[1])/Math.max(12,Math.hypot(o[0]-d[0],o[1]-d[1]));gor.z=Math.max(1,Math.min(ZMAX(),gor.z*k));const b=yer(...m1);gor.cx+=a.x-b.x;gor.cz+=a.z-b.z;kis()}
 parmak.set(e.pointerId,y)};
const kalk=e=>{if(!parmak.delete(e.pointerId))return;if(e.type==='pointerup'&&bas&&!bas.oy&&!parmak.size&&performance.now()-bas.t<600)dokun(...bas.p);bas=null};
tuval.onpointerup=tuval.onpointercancel=tuval.onlostpointercapture=kalk;tuval.onwheel=e=>{e.preventDefault();buyut(e.deltaY<0?1.25:.8,...yerl(e))};
function dokun(px,py){if(c.level()!==3)return;const t=duzelt(yer(px,py));secili=t;hesap=null;if(nav)nav=null,panel.hidden=true;kart('Yol hesaplanıyor…');setTimeout(()=>{if(secili!==t)return;try{hesap=yolBul(me,t);secili=hesap.hedef}catch(e){console.error(e);secili=null}kart()},30)}
const kt=$('hkart'),yaz=(a,b,d,ip)=>{kt.hidden=false;kt.querySelector('b').textContent=a;kt.querySelector('span').textContent=b;$('hgit').hidden=!d;$('hgit').textContent=d||'';$('hiptal').textContent=ip||'Vazgeç'};
function kart(bek){if(c.level()!==3){kt.hidden=true;return}if(bek)yaz(bek,'');else if(nav)yaz(nav.ad,metre(nav.L-nav.s)+' · '+sure(nav.L-nav.s)+' kaldı','','Navigasyonu bitir');else if(secili&&hesap)yaz(c.W().bolge(secili.x,secili.z),metre(hesap.L)+' · yaklaşık '+sure(hesap.L),'Buraya git');else yaz('Gideceğin yere dokun','İki parmakla büyüt','','');$('hiptal').hidden=!nav&&!secili}
$('hgit').onclick=()=>{if(!hesap)return;basla(hesap,c.W().bolge(secili.x,secili.z));ac(false)};$('hiptal').onclick=()=>{secili=hesap=null;if(nav)bitir();else kart()};
$('hx').onclick=()=>ac(false);$('hart').onclick=()=>buyut(1.6);$('heks').onclick=()=>buyut(1/1.6);$('hben').onclick=()=>{gor.z=Math.max(gor.z,2.4/gor.s0);gor.cx=me.x;gor.cz=me.z;kis()};
$('map').onclick=()=>ac(true);panel.querySelector('button').onclick=e=>{e.stopPropagation();bitir()};panel.onclick=()=>ac(true);
// ---------- küçük haritanın çevresindeki pusula ----------
const pt=$('pusula'),pg=pt.getContext('2d'),PW=172,PH=178,MX=84,MY=78;
function pusula(){const d=Math.min(3,window.devicePixelRatio||1);if(pt.width!==Math.round(PW*d)){pt.width=Math.round(PW*d);pt.height=Math.round(PH*d)}const G=pg;G.setTransform(d,0,0,d,0,0);G.clearRect(0,0,PW,PH);const yw=c.yaw(),don=(dx,dz)=>{const k=Math.cos(yw),n=Math.sin(yw);return[dx*k-dz*n,dx*n+dz*k]};
 G.strokeStyle='rgba(16,38,60,.8)';G.lineWidth=9;G.beginPath();G.arc(MX,MY,57,0,7);G.stroke();G.strokeStyle='rgba(255,255,255,.55)';G.lineWidth=1.3;for(let i=0;i<24;i++){const a=i*Math.PI/12-yw,r=i%6?58:55.5;if(!i)continue;G.beginPath();G.moveTo(MX+Math.sin(a)*r,MY-Math.cos(a)*r);G.lineTo(MX+Math.sin(a)*60.5,MY-Math.cos(a)*60.5);G.stroke()}
 G.textAlign='center';G.textBaseline='middle';{const[a,b]=don(0,-1);G.fillStyle='#ff6a5c';G.font='800 11px system-ui';G.fillText('K',MX+a*57,MY+b*57)}
 const alt=$('wrap').clientHeight<372?122:PH-23,l=c.level(),L=[];if(l===3)for(const s of c.W().D.seh){const t=s.s>0?0:1,p={x:s.cx,z:s.cz};if(uz(p,me)>125)L.push([p,t?'#7f9fff':'#f0a23c',t?'Siberia':'Alderon'])}else for(const f of flags)if(uz(f,me)>25)L.push([f,f.team?'#7f9fff':'#f0a23c',f.team?'Siberia':'Alderon']);if(l===3&&uz(c.W().urfa.merkez,me)>850)L.push([c.W().urfa.merkez,'#ffd98a','Urfa City']);if(nav)L.push([nav.hedef,'#28c8ff','Hedef']);
 const kon=[],kes=(a,b,w,h,q)=>a<q[2]&&q[0]<a+w&&b<q[3]&&q[1]<b+h;for(const[p,r,ad]of L){const u=uz(p,me)||1,[a,b]=don((p.x-me.x)/u,(p.z-me.z)/u),x=MX+a*57,y=MY+b*57;G.save();G.translate(x,y);G.rotate(Math.atan2(a,-b));G.fillStyle=r;G.strokeStyle='#fff';G.lineWidth=1.6;G.beginPath();G.moveTo(0,-11);G.lineTo(7.5,3.5);G.lineTo(0,.5);G.lineTo(-7.5,3.5);G.closePath();G.fill();G.stroke();G.restore();
  G.font='800 9.5px system-ui';const t2=metre(u),w=Math.max(G.measureText(ad).width,G.measureText(t2).width)+8;let kx=Math.max(1,Math.min(PW-w-1,MX+a*66-w/2+a*w/2*.9)),ky=Math.max(0,Math.min(alt,MY+b*76-11));{const bos=(Y)=>Y>=0&&Y<=alt&&![[x-9,y-9,x+9,y+9],...kon].some(q=>kes(kx,Y,w,23,q));if(!bos(ky))for(let i=4;i<120;i+=4){if(bos(ky+i)){ky+=i;break}if(bos(ky-i)){ky-=i;break}}}kon.push([kx,ky,kx+w,ky+23],[x-9,y-9,x+9,y+9]);
  G.fillStyle='rgba(8,16,28,.78)';G.beginPath();G.roundRect?G.roundRect(kx,ky,w,23,5):G.rect(kx,ky,w,23);G.fill();G.fillStyle=r;G.fillText(ad,kx+w/2,ky+7);G.fillStyle='#fff';G.fillText(t2,kx+w/2,ky+17)}}
return{kalan:()=>nav?{m:metre(nav.L-nav.s),t:panel.querySelector('small').textContent}:null,ac,ciz,adim,pusula,yolCiz,get acik(){return acik},get nav(){return nav},sifirla(){nav=null;panel.hidden=true;secili=hesap=null;ac(false);gecerli=''},yolBul,duzelt,gor,yer,ekran,basla,bitir}}
