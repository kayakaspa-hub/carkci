// KARAKÖPRÜ: içine girilen AVM, kara taş köprülü park, halı saha. Yollar © OpenStreetMap katkıda bulunanlar (ODbL), kuzey–güney sıkıştırılmıştır.
// Yapılar ve dükkân adları kurgudur. eskisehir.js içinden, aynı yapı kurucusu ve cephe atlasıyla çağrılır.
const uz=(a,b,c,d)=>Math.hypot(a-c,b-d);
export const PARK={x:1602,z:-1229},KOP={L:22,h:2.5,w:2.3};
// köprünün üstünde yürünür: tabanın bu noktadaki yüksekliği, köprü dışında null
export const kopruY=(x,z,y0)=>{const u=x-PARK.x,v=z-PARK.z;if(Math.abs(v)>KOP.w||Math.abs(u)>KOP.L/2)return null;return y0+.12+KOP.h*Math.cos(u/KOP.L*Math.PI)**1.4};
export function karakopruAgac(V,H){const L=[],k=(x,z,t,s)=>L.push({x,z,y:H(x,z),t,s,a:x*1.3+z,c:(x*x+z*3)%1});for(const[x,z,t,s]of V.kag)k(x,z,t,s);
 for(let i=0;i<30;i++){const a=i/30*6.283,r=19+(i*7%5)*1.7,x=Math.sin(a)*r,z=Math.cos(a)*r;if(Math.abs(x)<3||Math.abs(z)<3)continue;k(PARK.x+x*1.12,PARK.z+z,[4,5,1,6,4,0,5,2][i%8],.75+(i*3%5)*.08)}
 for(const x of[1545,1562,1579])for(let i=0;i<7;i++){const z=-823+i*13;if(Math.abs(z+784)>7)k(x===1562?1562:x,z,x===1562?4:5,.55)}return L}
export function karakopru({T,H,V,walls,ekle,lambalar,R,kr,Y,yz,kt,sec,levha,lv,araba,cam}){
const{M,basla,dort,kutu,donel,cok,duvar,zemin,lamba,kubbe}=Y,mey=Object.fromEntries(V.mey.map(a=>[a[0],a[5]])),oturak=[],ayakta=[];
// ---------- AVM ----------
const AX=1624,AZ=-784,W2=38,D2=32,KO=7.5;{const K=kr(AX,AZ,-Math.PI/2),PY=mey.avm+.1,BE=0xe9e6df,KR=0xb23a2e,GR=0x59626b,h=12.4;zemin(PY);basla('avm',AX,AZ);const g=(x,z)=>K.w(x,0,z);
 kutu(K,'duz',0,PY-.7,0,2*W2,.72,2*D2,0xb9b6ae,{ust:0xd9d6ce});
 // dört dükkân bloğu; aralarında uzunlamasına ana koridor ve enine koridor
 const BL=[[-1,1,6,D2],[1,1,6,D2],[-1,-1,-D2,-6],[1,-1,-D2,-6]];for(const[s,,z0,z1]of BL){const w=W2-KO,x=s*(KO+w/2),z=(z0+z1)/2,d=z1-z0;kutu(K,'duz',x,PY-.6,z,w,h+.6,d,BE,{ust:0xc9c7c0});duvar(K,x,z,w,d,h)}
 // koridor sonları ve çatı köprüleri
 kutu(K,'duz',0,PY,-D2+.4,2*KO,h,.8,BE,{ust:0xc9c7c0});duvar(K,0,-D2+.4,2*KO,.8,h);for(const s of[-1,1]){kutu(K,'duz',s*(W2-.4),PY,0,.8,h,12,BE,{ust:0xc9c7c0});duvar(K,s*(W2-.4),0,.8,12,h)}
 const cati=(x,z,w,d)=>{const q=g(x,z);walls.push({x:q[0],z:q[2],w,d,a:K.a,type:3,h:-9,alt:PY+10.6,ust:PY+h+.5})};
 cati(0,0,2*KO,2*D2);cati(-(W2+KO)/2,0,W2-KO,12);cati((W2+KO)/2,0,W2-KO,12);
 for(let i=0;i<16;i++){const z=-D2+2+i*4;const b=[[-KO,10.9],[-3,12.3],[3,12.3],[KO,10.9]];for(let j=0;j<3;j++){const m=j===1?'isik':'duz',c=j===1?0xf4f8fc:0xe4e2dc,P=(u,v,y=0)=>K.w(b[u][0],PY+b[u][1]+y,z+v*2);dort(m,P(j,-1),P(j+1,-1),P(j+1,1),P(j,1),c);dort('duz',P(j,-1,.3),P(j+1,-1,.3),P(j+1,1,.3),P(j,1,.3),j===1?0x8fb4cc:0xb9b7b0)}kutu(K,'duz',0,PY+12.05,z-2,6.2,.2,.24,GR,{ust0:1})}
 for(const s of[-1,1])for(let i=0;i<8;i++){const x=s*(KO+1.9+i*3.8);kutu(K,'duz',x,PY+10.8,0,3.9,.4,12,0xe4e2dc);kutu(K,'isik',x,PY+10.72,0,2.2,.06,5,0xfff6e4)}
 // zemin karoları
 for(let i=0;i<16;i++)for(const s of[-1,1])dort('duz',...[[-1,0],[1,0],[1,1],[-1,1]].map(([u,v])=>K.w(s*3.6+u*1.7,PY+.035,-D2+1.2+i*4+v*3.4)),(i+(s>0?1:0))%2?0xa9b4bb:0xc8bfae);for(let i=0;i<17;i++){const x=-34+i*4;if(Math.abs(x)>KO)dort('duz',...[[-1,-1],[-1,1],[1,1],[1,-1]].map(([u,v])=>K.w(x+u*1.6,PY+.035,v*1.7)),i%2?0xa9b4bb:0xc8bfae)}
 // dükkân cepheleri: iki kat. k: cepheye bakan yerel çerçeve
 const TR=['vitrin','market','kafe','vitrin','altin','ofis','vitrin','cam','kumas','vitrin'];let n=0;const sira=(x0,z0,x1,z1,yn)=>{const l=uz(x0,z0,x1,z1),m=Math.floor(l/4.1);for(let i=0;i<m;i++){const t=(i+.5)/m,q=g(x0+(x1-x0)*t,z0+(z1-z0)*t),k=kr(q[0],q[2],K.a+yn),w=l/m-.25;for(const kat of[0,1]){const y=PY+(kat?5.3:0),a=TR[(n*3+kat*5+i)%10];sec(q[0],q[2]);yz(k.w(-w/2,y,.04),k.w(w/2,y,.04),k.w(w/2,y+3.5,.04),k.w(-w/2,y+3.5,.04),'d_'+a);levha(k,0,y+3.55,.12,Math.min(w-.3,3.4),.62,lv[a][(n+i)%lv[a].length])}kutu(k,'duz',l/m/2,PY,.12,.3,10.7,.3,BE,{ust0:1});n++}
  // üst kat gezintisi ve cam korkuluk
  const q=g((x0+x1)/2,(z0+z1)/2),k=kr(q[0],q[2],K.a+yn);kutu(k,'duz',0,PY+4.7,1,l,.5,2.1,0xf0eee8,{a:.75});dort('duz',k.w(-l/2,PY+5.2,2),k.w(l/2,PY+5.2,2),k.w(l/2,PY+6.1,2),k.w(-l/2,PY+6.1,2),0xa9c6d2);kutu(k,'duz',0,PY+6.1,2,l,.09,.12,GR)};
 for(const s of[-1,1]){const yn=s>0?-Math.PI/2:Math.PI/2;sira(s*KO,s>0?6.2:D2-3,s*KO,s>0?D2-3:6.2,yn);sira(s*KO,s>0?-D2+1:-6.2,s*KO,s>0?-6.2:-D2+1,yn);sira(s*(s>0?KO:W2-1),6,s*(s>0?W2-1:KO),6,Math.PI);sira(s*(s>0?W2-1:KO),-6,s*(s>0?KO:W2-1),-6,0)}
 {const q=g(0,-D2+.8),k=kr(q[0],q[2],K.a);sec(q[0],q[2]);for(const u of[-5,0,5])yz(k.w(u-2.3,PY,.04),k.w(u+2.3,PY,.04),k.w(u+2.3,PY+4.4,.04),k.w(u-2.3,PY+4.4,.04),'d_market');levha(k,0,PY+4.7,.12,6.4,1.1,lv.market[0]);levha(k,0,PY+7.4,.12,6.4,1.1,lv.avm[1])}
 // orta alan: yürüyen merdiven, büfe, saksı, oturma yerleri
 for(const s of[-1,1]){const x=s*1.2,P=(u,y,z)=>K.w(x+u*.9,PY+y,z),r0=-9,r1=-20;for(const u of[-1,1]){dort('duz',P(u,0,r0),P(u,5.2,r1),P(u,4.6,r1),P(u,-.02,r0-1.4),0xc4c8cc);dort('duz',P(u,0,r0),P(u,.95,r0),P(u,6.15,r1),P(u,5.2,r1),0xa8ccd8)}for(let i=0;i<20;i++){const a=i/20,b=(i+1)/20,z=t=>r0+(r1-r0)*t;dort('duz',P(-1,5.2*a+.05,z(a)),P(1,5.2*a+.05,z(a)),P(1,5.2*b+.05,z(b)),P(-1,5.2*b+.05,z(b)),i%2?0x3a3e42:0x5a6066)}}duvar(K,0,-14.5,4.4,11,5);kutu(K,'duz',0,PY+4.7,-21.4,2*KO,.5,2.8,0xf0eee8,{a:.75});
 for(const[z,c,a]of[[14,0xc8281e,'kafe'],[24,0x2f7a44,'market']]){kutu(K,'duz',0,PY,z,3.2,1.1,2.6,c,{ust:0xf0e8d8});kutu(K,'duz',0,PY+2.5,z,3.6,.24,3,c);for(const u of[-1.5,1.5])for(const v of[-1.2,1.2])kutu(K,'duz',u,PY+1,z+v,.1,1.6,.1,0xe8e8e8,{ust0:1});duvar(K,0,z,3.2,2.6,2.6);const q=g(0,z+1.52),k=kr(q[0],q[2],K.a);levha(k,0,PY+2.74,0,2.6,.5,lv[a][a==='kafe'?3:1])}
 for(const[x,z]of[[-4.6,9],[4.6,9],[-4.6,19],[4.6,19],[4.6,-26],[-4.6,-26]]){cok(K,'duz',x,PY,z,.7,.85,.8,10,0xf2f0ea,{ust:0x4a3a28});for(let i=0;i<7;i++){const a=i*.9;dort('duz',K.w(x,PY+.7,z),K.w(x+Math.sin(a)*.5,PY+1.5,z+Math.cos(a)*.5),K.w(x+Math.sin(a)*.95,PY+1.95,z+Math.cos(a)*.95),K.w(x+Math.sin(a+.4)*.5,PY+1.6,z+Math.cos(a+.4)*.5),i%2?0x3f7a3a:0x5a9440)}const q=g(x,z);ekle({x:q[0],z:q[2],r:.85,y:PY,top:PY+1.6})}
 // enine koridorda yemek alanı
 const masa=(x,z,a)=>{const q=g(x,z),k=kr(q[0],q[2],a);kutu(k,'duz',0,PY+.68,0,1.1,.07,1.1,0xf0ece2);donel(k,'duz',0,0,[[.3,PY],[.06,PY+.08],[.06,PY+.68]],8,0x6a7076);duvar(K,x,z,1,1,.75);for(let i=0;i<4;i++){const b=i*1.5708,X=Math.sin(b)*1.12,Z=Math.cos(b)*1.12;kutu(k,'duz',X,PY+.42,Z,.5,.08,.5,KR);donel(k,'duz',X,Z,[[.05,PY],[.05,PY+.42]],5,0x6a7076);const w=k.w(X,0,Z);oturak.push({x:w[0],z:w[2],r:a+b+Math.PI})}};
 for(const s of[-1,1])for(let i=0;i<6;i++)masa(s*(12+i*4),i%2?-2.4:2.4,.3+i*.4);
 // ön cephe: cam giriş, saçak, renkli paneller, büyük ad
 const Z=D2;for(const s of[-1,1]){kutu(K,'duz',s*5.4,PY,Z-.4,4.2,h,.5,GR);duvar(K,s*5.4,Z-.4,4.2,.5,h);for(let i=0;i<2;i++)for(let j=0;j<3;j++)dort('cam',K.w(s*5.4-1.9+i*1.95,PY+.3+j*3.9,Z-.12),K.w(s*5.4-.05+i*1.95,PY+.3+j*3.9,Z-.12),K.w(s*5.4-.05+i*1.95,PY+3.9+j*3.9,Z-.12),K.w(s*5.4-1.9+i*1.95,PY+3.9+j*3.9,Z-.12),0x7fa8bc)}
 kutu(K,'duz',0,PY+4.4,Z-.4,6.8,h-4.4,.5,GR);for(let i=0;i<4;i++)for(let j=0;j<2;j++)dort('cam',K.w(-3.2+i*1.62,PY+4.8+j*3.7,Z-.12),K.w(-1.7+i*1.62,PY+4.8+j*3.7,Z-.12),K.w(-1.7+i*1.62,PY+8.3+j*3.7,Z-.12),K.w(-3.2+i*1.62,PY+8.3+j*3.7,Z-.12),0x7fa8bc);{const q=g(0,Z-.4);walls.push({x:q[0],z:q[2],w:6.8,d:.6,a:K.a,type:3,h:-9,alt:PY+4.4,ust:PY+h})}
 kutu(K,'duz',0,PY+4.35,Z+2.6,17,.4,5.6,KR,{a:.7});for(const x of[-7.6,7.6]){donel(K,'duz',x,Z+4.6,[[.26,PY],[.26,PY+4.35]],10,0xdadada);const q=g(x,Z+4.6);ekle({x:q[0],z:q[2],r:.3,y:PY,top:PY+4.3})}
 {const q=g(0,Z),k=kr(q[0],q[2],K.a);kutu(k,'duz',0,PY+h,-.4,22,3.4,.8,KR);levha(k,0,PY+h+.35,.06,20,2.5,lv.avm[0]);levha(k,0,PY+4.38,5.45,6,.75,lv.avm[4])}
 for(const s of[-1,1])for(let i=0;i<5;i++){const x=s*(10.6+i*5.8),q=g(x,Z),k=kr(q[0],q[2],K.a);kutu(k,'duz',0,PY+6,.06,5.3,5.6,.14,i%2?KR:0xd9d5ca);sec(q[0],q[2]);yz(k.w(-2.6,PY,.05),k.w(2.6,PY,.05),k.w(2.6,PY+4.6,.05),k.w(-2.6,PY+4.6,.05),'d_'+['vitrin','kafe','market','vitrin','ofis'][i]);kutu(k,'duz',0,PY+4.6,.4,5.5,.3,.9,GR);if(i%2===0)levha(k,0,PY+7.6,.2,4.6,1.4,lv.avm[i/2+1])}
 for(const[a,b,n]of[[-W2,Math.PI*1.5,7],[W2,Math.PI/2,7]])for(let i=0;i<n;i++){const q=g(a,-27+i*9),k=kr(q[0],q[2],K.a+(a>0?Math.PI/2:-Math.PI/2));kutu(k,'duz',0,PY+1,.08,8,10.4,.16,i%3===1?KR:i%2?0xd0ccc2:0xf2f0ea)}
 for(let i=0;i<6;i++){const q=g(-26+i*10.4,-10+(i%2)*9);kutu(kr(q[0],q[2],0),'duz',0,PY+h,0,2.6,1.4,2,0xa8adb2)}
 for(const[x,z]of[[0,28],[0,9],[0,-4],[-22,0],[22,0],[0,-27]]){const q=g(x,z);lambalar.push({x:q[0],y:PY+7,z:q[2]})}
 // ---- otopark ----
 const y=(x,z)=>H(x,z)+.05,ciz=(x0,z0,x1,z1,c)=>dort('duz',[x0,y(x0,z1),z1],[x1,y(x1,z1),z1],[x1,y(x1,z0),z0],[x0,y(x0,z0),z0],c),RK=[0xf0f0ec,0xb9bdc2,0x8e1f2b,0x2a3a5a,0x2b2d31,0xd8d4c4,0x4a6a50,0xc8b48a];let c_=0;
 for(const[x,yn]of[[1550,1],[1557.6,-1],[1567,1],[1574.6,-1]])for(let i=0;i<=20;i++){const z=-825+i*4;if(Math.abs(z+784)<7.5)continue;ciz(x-3.2,z-.08,x+3.2,z+.08,0xe8e6de);if(i<20&&Math.abs(z+2+784)>8.5&&R()<.55)araba(x,z+2,yn*Math.PI/2+(R()<.3?Math.PI:0),RK[c_++%8],c_%4===2)}
 for(const s of[-1,1])for(let i=0;i<7;i++)ciz(1540+i*7,-784+s*.1-.1,1543+i*7,-784+s*.1+.1,0xe8e6de);for(let i=0;i<6;i++)ciz(1581+0,-788+i*1.5,1585,-787.3+i*1.5,0xe8e6de);
 for(const[x,z]of[[1562,-804],[1562,-764],[1543,-822],[1543,-746]]){zemin(H(x,z));lamba(x,z,5)}
 // yol kenarındaki totem
 {const x=1531,z=-796,q=kr(x,z,-Math.PI/2),Y0=H(x,z);kutu(q,'duz',0,Y0-.5,0,3.4,9.5,.7,KR);for(const e of[0,1]){const k=kr(x,z,-Math.PI/2+e*Math.PI);levha(k,0,Y0+6.8,.36,3.1,1.1,lv.avm[0]);levha(k,0,Y0+5.2,.36,3.1,.9,lv.avm[1]);levha(k,0,Y0+3.8,.36,3.1,.9,lv.avm[2])}walls.push({x,z,w:3.4,d:.7,a:-Math.PI/2,type:3,h:9,alt:Y0,ust:Y0+9})}
 for(const[x,z,a]of[[3,21,.6],[-3.4,12,2],[3.2,3,1],[-3,-24,.2]]){const q=g(x,z);ayakta.push([q[0],q[2],a])}}
// ---------- PARK: gölet ve kara taş köprü ----------
{const{x:cx,z:cz}=PARK,P0=mey.kpark,K=kr(cx,cz,0);zemin(P0);basla('kpark',cx,cz);const TS=0xd2c6ae,SU=0x3a8390,BZ=[0x3c3c40,0x47474c,0x333337,0x505055];
 // gölet: kapsül biçimi
 const kap=(r,L)=>{const p=[];for(let i=0;i<=14;i++){const a=-Math.PI/2+i/14*Math.PI;p.push([Math.sin(a)*r,L+Math.cos(a)*r])}for(let i=0;i<=14;i++){const a=Math.PI/2+i/14*Math.PI;p.push([Math.sin(a)*r,-L+Math.cos(a)*r])}return p},ic=kap(6.4,8.6),dis=kap(7.2,8.6);ic.forEach((p,i)=>{const q=ic[(i+1)%ic.length],a=dis[i],b=dis[(i+1)%ic.length],w=([u,v],y)=>K.w(u,P0+y,v);dort('duz',w([0,0],.1),w(p,.1),w(q,.1),w([0,0],.1),SU);dort('duz',w(p,.34),w(a,.34),w(b,.34),w(q,.34),TS);dort('duz',w(a,0),w(b,0),w(b,.34),w(a,.34),0xb0a48c);dort('duz',w(q,.1),w(p,.1),w(p,.34),w(q,.34),0xa89c84)});
 for(const s of[-1,1])ekle({x:cx,z:cz+s*9.6,r:7.1,y:P0-1,top:P0+.6});
 for(const s of[-1,1]){donel(K,'duz',0,s*9.6,[[.5,P0+.1],[.4,P0+.8],[.08,P0+1]],10,TS);donel(K,'duz',0,s*9.6,[[.06,P0+.9],[.09,P0+2.6],[.02,P0+3.2]],6,0xd8f0f4)}
 // yollar
 const yol=(p,w,c)=>{for(let i=0;i<p.length-1;i++){const[a,b]=p[i],[d,e]=p[i+1],l=uz(a,b,d,e),nx=-(e-b)/l*w/2,nz=(d-a)/l*w/2,f=(x,z)=>[cx+x,H(cx+x,cz+z)+.07,cz+z];if(Math.abs(a)<11.2&&Math.abs(b)<2.4&&Math.abs(d)<11.2&&Math.abs(e)<2.4)continue;dort('duz',f(a+nx,b+nz),f(d+nx,e+nz),f(d-nx,e-nz),f(a-nx,b-nz),c)}};
 const hal=[];for(let i=0;i<=36;i++){const a=i/36*6.283;hal.push([Math.sin(a)*13.5,Math.cos(a)*17.6])}yol(hal,2.4,0xd6cab2);for(const s of[-1,1]){const p=[],q=[];for(let i=0;i<=9;i++){p.push([s*(11.2+i*2),0]);q.push([0,s*(17.6+i*1.15)])}yol(p,3,0xd6cab2);yol(q,2.6,0xd6cab2)}
 // köprü: 1–3–5 bazalt taş örgüsü, tek göz kemer
 const n=26,Lk=KOP.L,yk=u=>P0+.12+KOP.h*Math.cos(u/Lk*Math.PI)**1.4,ke=u=>{const t=u/5.6;return Math.abs(t)>=1?P0-.2:P0+.1+Math.sqrt(1-t*t)*2.05};for(let i=0;i<n;i++){const a=-Lk/2+i*Lk/n,b=a+Lk/n,w=KOP.w,c=BZ[i%4];dort('duz',K.w(a,yk(a),w),K.w(b,yk(b),w),K.w(b,yk(b),-w),K.w(a,yk(a),-w),BZ[(i*3+1)%4]);
  for(const s of[-1,1]){const P=(u,y)=>K.w(u,y,s*(w+.22)),q=s>0?[P(a,ke(a)),P(b,ke(b)),P(b,yk(b)),P(a,yk(a))]:[P(b,ke(b)),P(a,ke(a)),P(a,yk(a)),P(b,yk(b))];dort('duz',...q,c);const m=(a+b)/2,k=K.w(m,0,s*(w+.1));kutu(kr(k[0],k[2],0),'duz',0,Math.min(yk(a),yk(b)),0,Lk/n+.02,.95+Math.abs(yk(a)-yk(b)),.36,BZ[(i+2)%4],{ust:0x5a5a60})}if(Math.abs(a)<5.7)dort('duz',K.w(a,ke(a),-w),K.w(b,ke(b),-w),K.w(b,ke(b),w),K.w(a,ke(a),w),0x2a2a2d)}
 for(const s of[-1,1])duvar(K,0,s*(KOP.w+.14),Lk,.4,3.5);
 // banklar, kamelya, oyun alanı
 for(let i=0;i<8;i++){const a=(i>>1)*1.5708+(i%2?1.05:.5),x=cx+Math.sin(a)*16,z=cz+Math.cos(a)*20.4,k=kr(x,z,a+Math.PI),y=H(x,z);kutu(k,'duz',0,y+.42,0,2,.09,.55,0x9a6a3a);kutu(k,'duz',0,y+.7,-.28,2,.45,.08,0x9a6a3a);for(const u of[-.8,.8])kutu(k,'duz',u,y,0,.12,.42,.5,0x3a4046);walls.push({x,z,w:2,d:.6,a:k.a,type:3,h:.9,alt:y,ust:y+1});if(i%2){zemin(H(x+2,z));lamba(x+Math.sin(a+1.57)*1.8,z+Math.cos(a+1.57)*1.8,3.5)}else if(i%4===0||i===6)oturak.push({x:x-Math.sin(a)*.1,z:z-Math.cos(a)*.1,r:a+Math.PI,h:1})}
 for(const[u,v]of[[-23,-19],[23,19]]){const y=H(cx+u,cz+v),k=kr(cx+u,cz+v,.4);zemin(y);cok(k,'duz',0,y-.2,0,2.7,2.7,.32,8,TS);for(let i=0;i<8;i++){const a=(i+.5)/8*6.283;kutu(k,'duz',Math.sin(a)*2.35,y,Math.cos(a)*2.35,.14,2.7,.14,0x7a4e28,{ust0:1})}donel(k,'duz',0,0,[[3.1,y+2.6],[1.6,y+3.5],[.05,y+4.1]],8,0xa8452c,{});kutu(k,'duz',0,y+.1,0,1.2,.75,1.2,0x9a6a3a);walls.push({x:cx+u,z:cz+v,w:1.2,d:1.2,a:.4,type:3,h:.8,alt:y,ust:y+.9})}
 {const u=22,v=-19,x=cx+u,z=cz+v,y=H(x,z),k=kr(x,z,.4);dort('duz',k.w(-5,y+.08,5),k.w(5,y+.08,5),k.w(5,y+.08,-4),k.w(-5,y+.08,-4),0xb8604a);for(const a of[-.7,.7])for(const b of[-.7,.7])kutu(k,'duz',a-2,y,b,.12,3,.12,0x2a6ab0);kutu(k,'duz',-2,y+1.7,0,1.6,.12,1.6,0xe0a020);cok(k,'duz',-2,y+3,0,1.35,.05,.9,4,0xc8281e,{d:.5});dort('duz',k.w(-2.45,y+1.75,.8),k.w(-1.55,y+1.75,.8),k.w(-1.55,y+.2,3.8),k.w(-2.45,y+.2,3.8),0xc8281e);const q=k.w(-2,0,0);walls.push({x:q[0],z:q[2],w:1.7,d:1.7,a:.4,type:3,h:3,alt:y,ust:y+3});kutu(k,'duz',2.6,y+.6,0,3.4,.12,.3,0x2f7a44);donel(k,'duz',2.6,0,[[.3,y],[.12,y+.6]],6,0x5a6268)}
 ayakta.push([cx-14,cz+3,.7],[cx+13,cz-4,2],[cx+24,cz-13,.3],[cx,cz+19,1.2])}
// ---------- HALI SAHA ----------
{const m=V.mey.find(a=>a[0]==='saha'),cx=(m[1]+m[2])/2,cz=(m[3]+m[4])/2,K=kr(cx,cz,0),y=m[5],A=21,B=13;zemin(y);basla('saha',cx,cz);const q=(x0,z0,x1,z1,c,h=.06)=>dort('duz',K.w(x0,y+h,z1),K.w(x1,y+h,z1),K.w(x1,y+h,z0),K.w(x0,y+h,z0),c);for(let i=0;i<10;i++)q(-A+i*4.2,-B,-A+(i+1)*4.2,B,i%2?0x3f8a3c:0x357a34);const BY=0xeef0ea;for(const s of[-1,1]){q(-A,s*B-.1,A,s*B+.1,BY,.085);q(s*A-.1,-B,s*A+.1,B,BY,.085);q(s*A-(s>0?6:0),-6,s*A+(s>0?0:6),-5.8,BY,.085);q(s*A-(s>0?6:0),5.8,s*A+(s>0?0:6),6,BY,.085);q(s*(A-6)-.1,-6,s*(A-6)+.1,6,BY,.085);
  for(const u of[-2.4,2.4])kutu(K,'duz',s*A,y,u,.14,2.4,.14,0xffffff);kutu(K,'duz',s*A,y+2.4,0,.14,.14,4.94,0xffffff);kutu(K,'duz',s*(A+1.3),y,0,.05,1.9,4.8,0xc8d0d4)}q(-.1,-B,.1,B,BY,.085);for(let i=0;i<20;i++){const a=i/20*6.283,b=(i+1)/20*6.283,f=(r,t)=>K.w(Math.sin(t)*r,y+.085,Math.cos(t)*r);dort('duz',f(3,a),f(3.2,a),f(3.2,b),f(3,b),BY)}
 // tel örgü direkleri, tribün, ışık direkleri
 for(const s of[-1,1])for(let i=0;i<=8;i++){kutu(K,'duz',-A-2+i*(2*A+4)/8,y,s*(B+1.6),.1,3.4,.1,0x3a7a4a,{ust0:1});if(i<8)for(const h of[1.1,2.2,3.35])kutu(K,'duz',-A-2+(i+.5)*(2*A+4)/8,y+h,s*(B+1.6),(2*A+4)/8,.05,.05,0x4a8a5a)}duvar(K,0,-(B+1.6),2*A+4,.2,3.4);
 for(const s of[-1,1]){duvar(K,s*(A/2+3.5),B+1.6,A-3,.2,3.4)}
 for(const[u,v]of[[-A-1.4,-B-1],[A+1.4,-B-1],[-A-1.4,B+1],[A+1.4,B+1]]){donel(K,'duz',u,v,[[.16,y],[.1,y+8]],6,0x8a9096);kutu(K,'isik',u,y+7.8,v,1.4,.5,.3,0xfff6dc);const w=K.w(u,0,v);ekle({x:w[0],z:w[2],r:.2,y,top:y+7});lambalar.push({x:w[0],y:y+7.6,z:w[2]})}
 donel(K,'duz',2,1.5,[[.02,y+.09],[.2,y+.2],[.24,y+.33],[.2,y+.46],[.02,y+.57]],10,0xf4f4f0);for(const[u,v,a]of[[-3,2,1],[5,-3,2.4],[-12,-4,.2],[11,5,4]]){const w=K.w(u,0,v);ayakta.push([w[0],w[2],a,1])}}
return{oturak,ayakta,yer(x,z){return Math.abs(x-1599)<63&&Math.abs(z+784)<43?'Karaköprü AVM':Math.abs(x-PARK.x)<30&&Math.abs(z-PARK.z)<29?'Kara Köprü Parkı':Math.abs(x-1717)<25&&Math.abs(z+1130)<17?'Halı Saha':uz(x,z,1629,-1130)<20?'Karaköprü Camii':''},
 ortu(x,z){return Math.abs(x-1599)<63&&Math.abs(z+784)<42||Math.abs(x-1717)<25&&Math.abs(z+1130)<17||uz(x,z,1629,-1130)<20?2:Math.abs(x-PARK.x)<30&&Math.abs(z-PARK.z)<29?(uz(x,0,PARK.x,0)<8&&Math.abs(z-PARK.z)<17?2:1):0},
 tavan(x,z){const u=x-AX,v=z-AZ;return Math.abs(u)<D2&&Math.abs(v)<KO||Math.abs(u)<6&&Math.abs(v)<W2?mey.avm+10.6:1e9},
 adlar:[['Karaköprü AVM',1624,0,-784],['Kara Köprü Parkı',1602,0,-1229],['Karaköprü Camii',1629,0,-1130],['Halı Saha',1717,0,-1130]],
 harita(g){const d=(x0,x1,z0,z1,c)=>{g.fillStyle=c;g.fillRect(x0,z0,x1-x0,z1-z0)};d(1536,1590,-826,-742,'#8f9196');d(1592,1656,-822,-746,'#c3a78e');d(1592,1656,-791.5,-776.5,'#e8e4da');d(1618,1630,-822,-746,'#e8e4da');d(1572,1632,-1258,-1200,'#7d9a4c');g.fillStyle='#5fa3b0';g.beginPath();g.ellipse(PARK.x,PARK.z,6.4,15,0,0,7);g.fill();d(1591,1613,-1231.3,-1226.7,'#333');d(1696,1738,-1143,-1117,'#4a9a48');g.fillStyle='#8f98a2';g.beginPath();g.arc(1629,-1132,6,0,7);g.fill()}}}
