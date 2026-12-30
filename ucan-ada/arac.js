// Zırhlı arazi aracı: bütün parçalar hesapla kurulur. Ölçü metre, önü +z, tekerlerin bastığı yer y=0.
// Ölçüler örnek görselin yan (240 nokta = 1 m) görünüşünden okunur: Z(px), Y(py).
const Z=p=>(655-p)/240,Y=p=>(680-p)/240,ara=(a,b,t)=>a+(b-a)*t;
export const ARAC={en:2.42,boy:5,yuk:2.4,yaricap:.55,iz:1,on:Z(258),arka:Z(1065)};
let ortak=null;
function hazirla(T){if(ortak)return ortak;
 // yansıma: gökyüzü, ufuk ve toprak
 const k=document.createElement('canvas');k.width=256;k.height=128;const g=k.getContext('2d'),q=g.createLinearGradient(0,0,0,128);
 for(const[a,c]of[[0,'#7fa3c8'],[.38,'#dfe9f2'],[.49,'#ffffff'],[.52,'#8d8c88'],[1,'#55565a']])q.addColorStop(a,c);g.fillStyle=q;g.fillRect(0,0,256,128);g.fillStyle='rgba(70,80,70,.55)';for(let i=0;i<40;i++)g.fillRect(i*6.5,58-(i*37%11),5,8+(i*37%11));
 const env=new T.CanvasTexture(k);env.mapping=T.EquirectangularReflectionMapping;
 // desenler: 0 Alderon arması, 1 Siberia arması, 2 ızgara, 3 far camı
 const d=document.createElement('canvas');d.width=d.height=512;const c=d.getContext('2d');
 const huc=(i,f)=>{c.save();c.translate(i%2*256,(i>>1)*256);c.beginPath();c.rect(0,0,256,256);c.clip();c.translate(128,128);f();c.restore()};
 const cerceve=()=>{c.beginPath();for(let i=0;i<6;i++){const a=i*Math.PI/3;c[i?'lineTo':'moveTo'](Math.sin(a)*116,-Math.cos(a)*116)}c.closePath();c.lineWidth=13;c.stroke()};
 huc(0,()=>{c.strokeStyle=c.fillStyle='#2a1c10';cerceve();for(let i=0;i<5;i++){c.rotate(Math.PI*2/5);c.beginPath();c.moveTo(0,-4);c.quadraticCurveTo(31,-38,0,-82);c.quadraticCurveTo(-31,-38,0,-4);c.fill()}});
 huc(1,()=>{c.strokeStyle=c.fillStyle='#16202e';cerceve();c.lineWidth=12;c.lineCap='square';for(let i=0;i<6;i++){c.rotate(Math.PI/3);c.beginPath();c.moveTo(0,0);c.lineTo(0,-80);c.moveTo(0,-46);c.lineTo(20,-66);c.moveTo(0,-46);c.lineTo(-20,-66);c.stroke()}});
 huc(2,()=>{c.fillStyle='#0b0c0d';c.fillRect(-128,-128,256,256);c.strokeStyle='#4a4d50';c.lineWidth=5;const r=17;for(let j=-6;j<7;j++)for(let i=-6;i<7;i++){const x=i*r*1.74+(j&1)*r*.87,y=j*r*1.5;c.beginPath();for(let n=0;n<7;n++){const a=n*Math.PI/3;c[n?'lineTo':'moveTo'](x+Math.sin(a)*r*.86,y+Math.cos(a)*r*.86)}c.stroke()}});
 huc(3,()=>{c.fillStyle='#c9ced2';c.fillRect(-128,-128,256,256);for(let j=0;j<14;j++)for(let i=0;i<15;i++){c.fillStyle=(i+j)%2?'#f6f8fa':'#9fa6ac';c.beginPath();c.arc(-128+i*18.5+(j&1)*9,-120+j*18.5,6.5,0,7);c.fill()}});
 const t=new T.CanvasTexture(d);t.anisotropy=8;const S=T.DoubleSide;
 return ortak={boya:new T.MeshPhongMaterial({vertexColors:true,specular:0x5a5a5a,shininess:46,envMap:env,reflectivity:.13,side:S}),
  koyu:new T.MeshPhongMaterial({vertexColors:true,specular:0x2c2e30,shininess:22,side:S}),
  cam:new T.MeshPhongMaterial({vertexColors:true,specular:0xb8c4cc,shininess:130,envMap:env,reflectivity:.34,side:S}),
  isik:new T.MeshBasicMaterial({vertexColors:true,side:S}),ayna:new T.MeshBasicMaterial({vertexColors:true,side:S}),
  desen:new T.MeshPhongMaterial({map:t,alphaTest:.5,specular:0x333333,shininess:30,side:S})}}
function kurucu(T){const P={},al=a=>P[a]||(P[a]={p:[],c:[],u:[]}),R=new T.Color();
 let ref=null; // yüzün dışa baktığı yön buna göre bulunur (0: olduğu gibi)
 const uc=(ad,a,b,c,renk,uv)=>{if(ref!==0){const m=[0,1,2].map(i=>(a[i]+b[i]+c[i])/3),o=ref||[0,1.12,Math.max(-1.9,Math.min(1.9,m[2]))],e=[0,1,2].map(i=>b[i]-a[i]),f=[0,1,2].map(i=>c[i]-a[i]);if((e[1]*f[2]-e[2]*f[1])*(m[0]-o[0])+(e[2]*f[0]-e[0]*f[2])*(m[1]-o[1])+(e[0]*f[1]-e[1]*f[0])*(m[2]-o[2])<0){[b,c]=[c,b];if(uv)uv=[uv[0],uv[2],uv[1]]}}const q=al(ad);q.p.push(...a,...b,...c);R.setHex(renk);for(let i=0;i<3;i++){q.c.push(R.r,R.g,R.b);const t=uv?uv[i]:[0,0];q.u.push(t[0],t[1])}};
 const dort=(ad,a,b,c,d,r,uv)=>{uc(ad,a,b,c,r,uv&&[uv[0],uv[1],uv[2]]);uc(ad,a,c,d,r,uv&&[uv[0],uv[2],uv[3]])};
 const M=new T.Matrix4(),E=new T.Euler(),Q=new T.Quaternion(),V=new T.Vector3();
 // pahlı kutu: üst yüzü (ux,uz) oranında daralabilir
 const pah=(ad,w,h,d,b,yer,don,renk,ux=1,uz=1)=>{const eski=ref;ref=yer;M.compose(new T.Vector3(...yer),Q.setFromEuler(E.set(...(don||[0,0,0]))),V.set(1,1,1));const X=w/2,H=h/2,D=d/2,n=(sx,sy,sz,k)=>{const o=[X-b,H-b,D-b];o[k]+=b;const kx=sy>0?ux:1,kz=sy>0?uz:1;V.set(sx*o[0]*kx,sy*o[1],sz*o[2]*kz).applyMatrix4(M);return[V.x,V.y,V.z]};
  for(const s of[-1,1]){dort(ad,n(s,-1,-1,0),n(s,1,-1,0),n(s,1,1,0),n(s,-1,1,0),renk);dort(ad,n(-1,s,-1,1),n(1,s,-1,1),n(1,s,1,1),n(-1,s,1,1),renk);dort(ad,n(-1,-1,s,2),n(1,-1,s,2),n(1,1,s,2),n(-1,1,s,2),renk)}
  if(b)for(const s of[-1,1])for(const t of[-1,1]){dort(ad,n(s,t,-1,0),n(s,t,1,0),n(s,t,1,1),n(s,t,-1,1),renk);dort(ad,n(s,-1,t,0),n(s,1,t,0),n(s,1,t,2),n(s,-1,t,2),renk);dort(ad,n(-1,s,t,1),n(1,s,t,1),n(1,s,t,2),n(-1,s,t,2),renk);for(const r of[-1,1])uc(ad,n(s,t,r,0),n(s,t,r,1),n(s,t,r,2),renk)}ref=eski};
 // hazır geometri ekle (silindir, halka…)
 const geo=(ad,G,yer,don,renk)=>{const eski=ref;ref=0;const g=G.index?G.toNonIndexed():G;M.compose(new T.Vector3(...yer),Q.setFromEuler(E.set(...(don||[0,0,0]))),V.set(1,1,1));const p=g.attributes.position;for(let i=0;i<p.count;i+=3){const o=[];for(let k=0;k<3;k++){V.fromBufferAttribute(p,i+k).applyMatrix4(M);o.push([V.x,V.y,V.z])}uc(ad,...o,renk)}ref=eski};
 const bitir=(grup,mt,golge=true)=>{for(const ad in P){const q=P[ad],g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(q.p,3));g.setAttribute('color',new T.Float32BufferAttribute(q.c,3));if(ad==='desen')g.setAttribute('uv',new T.Float32BufferAttribute(q.u,2));g.computeVertexNormals();const m=new T.Mesh(g,mt[ad]);m.castShadow=golge&&(ad==='boya'||ad==='koyu');m.receiveShadow=ad!=='isik';grup.add(m)}return grup};
 return{uc,dort,pah,geo,bitir,yon:v=>{ref=v}}}
// ulke: 0 Alderon (kum rengi), 1 Siberia (beyaz)
export function aracYap(T,ulke,ic){
 const mt=ic?icMat(T):hazirla(T),K=kurucu(T),{uc,dort,pah,geo}=K,A=!ulke;
 const G1=A?0xc9a670:0xffffff,G2=A?0xbd9a64:0xf6f8f9,G3=A?0xa98757:0xdfe3e6,KY=0x34373a,KZ=0x1f2123,KA=0x4a4e52,TR=0xff8a1e,KR=0xff4a14,CZ=A?0x4b3920:0x43484d,CAM=0x23292e;
 const TV=(a,k)=>{const r=new T.Color(a).multiplyScalar(k);return r.getHex()};
 const ayna=f=>{f(1);f(-1)};
 // ---------- alt gövde: boydan boya kesitler ----------
 // [px, yarı genişlik, alt py, omuz py, sırt py, orta py]
 const S=[[70,.80,468,354,349,356],[92,.93,455,348,340,346],[115,.955,432,344,332,339],[170,.965,356,334,320,327],[355,.975,350,312,302,308],[440,.985,497,300,296,298],[905,.985,502,298,296,296],[990,.98,320,290,290,290],[1155,.95,316,280,280,280],[1197,.945,412,281,281,281],[1228,.93,430,404,404,404]];
 const kes=s=>{const[p,w,a,o,r,m]=s,z=Z(p),ya=Y(a),yo=Y(o),h=yo-ya,kal=Math.min(1,h/.35);return[[w-.07*kal,ya,z],[w+.03*kal,ara(ya,yo,.42),z],[w+.012*kal,ara(ya,yo,.72),z],[w,yo,z],[.52,Y(r),z],[0,Y(m),z]]};
 const KS=S.map(kes),renk=[G3,G2,G1,G1,G1];
 for(let i=0;i<(ic?5:S.length-1);i++)for(let j=0;j<5;j++)ayna(s=>{const f=p=>[p[0]*s,p[1],p[2]];dort('boya',f(KS[i][j]),f(KS[i+1][j]),f(KS[i+1][j+1]),f(KS[i][j+1]),renk[j])});
 // ön ve arka kapak yüzü
 if(!ic)for(const k of[KS[0],KS[S.length-1]])for(let j=0;j<5;j++){const a=k[j],b=k[j+1];dort('boya',a,b,[-b[0],b[1],b[2]],[-a[0],a[1],a[2]],G2)}
 const bul=(L,px)=>{let i=0;while(i<L.length-2&&L[i+1][0]<px)i++;return[i,Math.min(1,Math.max(0,(px-L[i][0])/(L[i+1][0]-L[i][0])))]};
 if(ic){cizgiUst([[.52,120],[.5,420]]);cizgiUst([[.3,130],[.36,420]]);return icMekan(T,K,mt,ulke,{G1,G2,CZ,ayna})}
 const HX=(px,py)=>{const[i,t]=bul(S,px),y=Y(py),q=KS[i].map((a,j)=>[ara(a[0],KS[i+1][j][0],t),ara(a[1],KS[i+1][j][1],t)]);if(y<=q[0][1])return q[0][0];for(let j=0;j<3;j++)if(y<=q[j+1][1])return ara(q[j][0],q[j+1][0],(y-q[j][1])/(q[j+1][1]-q[j][1]||1));return q[3][0]};
 // ---------- kabin ----------  [px, taban genişliği, taban py, tavan genişliği, tavan py]
 const B=[[437,.975,299,.9,297],[513,.98,299,.775,187],[945,.98,295,.755,166],[1030,.965,288,.73,172],[1130,.945,281,.68,200],[1197,.935,281,.9,281]];
 for(let i=0;i<B.length-1;i++){const a=B[i],b=B[i+1],n=(q,j,s)=>{const z=Z(q[0]);return j===0?[q[1]*s,Y(q[2]),z]:j===1?[q[3]*s,Y(q[4]),z]:[(q[3]-.1)*s,Y(q[4])+.022,z]};
  ayna(s=>{dort('boya',n(a,0,s),n(b,0,s),n(b,1,s),n(a,1,s),G1);dort('boya',n(a,1,s),n(b,1,s),n(b,2,s),n(a,2,s),G1)});dort('boya',n(a,2,1),n(b,2,1),n(b,2,-1),n(a,2,-1),G1)}
 const KX=(px,py)=>{const[i,t]=bul(B,px),a=B[i],b=B[i+1],t0=ara(a[2],b[2],t),t1=ara(a[4],b[4],t);return ara(ara(a[1],b[1],t),ara(a[3],b[3],t),Math.max(0,Math.min(1,(t0-py)/(t0-t1||1))))};
 // yan yüzeye yapışan parça ve çizgi
 const yama=(ad,F,pt,r,o=.006)=>ayna(s=>{const q=pt.map(([x,y])=>[(F(x,y)+o)*s,Y(y),Z(x)]);for(let i=1;i<q.length-1;i++)uc(ad,q[0],q[i],q[i+1],r)});
 const cizgi=(F,pt,k,r,ad='koyu',o=.007)=>{for(let i=0;i<pt.length-1;i++){const[a,b]=[pt[i],pt[i+1]],L=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.max(1,Math.ceil(L/16)),nx=-(b[1]-a[1])/L*k/2,ny=(b[0]-a[0])/L*k/2;for(let j=0;j<n;j++){const p=t=>[ara(a[0],b[0],t),ara(a[1],b[1],t)],u=p(j/n),v=p((j+1)/n);yama(ad,F,[[u[0]+nx,u[1]+ny],[v[0]+nx,v[1]+ny],[v[0]-nx,v[1]-ny],[u[0]-nx,u[1]-ny]],r,o)}}};
 // yan camlar: siyah çerçeve, koyu cam, turuncu ışık hattı
 yama('koyu',KX,[[528,297],[562,199],[893,193],[938,245],[906,296]],0x141618);
 yama('cam',KX,[[560,291],[556,262],[592,209],[799,203],[799,291]],CAM,.011);yama('cam',KX,[[826,290],[826,204],[886,202],[924,245],[898,289]],CAM,.011);
 cizgi(KX,[[560,199],[893,193],[938,245],[906,296],[836,296]],5,TR,'isik',.012);
 // ön cam: iki ön kesit arasındaki eğim
 {const on=(x,t,o=.008)=>{const p=ara(437,513,t);return[x*ara(.9,.775,t),ara(Y(297),Y(187),t)+.012+o*.6,Z(p)+o]};dort('koyu',on(-1,.0),on(1,.0),on(1,1),on(-1,1),0x141618);dort('cam',on(-.92,.09,.016),on(.92,.09,.016),on(.9,.9,.016),on(-.9,.9,.016),CAM);
  for(const x of[-.52,.18]){const a=on(x,.1,.03),b=on(x+.5,.13,.03);geo('koyu',new T.BoxGeometry(.5,.014,.014),[(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2],[0,0,.03],0x0d0e0f)}}
 pah('koyu',1.72,.05,.09,.015,[0,Y(297)+.005,Z(432)],null,KZ);
 // kapı ve panel çizgileri
 cizgi(KX,[[512,196],[486,298]],2.6,CZ);cizgi(HX,[[485,302],[487,410],[538,492]],2.6,CZ);cizgi(KX,[[812,198],[830,296]],2.6,CZ);cizgi(HX,[[830,302],[830,498]],2.6,CZ);cizgi(HX,[[487,300],[905,300]],2.2,CZ);cizgi(HX,[[830,410],[790,474]],2,CZ);
 cizgi(KX,[[942,170],[962,222],[990,286]],2.4,CZ);cizgi(HX,[[357,318],[357,350]],2.4,CZ);cizgi(HX,[[426,304],[426,380],[398,408]],2.4,CZ);cizgi(KX,[[1112,204],[1150,276]],2.2,CZ);
 // kapı kolu, işaret lambaları
 ayna(s=>{pah('koyu',.045,.085,.18,.012,[(HX(795,332)+.018)*s,Y(332),Z(795)],null,KZ);pah('boya',.02,.035,.1,.006,[(HX(795,330)+.042)*s,Y(330),Z(795)],null,G2);pah('koyu',.02,.045,.15,.006,[(HX(876,324)+.006)*s,Y(324),Z(876)],null,KZ);pah('koyu',.02,.065,.19,.008,[(HX(520,455)+.006)*s,Y(455),Z(520)],null,KZ);for(const p of[507,520,533])pah('isik',.012,.03,.04,0,[(HX(520,455)+.018)*s,Y(455),Z(p)],null,KR);pah('isik',.012,.016,.09,0,[(HX(876,324)+.016)*s,Y(324),Z(876)],null,TR);
  pah('koyu',.16,.05,.26,.014,[.82*s,Y(311)+.02,Z(388)],[0,0,-.05*s],KY);pah('koyu',.05,.03,.12,.008,[.86*s,Y(303)+.03,Z(388)],null,KZ);
  pah('isik',.1,.02,.03,0,[.66*s,Y(187)+.02,Z(526)],null,TR)});
 // armalar: arka yan ve bagaj
 const h=A?[0,.5]:[.5,.5],arma=(f,x0)=>{const N=4;for(let i=0;i<N;i++)for(let j=0;j<N;j++){const q=[[i,j],[i+1,j],[i+1,j+1],[i,j+1]].map(([a,b])=>[a/N,b/N]);dort('desen',...q.map(([a,b])=>f(a,b)),0xffffff,q.map(([a,b])=>[h[0]+(x0?1-a:a)*.5,h[1]+b*.5]))}};
 ayna(s=>arma((a,b)=>{const px=ara(1012,1100,a),py=ara(272,184,b);return[(KX(px,py)+.012)*s,Y(py),Z(px)]},s>0));
 // ---------- çamurluklar ----------
 const ark=(D,I)=>{const n=D.length,kat=(i,j)=>{const d=D[i],c=I[i],m=(u)=>[ara(d[0],c[0],u),ara(d[1],c[1],u)];const[q,x]=j===0?[d,.955]:j===1?[m(.16),1.06]:j===2?[m(.72),1.17]:j===3?[c,1.165]:[c,.8];return[x,Y(q[1]),Z(q[0])]};
  ayna(s=>{const f=(i,j)=>{const p=kat(i,j);return[p[0]*s,p[1],p[2]]};for(let i=0;i<n-1;i++)for(let j=0;j<4;j++)dort('koyu',f(i,j),f(i+1,j),f(i+1,j+1),f(i,j+1),[KA,KY,KZ,0x101112][j]);for(const i of[0,n-1]){dort('koyu',f(i,0),f(i,1),f(i,2),f(i,3),KZ);uc('koyu',f(i,0),f(i,3),f(i,4),KZ)}});
  // çamurluk yüzünde bir nokta: i dilim, u boyunca, v dışa doğru
  return(i,u,v,o=.012)=>{const a=kat(i,1),b=kat(i+1,1),c=kat(i,2),d=kat(i+1,2),p=[0,1,2].map(k=>ara(ara(a[k],b[k],u),ara(c[k],d[k],u),v));p[0]+=o;return p}};
 const on=ark([[104,442],[112,428],[168,360],[357,350],[376,372],[446,498]],[[128,474],[142,448],[190,390],[338,388],[352,402],[410,524]]),ar=ark([[896,502],[985,316],[1160,312],[1180,338],[1209,430]],[[934,516],[1020,374],[1136,370],[1152,388],[1188,436]]);
 const sus=(ad,N,i,u0,u1,v0,v1,r,o)=>ayna(s=>dort(ad,...[[u0,v0],[u1,v0],[u1,v1],[u0,v1]].map(([u,v])=>{const p=N(i,u,v,o);return[p[0]*s,p[1]+.004,p[2]]}),r));
 sus('koyu',ar,0,.46,.74,.12,.86,KZ);sus('isik',ar,0,.49,.71,.2,.78,0xf5a01e,.018);sus('boya',ar,1,.2,.76,.16,.8,A?0xc9b083:0xaeb6bd);sus('isik',ar,2,.2,.8,.25,.75,0xf5a01e);cizgiArk(on,2);cizgiArk(ar,1);
 function cizgiArk(N,i){for(const u of[.1,.9])sus('koyu',N,i,u-.008,u+.008,0,1,0x17181a,.008)}
 // ---------- şasi, basamak ----------
 pah('koyu',1.3,.5,Z(150)-Z(1180),.06,[0,Y(455),(Z(150)+Z(1180))/2],null,0x17181a);
 ayna(s=>{pah('koyu',.34,.25,2.12,.04,[.87*s,Y(543),Z(670)],null,KY);for(const[a,b]of[[508,604],[612,716],[724,858]])pah('koyu',.09,.24,(b-a)/240,.022,[1.02*s,Y(a===612?530:524),Z((a+b)/2)],null,a===612?KZ:KA);
  for(const p of[533,551,569,628,682,741,759,777]){const o=p>600&&p<700;pah('isik',.012,.03,.03,0,[1.069*s,Y(o?519:532),Z(p)],null,0xff9a2a)}for(let i=0;i<6;i++)pah('koyu',.3,.05,.13,.012,[.88*s,Y(574),Z(450+i*82)],null,KZ);
  // dingil ve amortisör
  for(const p of[258,1065]){geo('koyu',new T.CylinderGeometry(.06,.06,.9,8),[.45*s,.55,Z(p)],[0,0,Math.PI/2],0x26282a);geo('koyu',new T.CylinderGeometry(.05,.05,.5,8),[.68*s,.86,Z(p)+.12],[.15,0,.2*s],A?0x7a5a2c:0xb4561a)}});
 // ---------- ön yüz ---------- F(u,v): önden görünüşte sağa u, yukarı v (metre); gövdenin kıvrımına oturur
 const FZ=(x,y)=>{x=Math.abs(x);const t=Math.max(0,Math.min(1,(x-.81)/.13));return ara(Z(70),Z(92),t)};
 const F=(x,y,o=.01)=>[x,y,FZ(x,y)+o],yuz=(ad,pt,r,o)=>ayna(s=>{const q=pt.map(([x,y])=>F(x*s,y,o));for(let i=1;i<q.length-1;i++)uc(ad,q[0],q[i],q[i+1],r)});
 const iz=[[-.6,1.1],[-.45,1.31],[.45,1.31],[.6,1.1],[.42,.94],[-.42,.94]];
 for(let i=1;i<5;i++)uc('koyu',...[iz[0],iz[i],iz[i+1]].map(p=>F(...p,.012)),0x101112);
 {const q=[[-.44,1.11],[-.33,1.27],[.33,1.27],[.44,1.11],[.33,.98],[-.33,.98]],U=p=>[.01+(p[0]+.5)*.48,.02+(p[1]-.96)*1.35];for(let i=1;i<5;i++){const t=[q[0],q[i],q[i+1]];uc('desen',...t.map(p=>F(...p,.02)),0xffffff,t.map(U))}}
 for(let i=0;i<6;i++){const a=iz[i],b=iz[(i+1)%6],L=Math.hypot(b[0]-a[0],b[1]-a[1]);pah('koyu',L+.03,.045,.06,.012,[(a[0]+b[0])/2,(a[1]+b[1])/2,FZ(0,(a[1]+b[1])/2)+.03],[0,0,Math.atan2(b[1]-a[1],b[0]-a[0])],KY)}
 ayna(s=>{pah('koyu',.045,.3,.07,.012,[.4*s,1.14,Z(70)+.045],[0,0,.0],KA);pah('isik',.1,.02,.02,0,[.5*s,.99,Z(70)+.05],[0,0,.55*s],0xf5a01e);pah('isik',.02,.08,.02,0,[.555*s,1.06,Z(70)+.05],[0,0,-.1*s],0xf5a01e)});
 // farlar
 yuz('koyu',[[.55,1.25],[.66,1.335],[.81,1.352],[.81,1.17],[.62,1.16]],0x0d0f11,.014);yuz('koyu',[[.81,1.352],[.945,1.372],[.955,1.19],[.81,1.17]],0x0d0f11,.014);yama('koyu',HX,[[92,352],[132,350],[112,384],[93,398]],0x0d0f11);yuz('cam',[[.575,1.25],[.67,1.322],[.81,1.338],[.81,1.185],[.635,1.175]],0x15191d,.02);yuz('cam',[[.81,1.338],[.935,1.357],[.945,1.205],[.81,1.185]],0x15191d,.02);
 const cub=(a,b,k)=>yuz('isik',[[a[0],a[1]-k],[b[0],b[1]-k],[b[0],b[1]+k],[a[0],a[1]+k]],0xf4f9ff,.03);cub([.6,1.25],[.7,1.25],.012);cub([.7,1.25],[.81,1.315],.012);cub([.81,1.315],[.93,1.335],.012);cub([.7,1.25],[.8,1.2],.012);for(let i=0;i<3;i++){cub([.75+i*.055,1.25],[.775+i*.055,1.25],.012);cub([.84+i*.032,1.215+i*.003],[.858+i*.032,1.215+i*.003],.011)}yama('isik',HX,[[95,357],[122,355],[120,360],[95,363]],0xf4f9ff,.012);
 pah('isik',.66,.018,.03,0,[0,Y(352)+.02,Z(78)],null,TR);pah('koyu',.78,.03,.05,.01,[0,Y(352)+.006,Z(78)-.004],null,KZ);
 // kaput kaburgaları
 cizgiUst([[.52,120],[.5,420]]);cizgiUst([[.3,130],[.36,420]]);
 function cizgiUst([a,b]){ayna(s=>{const N=8;for(let i=0;i<N;i++){const p=t=>{const x=ara(a[0],b[0],t),px=ara(a[1],b[1],t),[k,q]=bul(S,px),r=ara(KS[k][4][1],KS[k+1][4][1],q),m=ara(KS[k][5][1],KS[k+1][5][1],q);return[x,ara(m,r,x/.52)+.004,Z(px)]},u=p(i/N),v=p((i+1)/N);dort('koyu',[(u[0]-.005)*s,u[1],u[2]],[(u[0]+.005)*s,u[1],u[2]],[(v[0]+.005)*s,v[1],v[2]],[(v[0]-.005)*s,v[1],v[2]],CZ)}})}
 // ---------- tamponlar: yoldan geçirilen kesit [x, z, üst y, alt y] ----------
 const tampon=(L,yon,r1,r2)=>ayna(s=>{const n=([x,z,u,a],j)=>{const d=[[-.14,u],[-.03,u],[0,u-.07],[0,ara(a,u,.35)],[-.09,a],[-.3,a]][j];return[x*s,d[1],z+d[0]*yon]};for(let i=0;i<L.length-1;i++)for(let j=0;j<5;j++)dort('koyu',n(L[i],j),n(L[i+1],j),n(L[i+1],j+1),n(L[i],j+1),j===1||j===0?r1:r2);const e=L[L.length-1];for(let j=1;j<5;j++)uc('koyu',n(e,0),n(e,j),n(e,j+1),r2)});
 tampon([[0,2.53,.86,.5],[.56,2.51,.86,.5],[.66,2.49,1.0,.52],[.95,2.3,1.08,.56],[1.02,2.12,1.08,.7]],1,KA,KY);
 pah('koyu',1.16,.24,.2,.05,[0,.44,2.42],[.35,0,0],0x5b5f63,1,.6);for(const x of[-.36,-.12,.12,.36])pah('koyu',.1,.18,.05,.015,[x,.42,2.53],[.35,0,0],KZ);
 pah('koyu',.4,.09,.05,.02,[0,.69,2.535],null,0x0c0d0e);pah('koyu',.3,.035,.05,.012,[0,.69,2.55],null,KA);
 const kanca=(x,y,z)=>{pah('koyu',.06,.13,.1,.015,[x,y+.05,z],null,KA);geo('koyu',new T.TorusGeometry(.05,.017,6,10),[x,y-.06,z+Math.sign(z)*.045],[0,Math.PI/2*0,0],0x8b9096)};
 ayna(s=>{kanca(.52*s,.68,2.53);pah('koyu',.21,.25,.05,.03,[.79*s,.8,2.425],[0,.58*s,-.12*s],KZ);pah('isik',.15,.18,.03,.02,[.795*s,.8,2.448],[0,.58*s,-.12*s],0xf5a01e);pah('koyu',.07,.09,.03,.01,[.795*s,.78,2.466],[0,.58*s,-.12*s],0x2a2f35);pah('isik',.045,.03,.02,0,[.795*s,.8,2.483],[0,.58*s,-.12*s],0xeaf4ff);pah('koyu',.05,.12,.06,.012,[.27*s,.88,2.5],[-.3,0,0],KA)});
 // ---------- arka ----------
 const RZ=y=>{const a=Y(200),b=Y(281),c=Y(404);return y>b?ara(Z(1197),Z(1130),(y-b)/(a-b)):y>c?ara(Z(1228),Z(1197),(y-c)/(b-c)):Z(1228)},R=(x,y,o=.012)=>[x,y+o*.35,RZ(y)-o],ark2=(ad,pt,r,o)=>{const q=pt.map(([x,y])=>R(x,y,o));for(let i=1;i<q.length-1;i++)uc(ad,q[0],q[i],q[i+1],r)};
 const rcz=(pt,k=.006)=>{for(let i=0;i<pt.length-1;i++){const[a,b]=[pt[i],pt[i+1]],L=Math.hypot(b[0]-a[0],b[1]-a[1]),nx=-(b[1]-a[1])/L*k,ny=(b[0]-a[0])/L*k,n=Math.ceil(L/.1);for(let j=0;j<n;j++){const p=t=>[ara(a[0],b[0],t),ara(a[1],b[1],t)],u=p(j/n),v=p((j+1)/n);ark2('koyu',[[u[0]+nx,u[1]+ny],[v[0]+nx,v[1]+ny],[v[0]-nx,v[1]-ny],[u[0]-nx,u[1]-ny]],CZ,.01)}}};
 ark2('koyu',[[-.6,1.985],[.6,1.985],[.63,1.83],[-.63,1.83]],0x101214,.032);ark2('cam',[[-.56,1.975],[.56,1.975],[.59,1.845],[-.59,1.845]],CAM,.04);
 rcz([[-.6,1.72],[-.7,1.42],[-.68,1.3],[-.52,1.16],[.52,1.16],[.68,1.3],[.7,1.42],[.6,1.72],[-.6,1.72]]);
 {const q=[[-.49,1.645],[.49,1.645],[.43,1.5],[-.43,1.5]];ark2('koyu',[[-.53,1.66],[.53,1.66],[.45,1.485],[-.45,1.485]],A?0x6b5230:0x8d949a,.012);const c=q.map(([x,y])=>[.51+(x+.5)*.47,.02+(y-1.5)*.9]);dort('desen',...q.map(p=>R(...p,.02)),0xffffff,c);ark2('isik',[[-.1,1.69],[.1,1.69],[.1,1.678],[-.1,1.678]],TR,.016)}
 arma((a,b)=>R(ara(.17,-.17,a),ara(1.17,1.47,b),.018),false);
 ayna(s=>{pah('koyu',.1,.32,.06,.014,[.85*s,1.3,RZ(1.3)-.005],[.24,0,0],KZ);pah('isik',.05,.26,.04,0,[.85*s,1.3,RZ(1.3)-.026],[.24,0,0],KR)});
 tampon([[0,-2.47,.98,.58],[.6,-2.47,.98,.58],[.93,-2.36,1.02,.62],[1.03,-2.18,1.02,.74]],-1,KA,KY);
 pah('koyu',1.0,.17,.2,.04,[0,.52,-2.3],[-.3,0,0],KZ);ayna(s=>{pah('koyu',.27,.085,.04,.012,[.74*s,.87,-2.43],[0,.32*s,0],0x0d0e0f);for(const k of[-1,0,1])pah('isik',.06,.04,.03,0,[(.74+k*.075)*s,.87,-2.448+k*.025],[0,.32*s,0],0xff3d12);kanca(.5*s,.64,-2.48)});
 // rüzgârlık
 {const L=[[0,Y(163),Y(178)],[.56,Y(163),Y(178)],[.74,Y(172),Y(196)]];ayna(s=>{const n=([x,u,a],j)=>[[x*s,u-.03,Z(1036)],[x*s,u+.0,Z(1130)],[x*s,u-.0,Z(1160)],[x*s,a-.02,Z(1150)],[x*s,a-.04,Z(1040)]][j];for(let i=0;i<2;i++)for(let j=0;j<5;j++)dort('koyu',n(L[i],j),n(L[i+1],j),n(L[i+1],(j+1)%5),n(L[i],(j+1)%5),j<2?KA:KY);for(let j=1;j<4;j++)uc('koyu',n(L[2],0),n(L[2],j),n(L[2],j+1),KZ)});pah('isik',.34,.02,.02,0,[0,Y(178)-.0,Z(1158)],null,KR)}
 // ---------- tavan takımı ----------
 const ty=Y(172);pah('koyu',1.18,.06,1.85,.02,[0,ty+.07,Z(795)],null,KZ);ayna(s=>{for(const p of[600,760,960])pah('koyu',.12,.09,.12,.01,[.56*s,ty+.03,Z(p)],null,KZ);pah('koyu',.17,.1,1.72,.03,[.57*s,ty+.13,Z(790)],null,KY);for(const[p,b]of[[600,.3],[700,.26],[880,.42]])pah('koyu',.13,.05,b,.016,[.57*s,ty+.195,Z(p)],null,KA)});
 pah('koyu',1.2,.11,.2,.035,[0,ty+.12,Z(588)],null,KY);pah('koyu',.8,.05,.09,.014,[0,ty+.185,Z(588)],null,KA);pah('koyu',.92,.05,1.0,.018,[0,ty+.12,Z(715)],null,KA);for(const x of[-.28,0,.28])pah('koyu',.03,.03,.9,.008,[x,ty+.155,Z(715)],null,KZ);
 pah('koyu',1.12,.16,.98,.04,[0,ty+.13,Z(915)],null,KY,.9,.86);pah('koyu',.5,.05,.5,.018,[0,ty+.225,Z(880)],null,KA);{const y=ty+.252,z=Z(880),q=[[-.18,-.18],[.18,-.18],[.18,.18],[-.18,.18]];dort('desen',...q.map(([a,b])=>[a,y,z+b]),0xffffff,q.map(([a,b])=>[.02+(a+.18)*1.27,.02+(b+.18)*1.27]))}
 for(const x of[-.24,.24])pah('koyu',.05,.05,.3,.012,[x,ty+.21,Z(985)],null,KZ);
 for(const x of[-.05,.05]){geo('koyu',new T.CylinderGeometry(.024,.028,.12,8),[x,ty+.26,Z(965)],null,KZ);geo('koyu',new T.CylinderGeometry(.009,.014,.5,6),[x,ty+.54,Z(965)],null,0x111213)}
 // aynalar
 ayna(s=>{pah('koyu',.22,.05,.08,.012,[.97*s,Y(292),Z(530)],[0,0,.25*s],KZ);pah('koyu',.17,.25,.1,.03,[1.1*s,Y(268)+.04,Z(537)],[0,.12*s,0],KY);dort('cam',...[[-.065,-.1],[.065,-.1],[.065,.1],[-.065,.1]].map(([a,b])=>[1.1*s+a,Y(268)+.04+b,Z(537)-.056]),0x5d6a75)});
 const kok=new T.Group(),govde=K.bitir(new T.Group(),mt);kok.add(govde);
 // ---------- tekerler ----------
 const tk=kurucu(T),r0=.55,w=.4;tk.yon([0,0,0]);{const p=[[.33,w/2-.05],[.35,w/2],[.44,w/2+.005],[.495,w/2-.03],[.515,w/2-.09],[.515,-w/2+.09],[.495,-w/2+.03],[.44,-w/2-.005],[.35,-w/2],[.33,-w/2+.05]],N=28;for(let i=0;i<N;i++){const a=i/N*6.2832,b=(i+1)/N*6.2832;for(let j=0;j<p.length-1;j++){const n=(q,t)=>[q[1],Math.sin(t)*q[0],Math.cos(t)*q[0]];tk.dort('koyu',n(p[j],a),n(p[j],b),n(p[j+1],b),n(p[j+1],a),j===1||j===7?0x2c2d2f:0x232426)}}
  // dişler: ortada iki sıra çapraz, omuzda iki sıra
  const n=20;for(let i=0;i<n;i++)for(const s of[-1,1]){const a=(i+(s>0?.5:0))/n*6.2832,y=(r,t)=>[Math.cos(t)*r,Math.sin(t)*r];let q=y(.527,a);tk.pah('koyu',.135,.046,.105,0,[s*.068,q[0],q[1]],[a,0,0],i%2?0x303234:0x34363a,.9,.86);q=y(.512,a+.09);tk.pah('koyu',.1,.066,.1,0,[s*.162,q[0],q[1]],[a+.09,0,0],0x2f3133,.86,.84);q=y(.47,a+.09);tk.pah('koyu',.022,.085,.075,0,[s*.202,q[0],q[1]],[a+.09,0,0],0x292b2d)}
  // jant (dış yüz +x)
  const d=(R,h,x,c,N=24,R2=R)=>tk.geo('koyu',new T.CylinderGeometry(R,R2,h,N),[x,0,0],[0,0,-Math.PI/2],c);
  const h2=(a,b,xa,xb,c)=>{for(let i=0;i<24;i++){const t=i/24*6.2832,u=(i+1)/24*6.2832,n=(r,x,t)=>[x,Math.sin(t)*r,Math.cos(t)*r];tk.dort('koyu',n(a,xa,t),n(a,xa,u),n(b,xb,u),n(b,xb,t),c)}};
  tk.yon([-9,0,0]);h2(.345,.29,.165,.17,0x3a3d40);h2(.29,.27,.17,.07,0x15161a);h2(.27,.0,.07,.08,0x0f1011);for(let i=0;i<16;i++){const a=i/16*6.2832;tk.pah('koyu',.05,.13,.034,.008,[.1,Math.cos(a)*.185,Math.sin(a)*.185],[a,0,0],0x34373a);if(i%2)tk.pah('koyu',.014,.022,.022,0,[.175,Math.cos(a)*.318,Math.sin(a)*.318],[a,0,0],0x9aa0a5)}
  d(.115,.09,.1,0x2b2e31,16,.12);d(.07,.05,.15,0x45494d,12,.075);d(.27,.02,-.12,0x0f1011,16)}
 const tg=tk.bitir(new T.Group(),mt),tekerler=[];for(const[x,z]of[[1,ARAC.on],[-1,ARAC.on],[1,ARAC.arka],[-1,ARAC.arka]]){const yon=new T.Group(),don=new T.Group();yon.position.set(x*ARAC.iz,r0,z);const m=tg.clone();if(x<0)m.rotation.y=Math.PI;don.add(m);yon.add(don);kok.add(yon);tekerler.push({yon,don})}
 return{kok,govde,tekerler}}

// ---------- iç mekân: yalnızca sürücü gözünden bakarken kurulur ve görünür. Sürücü solda (+x), önü +z ----------
export const GOZ=[.4,1.85,-.03];
// iç mekân gece de seçilsin diye hafifçe kendinden aydınlıktır
let icM=null;const icMat=T=>icM??=(m=>{const k=m.koyu.clone();k.emissive.setHex(0x14171b);return{...m,koyu:k}})(hazirla(T));
export const aynaKoy=k=>ortak?.ayna.color.setScalar(k);
export const icYap=(T,ulke)=>aracYap(T,ulke,true);
function icMekan(T,K,mt,ulke,{G1,G2,CZ,ayna}){
 const{uc,dort,pah,geo}=K,A=!ulke,K1=0x73787e,K2=0x5b6066,K3=0x42464b,K4=0x25282c,TR=0xff8a1e,DK=A?0x8a6c44:0x7c848c,kok=new T.Group();
 // boydan boya kesit: [z,y] noktaları x1..x2 arasında uzatılır
 const uzat=(ad,p,x1,x2,r,kap=true)=>{K.yon(0);for(let i=0;i<p.length-1;i++)dort(ad,[x1,p[i][1],p[i][0]],[x2,p[i][1],p[i][0]],[x2,p[i+1][1],p[i+1][0]],[x1,p[i+1][1],p[i+1][0]],Array.isArray(r)?r[i]:r);if(kap)for(const x of[x1,x2])for(let i=1;i<p.length-1;i++)uc(ad,[x,p[0][1],p[0][0]],[x,p[i][1],p[i][0]],[x,p[i+1][1],p[i+1][0]],K2);K.yon(null)};
 const cubuk=(ad,a,b,w,d,r)=>{const v=new T.Vector3(b[0]-a[0],b[1]-a[1],b[2]-a[2]),L=v.length(),e=new T.Euler().setFromQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),v.normalize()));pah(ad,w,L,d,Math.min(w,d)*.25,[(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2],[e.x,e.y,e.z],r)};
 // ön konsol
 const pr=[[.93,1.585],[.66,1.545],[.585,1.52],[.56,1.485],[.565,1.42],[.6,1.4],[.6,1.33],[.56,1.31],[.6,1.12],[.72,1.0]];
 uzat('koyu',pr,-.93,.93,[K3,K2,K1,K1,K4,K4,K4,K1,K2]);
 pah('isik',.86,.006,.006,0,[-.47,1.41,.572],null,TR);pah('koyu',.8,.055,.03,.012,[-.47,1.45,.555],null,DK); // yolcu tarafı süs şeridi
 for(let i=0;i<4;i++)pah('koyu',.03,.03,.012,.004,[-.18-i*.2,1.45,.538],null,0x8f969c);
 pah('koyu',.44,.035,.04,.012,[-.52,1.345,.55],null,K1);for(const x of[-.72,-.32])pah('koyu',.03,.05,.06,.01,[x,1.345,.575],null,K2); // tutunma kolu
 // hava ızgaraları
 for(const x of[.82,.2,-.2,-.84]){const w=x===.82||x===-.84?.13:.1;pah('koyu',w+.03,.085,.03,.014,[x,1.365,.592],null,K2);for(let i=0;i<4;i++)pah('koyu',w,.006,.02,0,[x,1.34+i*.017,.578],[.4,0,0],0x15171a);pah('isik',.004,.05,.006,0,[x-w*.42,1.365,.575],null,TR)}
 // gösterge başlığı ve ekran çerçeveleri
 uzat('koyu',[[.8,1.575],[.6,1.65],[.52,1.65],[.535,1.632],[.6,1.625]],.205,.595,[K2,K1,K4,K4]);ayna(s=>pah('koyu',.018,.15,.16,.006,[.4+.196*s,1.572,.61],[0,0,0],K2));pah('koyu',.37,.15,.02,.006,[.4,1.562,.622],[.2,0,0],0x0c0d0f);
 pah('koyu',.335,.225,.035,.016,[.022,1.475,.53],[.2,-.16,0],K4);pah('koyu',.42,.05,.05,.012,[0,1.325,.545],null,K2);for(let i=0;i<6;i++)pah(i===2?'isik':'koyu',.042,.022,.012,.004,[-.145+i*.058,1.327,.517],null,i===2?TR:0x8a9197);ayna(s=>geo('koyu',new T.CylinderGeometry(.021,.024,.03,14),[.185*s,1.327,.51],[Math.PI/2,0,0],0x9aa1a7));
 // orta konsol, vites
 uzat('koyu',[[.62,1.24],[.42,1.17],[.05,1.12],[-.75,1.12],[-.75,.8]],-.15,.15,[K2,K1,K1,K2]);pah('koyu',.2,.015,.34,.006,[0,1.155,.22],[-.13,0,0],K4);cubuk('koyu',[0,1.14,.2],[0,1.3,.14],.022,.022,0x9aa1a7);pah('koyu',.055,.07,.055,.02,[0,1.31,.137],null,K4);pah('isik',.03,.005,.03,0,[0,1.348,.137],null,TR);for(const x of[-.06,.06])geo('koyu',new T.CylinderGeometry(.04,.04,.03,16),[x,1.127,-.1],null,0x15171a);
 pah('koyu',.26,.09,.42,.03,[0,1.15,-.45],null,K1);
 // kapı içleri, cam altı, direkler, tavan
 ayna(s=>{K.yon([0,1.4,0]);const f=(x,y,z)=>[x*s,y,z],q=[[.965,1.6],[.88,1.585],[.86,1.5],[.9,1.42],[.9,1.2],[.84,1.15],[.86,.8]],R=[K1,K1,K2,DK,K1,K3];for(let i=0;i<q.length-1;i++)dort('koyu',f(q[i][0],q[i][1],.93),f(q[i][0],q[i][1],-1.3),f(q[i+1][0],q[i+1][1],-1.3),f(q[i+1][0],q[i+1][1],.93),R[i]);K.yon(null);
  pah('koyu',.1,.06,.62,.02,[.83*s,1.36,-.05],null,K1);pah('koyu',.03,.05,.2,.01,[.875*s,1.47,.22],null,K4);pah('koyu',.02,.022,.15,.006,[.858*s,1.475,.22],null,0xa7aeb4);pah('isik',.006,.008,1.1,0,[.893*s,1.415,-.05],null,TR);for(let i=0;i<3;i++)pah('koyu',.022,.012,.034,.004,[.82*s,1.395,.12-i*.05],null,0x8a9197);geo('koyu',new T.CylinderGeometry(.075,.075,.012,20),[.893*s,1.08,.35],[0,0,Math.PI/2],K4);
  cubuk('koyu',[.945*s,1.58,.925],[.775*s,2.055,.565],.07,.085,K1);cubuk('koyu',[.955*s,1.58,.56],[.78*s,2.04,.52],.035,.05,K2);cubuk('koyu',[.95*s,1.58,-.68],[.765*s,2.07,-.62],.06,.16,K1);cubuk('koyu',[.95*s,1.58,-1.2],[.75*s,2.06,-1.0],.06,.13,K1);cubuk('koyu',[.768*s,2.055,.6],[.755*s,2.1,-1.25],.09,.07,K1);
  cubuk('koyu',[.715*s,2.0,.18],[.715*s,2.0,-.08],.022,.026,K3);for(const z of[.18,-.08])pah('koyu',.03,.05,.03,.006,[.725*s,2.025,z],null,K3);
  // güneşlik
  pah('koyu',.46,.018,.15,.008,[.38*s,2.02,.47],[.12,0,0],0x6b6f73);
  // ön koltuk (sürücününki geriye çekik)
  if(s<0){pah('koyu',.5,.15,.52,.05,[.42*s,1.02,-.28],[-.08,0,0],K1);pah('koyu',.5,.66,.15,.05,[.42*s,1.36,-.6],[-.18,0,0],K1);ayna(t=>pah('koyu',.09,.5,.12,.03,[(.42*s)+.21*t,1.36,-.55],[-.18,0,0],K2));pah('koyu',.27,.17,.1,.035,[.42*s,1.79,-.69],[-.12,0,0],K1);pah('koyu',.012,.5,.008,0,[.42*s+.09,1.38,-.505],[-.18,0,0],TR);pah('koyu',.012,.5,.008,0,[.42*s-.09,1.38,-.505],[-.18,0,0],TR)}
  // dış ayna
  pah('koyu',.2,.05,.08,.012,[.98*s,1.62,.5],null,K3);pah('koyu',.19,.22,.08,.03,[1.12*s,1.735,.5],[0,0,0],K3);K.yon([1.12*s,1.735,1]);const ay=(a,b,c)=>dort('ayna',...[[-.075,a],[.075,a],[.075,b],[-.075,b]].map(([q,b])=>[1.12*s+q,1.735+b,.452]),c);ay(.005,.09,0xa9c3dc);ay(-.02,.005,A?0x8a7350:0x5d6f78);ay(-.09,-.02,A?0x8b8478:0xb9c8d6);K.yon(null);
  // arka koltuk sırası
  pah('koyu',.62,.5,.14,.05,[.36*s,1.33,-1.35],[-.15,0,0],K2)});
 uzat('koyu',[[.6,2.055],[.2,2.085],[-1.25,2.1],[-1.9,1.75]],-.8,.8,[0x6f7377,0x6f7377,K2],false);cubuk('koyu',[-.78,2.05,.585],[.78,2.05,.585],.05,.05,K1);cubuk('koyu',[-.96,1.592,.925],[.96,1.592,.925],.03,.03,K4);
 pah('koyu',.36,.035,.16,.012,[0,2.045,.36],null,K2);ayna(s=>pah('isik',.05,.006,.05,0,[.07*s,2.026,.33],null,0xfff0cc));
 cubuk('koyu',[0,2.05,.52],[0,2.0,.5],.018,.018,K4);pah('koyu',.23,.062,.03,.014,[0,1.985,.49],[-.1,0,0],K4);K.yon([0,2,2]);dort('ayna',[-.102,1.962,.469],[.102,1.962,.469],[.102,1.983,.471],[-.102,1.983,.471],A?0x8a7a60:0x9fb0bf);dort('ayna',[-.102,1.983,.471],[.102,1.983,.471],[.102,2.008,.474],[-.102,2.008,.474],0xa9c3dc);K.yon(null);
 // silecekler
 for(const x of[-.62,.12])cubuk('koyu',[x,1.615,.95],[x+.52,1.65,.945],.012,.012,0x0d0e0f);
 kok.add(K.bitir(new T.Group(),mt));
 // ---------- ekranlar ----------
 const ekran=(w,h,W,H,yer,don)=>{const k=document.createElement('canvas');k.width=W;k.height=H;const t=new T.CanvasTexture(k);t.anisotropy=4;const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:t}));m.position.set(...yer);m.rotation.set(don[0],Math.PI+don[1],0);kok.add(m);return{k,g:k.getContext('2d'),t}};
 const E1=ekran(.345,.128,690,256,[.4,1.564,.608],[.2,0]),E2=ekran(.304,.19,640,400,[.0215,1.479,.5095],[.2,-.16]),YZ='"Roboto Condensed",system-ui';
 const cizG=(hiz,can,yol)=>{const g=E1.g;g.fillStyle='#0b0f14';g.fillRect(0,0,690,256);g.textAlign='center';const yay=(x,t,renk,say,ad)=>{g.lineCap='butt';g.lineWidth=15;g.strokeStyle='#26303a';g.beginPath();g.arc(x,142,92,2.5,6.92);g.stroke();g.strokeStyle=renk;g.beginPath();g.arc(x,142,92,2.5,2.5+4.42*t);g.stroke();g.fillStyle='#fff';g.font='700 72px '+YZ;g.fillText(say,x,160);g.fillStyle='#93a1ae';g.font='500 24px '+YZ;g.fillText(ad,x,196)};yay(140,Math.min(1,hiz/90),'#ff8a1e',hiz|0,'km/s');yay(550,can/100,can>50?'#58d26a':can>25?'#ffb02e':'#ff4a3a',can|0,'araç');g.fillStyle='#fff';g.font='700 64px '+YZ;g.fillText(hiz<-1?'R':'D',345,120);g.fillStyle='#93a1ae';g.font='500 26px '+YZ;g.fillText(yol||'',345,176);E1.t.needsUpdate=true};
 // harita ekranı: resim, içindeki yer ve yön; hedef varsa yol ve mesafe
 const cizH=(res,x,y,yon,olcek,yol,yazi)=>{const g=E2.g;g.fillStyle='#131a21';g.fillRect(0,0,640,400);g.save();g.beginPath();g.rect(0,0,640,400);g.clip();g.translate(320,265);g.rotate(yon);g.scale(olcek,olcek);g.translate(-x,-y);if(res)g.drawImage(res,0,0);if(yol&&yol.length){g.lineCap=g.lineJoin='round';for(const[c,w]of[['#fff',11],['#1e8bff',7]]){g.strokeStyle=c;g.lineWidth=w/olcek;g.beginPath();yol.forEach((p,i)=>g[i?'lineTo':'moveTo'](p[0],p[1]));g.stroke()}}g.restore();g.fillStyle='#fff';g.strokeStyle='#0b0f14';g.lineWidth=5;g.beginPath();g.moveTo(320,236);g.lineTo(342,288);g.lineTo(320,276);g.lineTo(298,288);g.closePath();g.stroke();g.fill();if(yazi){g.fillStyle='rgba(11,15,20,.85)';g.fillRect(0,0,640,72);g.fillStyle='#fff';g.font='700 42px '+YZ;g.textAlign='left';g.fillText(yazi,24,51)}E2.t.needsUpdate=true};
 // ---------- direksiyon: kok > eğim > dönen kısım ----------
 const dk=kurucu(T),egim=new T.Group(),don=new T.Group();egim.position.set(.4,1.42,.42);egim.rotation.x=.44;egim.add(don);kok.add(egim);
 const r=.178;dk.geo('koyu',new T.TorusGeometry(r,.0165,10,48),[0,0,0],null,0x2a2d31);
 for(const a of[.35,Math.PI-.35])dk.geo('koyu',new T.TorusGeometry(r,.0185,10,8,.42),[0,0,0],[0,0,a-.21],DK);
 dk.pah('koyu',.12,.105,.035,.02,[0,-.005,.012],null,K2);for(const s of[-1,1]){dk.pah('koyu',.12,.032,.016,.006,[.11*s,.006,.01],[0,0,.05*s],K1);dk.pah('koyu',.045,.022,.014,.005,[.085*s,.006,-.002],[0,0,.05*s],K4);for(const u of[-.011,.011])dk.pah('isik',.007,.007,.006,0,[.085*s+u,.006,-.011],null,u*s>0?TR:0xe6edf3)}dk.pah('koyu',.03,.13,.014,.006,[0,-.11,.012],null,K1);
 {const h=A?[0,.5]:[.5,.5];dk.yon([0,0,1]);const q=[[.038,-.043],[-.038,-.043],[-.038,.033],[.038,.033]].map(([x,y])=>[x,y,-.0075]);dk.pah('koyu',.09,.09,.006,.002,[0,-.005,-.0045],null,A?0xc9a670:0xe8ecef);dk.yon([0,0,1]);dk.dort('desen',...q.map(p=>[p[0],p[1],-.0088]),0xffffff,[[h[0],h[1]],[h[0]+.5,h[1]],[h[0]+.5,h[1]+.5],[h[0],h[1]+.5]])}
 don.add(dk.bitir(new T.Group(),mt));kok.add((()=>{const c=kurucu(T);c.geo('koyu',new T.CylinderGeometry(.035,.045,.3,14),[.4,1.337,.596],[Math.PI/2+.44,0,0],K4);for(const s of[-1,1])c.pah('koyu',.13,.012,.018,.005,[.4+.1*s,1.43,.47],[0,0,.15*s],K4);return c.bitir(new T.Group(),mt)})());
 // ---------- eller ve kollar ----------
 const elM=new T.MeshPhongMaterial({color:A?0x4a4237:0x2b2f35,shininess:14,specular:0x222222}),pedM=new T.MeshPhongMaterial({color:A?0x2f2a24:0x16181b,shininess:26,specular:0x333333}),kc=document.createElement('canvas');kc.width=kc.height=256;{const g=kc.getContext('2d'),P=A?['#b79b6c','#8d7148','#d0b98c','#6c5535']:['#5b626b','#3b4149','#7b838d','#24282e'];g.fillStyle=P[0];g.fillRect(0,0,256,256);let t=7;const R=()=>(t=t*16807%2147483647)/2147483647;for(let i=0;i<90;i++){g.fillStyle=P[1+i%3];const x=R()*256,y=R()*256,b=7+R()*15;for(const ox of[0,-256,256])for(const oy of[0,-256,256]){g.beginPath();for(let k=0;k<9;k++){const a=k/9*6.283,q=b*(.6+((i*7+k*5)%8)/10);g[k?'lineTo':'moveTo'](x+ox+Math.cos(a)*q*1.5,y+oy+Math.sin(a)*q)}g.fill()}}for(let i=0;i<256;i+=3){g.fillStyle='rgba(0,0,0,.06)';g.fillRect(i,0,1,256);g.fillRect(0,i,256,1)}}
 const kt=new T.CanvasTexture(kc);kt.wrapS=kt.wrapT=T.RepeatWrapping;kt.repeat.set(1,1.6);const kolM=new T.MeshPhongMaterial({map:kt,shininess:4,specular:0x111111}),Yk=new T.Vector3(0,1,0);
 const boru=(g,a,b,r1,r2,m,uc2=true)=>{const p=new T.Vector3(...a),q=new T.Vector3(...b),v=q.clone().sub(p),L=v.length(),o=new T.Mesh(new T.CylinderGeometry(r2,r1,L,12),m);o.position.copy(p).add(q).multiplyScalar(.5);o.quaternion.setFromUnitVectors(Yk,v.normalize());g.add(o);if(uc2)for(const[c,k]of[[p,r1],[q,r2]]){const t=new T.Mesh(new T.SphereGeometry(k,12,8),m);t.position.copy(c);g.add(t)}return o};
 // el: rim boyunca y, dışarı x, sürücüye -z
 const elYap=s=>{const g=new T.Group();const top=(x,y,z,a,b,c,m)=>{const o=new T.Mesh(new T.SphereGeometry(1,16,12),m);o.position.set(x*s,y,z);o.scale.set(a,b,c);g.add(o)};
  top(.034,-.004,-.012,.03,.05,.026,elM);top(.05,-.012,-.004,.026,.044,.024,elM);top(.047,.004,-.024,.02,.036,.012,pedM);
  for(let i=0;i<4;i++){const y=.034-i*.0215,q=[[.05,y,.004],[.036,y+.002,.03],[.004,y+.003,.034],[-.02,y+.002,.02],[-.024,y,.002]].map(p=>[p[0]*s,p[1],p[2]]),k=.0118-(i===3?.0015:0);for(let j=0;j<4;j++)boru(g,q[j],q[j+1],k,k*.95,j<1?pedM:elM)}
  boru(g,[.03*s,.012,-.026],[.008*s,.04,-.03],.014,.0125,elM);boru(g,[.008*s,.04,-.03],[-.004*s,.066,-.024],.0125,.011,elM);
  boru(g,[.05*s,-.03,-.012],[.064*s,-.066,-.03],.027,.028,elM);boru(g,[.062*s,-.06,-.027],[.069*s,-.078,-.036],.031,.031,pedM,false);return g};
 const kollar=[];for(const s of[1,-1]){const a=s>0?.16:Math.PI-.16,el=elYap(s);el.position.set(Math.cos(a)*r,Math.sin(a)*r,0);el.rotation.z=s>0?a:a-Math.PI;don.add(el);const bil=new T.Object3D();bil.position.set(.068*s,-.076,-.035);el.add(bil);const kol=new T.Group();kok.add(kol);boru(kol,[0,0,0],[0,.36,0],.037,.055,kolM,false);const m=new T.Mesh(new T.TorusGeometry(.036,.007,8,18),kolM);m.rotation.x=Math.PI/2;kol.add(m);kollar.push({kol,bil,dirsek:new T.Vector3(.4+.31*s,1.17,-.13)})}
 kok.traverse(o=>{if(o.isMesh)o.receiveShadow=true});
 const v=new T.Vector3(),ters=new T.Matrix4();
 // aci: direksiyonun dönüşü (sağa +); kollar bileğe uzanır
 const cevir=aci=>{don.rotation.z=aci;kok.updateWorldMatrix(true,true);ters.copy(kok.matrixWorld).invert();for(const{kol,bil,dirsek}of kollar){bil.getWorldPosition(v).applyMatrix4(ters);kol.position.copy(v);kol.quaternion.setFromUnitVectors(Yk,dirsek.clone().sub(v).normalize())}};
 return{kok,cevir,cizG,cizH}}
