// AÇIK DÜNYA — Siberia (karlı, yüksek) · merkezî dağ · Alderon (sonbahar, alçak)
// Arazi, yollar, iklim boyası ve ağaç yerleri önceden hesaplanıp dunya.bin ve zemin.webp dosyalarına yazılmıştır.
import*as BL from'./balikli.js';
import{nevaliAgac}from'./nevali.js';
import{eskiAgac}from'./eskisehir.js';
import{kopruY,PARK as KPR}from'./karakopru.js';
export async function kur(c){
const{T,scene,renderer,cam,ANISO,WL,makeTree,makeShrub,makeFern,makeMesh,lump,SNOW_NOISE,LEAF_SNOW,WOOD_SNOW,SOLID_SNOW,addWind,detailTex,specks,tkey,ilerle}=c;
const bekle=()=>new Promise(r=>setTimeout(r,0)),resim=s=>new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=no;i.src=s});
ilerle(5);
const[buf,zemin]=await Promise.all([fetch('dunya.bin').then(r=>{if(!r.ok)throw Error('dunya '+r.status);return r.arrayBuffer()}),resim('zemin.webp')]),zemin2=await resim('urfa-zemin.webp');
const hn=new DataView(buf).getUint32(0,true),D=JSON.parse(new TextDecoder().decode(new Uint8Array(buf,4,hn))),{nx:NX,nz:NZ,gs:GS,x0:X0,z0:Z0,ob}=D,NX0=D.nx0,KZ=D.kz||0,ZE=Z0+KZ*GS,NZE=NZ-KZ,XE=X0+(NX0-1)*GS;let at=4+hn;
const q16=new Uint16Array(buf,at,NX*NZ),grid=new Float32Array(NX*NZ);for(let i=0;i<grid.length;i++)grid[i]=q16[i]/200-20;at+=NX*NZ*2;
const liste=(n,ol)=>{const x=new Uint16Array(buf.slice(at,at+n*2)),z=new Uint16Array(buf.slice(at+n*2,at+n*4)),b=new Uint8Array(buf,at+n*4,n*4);at+=n*8;
 const o={n,x:new Float32Array(n),y:new Float32Array(n),z:new Float32Array(n),t:b.slice(0,n),s:new Float32Array(n),a:new Float32Array(n),c:new Float32Array(n)};
 for(let i=0;i<n;i++){o.x[i]=x[i]/50+X0;o.z[i]=z[i]/26+Z0;o.s[i]=b[n+i]/ol;o.a[i]=b[2*n+i]/255*6.283;o.c[i]=b[3*n+i]/256;o.y[i]=H(o.x[i],o.z[i])}return o};
// görünen zemin ile basılan zemin aynı üçgenlerden okunur
let koprude=0;function H(x,z){
 if(x>1044&&x<1290&&z>131&&z<250&&BL.parkta(x,z))return BL.PY;
 if(koprude&&x>KPR.x-12&&x<KPR.x+12&&z>KPR.z-3&&z<KPR.z+3){const y=kopruY(x,z,koprude);if(y!=null)return y}
 const fx=Math.max(0,Math.min(NX-1.001,(x-X0)/GS)),fz=Math.max(0,Math.min(NZ-1.001,(z-Z0)/GS)),i=fx|0,j=fz|0,a=fx-i,b=fz-j,k=j*NX+i;
 return a+b<=1?grid[k]+(grid[k+1]-grid[k])*a+(grid[k+NX]-grid[k])*b:grid[k+NX+1]+(grid[k+NX]-grid[k+NX+1])*(1-a)+(grid[k+1]-grid[k+NX+1])*(1-b)}
const yumru=(r,sd,ay)=>{const g=lump(r,sd,ay),p=g.attributes.position,n=g.attributes.normal,v=new T.Vector3(),q=new T.Vector3();for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i).normalize();q.fromBufferAttribute(n,i).lerp(v,.72).normalize();n.setXYZ(i,q.x,q.y,q.z)}return g};
const V0=await fetch('urfa.json').then(r=>r.json());
const agac=liste(D.ag,100),AG0=agac.n;{const p=[...BL.parkAgac(H),...nevaliAgac(H),...eskiAgac(H,V0)],f=(k,A)=>{const o=new A(AG0+p.length);o.set(agac[k]);p.forEach((q,i)=>o[AG0+i]=q[k]);agac[k]=o};for(const k of['x','y','z','s','a','c'])f(k,Float32Array);f('t',Uint8Array);agac.n+=p.length}
const kaya=liste(D.ky,60),yolU=new Uint8Array(buf,at,NX*NZ);
const yolD=(x,z)=>{const i=Math.max(0,Math.min(NX-1,Math.round((x-X0)/GS))),j=Math.max(0,Math.min(NZ-1,Math.round((z-Z0)/GS)));return yolU[j*NX+i]/8};
const cl=t=>Math.max(0,Math.min(1,t)),sm=(a,b,x)=>{const t=cl((x-a)/(b-a));return t*t*(3-2*t)},lerp=(a,b,t)=>a+(b-a)*t;
// iklim: kar sınırı Siberia'da yerde, Alderon'a doğru dağın tepesine çıkar. GLSL'deki karşılığı IKLIM
// doğudaki Urfa yöresi kuraktır: kar oraya varmadan biter
const kurak=x=>sm(430,640,x);
const kar=(x,y,z)=>x>720?0:(1-sm(400,720,x))*sm(-16,16,y-(-40+290*sm(-330,330,z))+(Math.sin(x*.083+1.3)*Math.sin(z*.071)+.6*Math.sin(x*.19+z*.13)+.4*Math.sin(z*.31-x*.23))*9);
const IKLIM=`float iklim(vec3 p){float t=clamp((p.z+330.)/660.,0.,1.);t=t*t*(3.-2.*t);
 return (1.-smoothstep(400.,720.,p.x))*smoothstep(-16.,16.,p.y+40.-290.*t+(sin(p.x*.083+1.3)*sin(p.z*.071)+.6*sin(p.x*.19+p.z*.13)+.4*sin(p.z*.31-p.x*.23))*9.);}
`;
const egim=(x,z)=>Math.hypot(H(x+1.5,z)-H(x-1.5,z),H(x,z+1.5)-H(x,z-1.5))/3;
const G=new T.Group();G.visible=false;scene.add(G);
ilerle(20);await bekle();
// ---------- arazi: 144 birimlik parçalar, uzaklığa göre üç ayrıntı düzeyi, aralar etekle kapanır ----------
const near=detailTex(512,'#808080',(g,S)=>{specks(9000,['#5e5e5e','#a2a2a2','#6e6e6e','#949494'],3,3)(g,S);specks(2600,['#4f4f4f','#b4b4b4'],2,9)(g,S)});
const rock=detailTex(512,'#8d877c',(g,S)=>{for(let i=0;i<900;i++){const x=Math.random()*S,y=Math.random()*S,r=6+Math.random()*38,q=g.createRadialGradient(x,y,0,x,y,r),col=['60,56,50,','176,170,156,','110,98,80,','96,90,82,'][i%4];q.addColorStop(0,'rgba('+col+'.5)');q.addColorStop(1,'rgba('+col+'0)');g.fillStyle=q;g.fillRect(x-r,y-r,r*2,r*2)}
 g.strokeStyle='rgba(40,36,30,.55)';for(let i=0;i<300;i++){let x=Math.random()*S,y=Math.random()*S;g.lineWidth=.6+Math.random()*1.8;g.beginPath();g.moveTo(x,y);for(let n=0;n<5;n++){x+=(Math.random()-.5)*34;y+=Math.random()*9-2;g.lineTo(x,y)}g.stroke()}specks(5000,['#6f6a61','#a8a294','#58534b'],2,2)(g,S)});
const YAP=['#d08a2a','#c4591f','#a5341c','#e0b03c','#8a5a26','#b87430'];
const yaprakC=(g,x,y,r,a,col)=>{g.save();g.translate(x,y);g.rotate(a);g.fillStyle=col;g.beginPath();g.moveTo(0,-r);g.bezierCurveTo(r*.75,-r*.6,r*.6,r*.5,0,r);g.bezierCurveTo(-r*.6,r*.5,-r*.75,-r*.6,0,-r);g.fill();g.strokeStyle='rgba(60,30,10,.5)';g.lineWidth=r*.09;g.beginPath();g.moveTo(0,-r*.8);g.lineTo(0,r*1.25);g.stroke();g.restore()};
const dokuk=detailTex(1024,'#6d5232',(g,S)=>{for(let i=0;i<2600;i++){const x=Math.random()*S,y=Math.random()*S,r=9+Math.random()*10,a=Math.random()*7,k=YAP[Math.random()*6|0];g.globalAlpha=.55+.45*i/2600;for(const ox of[-S,0,S])for(const oy of[-S,0,S])if(x+ox>-30&&x+ox<S+30&&y+oy>-30&&y+oy<S+30)yaprakC(g,x+ox,y+oy,r,a,k)}g.globalAlpha=1});
const zt=new T.Texture(zemin);zt.anisotropy=ANISO;zt.needsUpdate=true;zt.flipY=false;
const zt2=new T.Texture(zemin2);zt2.anisotropy=ANISO;zt2.needsUpdate=true;zt2.flipY=false;
const toprakMat=t=>{const m=new T.MeshPhongMaterial({map:t,shininess:0,specular:0});
m.onBeforeCompile=s=>{Object.assign(s.uniforms,{nearMap:{value:near},rockMap:{value:rock},leafMap:{value:dokuk}});
 s.vertexShader='varying vec3 vW;varying vec3 vN;\n'+s.vertexShader.replace('#include <fog_vertex>','#include <fog_vertex>\n vW=(modelMatrix*vec4(transformed,1.)).xyz;vN=normal;');
 s.fragmentShader='uniform sampler2D nearMap;uniform sampler2D rockMap;uniform sampler2D leafMap;varying vec3 vW;varying vec3 vN;\n'+IKLIM+s.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
  float uz=distance(cameraPosition,vW),yk=1.-smoothstep(60.,190.,uz);vec3 ana=diffuseColor.rgb;
  float ks=iklim(vW)*step(-.4,vW.y),n1=texture2D(nearMap,vW.xz*.22).r,n2=texture2D(nearMap,vW.xz*.051).r,n3=texture2D(nearMap,vW.xz*.9).r;
  float turuncu=smoothstep(.1,.3,ana.r-ana.g)*smoothstep(.06,.2,ana.g-ana.b*.8)*(1.-ks);
  vec3 yp=texture2D(leafMap,vW.xz*.19).rgb;
  diffuseColor.rgb*=mix(1.,n1*1.05+n2*.95,mix(.75,.22,ks));
  diffuseColor.rgb*=1.+(n3-.5)*.5*yk*(1.-ks*.7);
  diffuseColor.rgb=mix(diffuseColor.rgb,yp*(.55+ana.r*.75),turuncu*(.25+.6*yk)*smoothstep(.36,.52,n2*.55+n1*.45+turuncu*.1));
  float dik=smoothstep(.2,.4,1.-normalize(vN).y);vec3 aN=abs(vN);
  vec3 yan=(aN.x>aN.z?texture2D(rockMap,vec2(vW.z,vW.y)*.06):texture2D(rockMap,vec2(vW.x,vW.y)*.06)).rgb,yan2=(aN.x>aN.z?texture2D(rockMap,vec2(vW.z,vW.y)*.017):texture2D(rockMap,vec2(vW.x,vW.y)*.017)).rgb;
  vec3 ky=yan*yan2*2.05*(.88+.12*sin(vW.y*.9+vW.x*.08+n2*4.));
  float raf=ks*smoothstep(.42,.58,n2*.5+yan2.r*.6-dik*.12);
  float ince=(aN.x>aN.z?texture2D(rockMap,vec2(vW.z,vW.y)*.21):texture2D(rockMap,vec2(vW.x,vW.y)*.21)).r;ky*=1.+(ince-.55)*1.1*yk;
  // kar: rüzgârın bıraktığı dalgalar ve gölgede mavilik; ışıkta patlamasın
  float dlg=texture2D(nearMap,vec2(vW.x*.035+vW.z*.012,vW.z*.11)).r;diffuseColor.rgb*=mix(vec3(1.),vec3(.7,.725,.765)*(.8+.42*dlg)*(1.+(n3-.5)*.16*yk),ks);
  diffuseColor.rgb=mix(diffuseColor.rgb,mix(ky,vec3(.6,.635,.69),raf*.9),dik*.93);`)};return m};
const toprak=toprakMat(zt),toprak2=toprakMat(zt2);
const LODS=[1,3,8],NQ=48,parca=[];
const nrm=(i,j)=>{const h=(p,q)=>grid[Math.max(0,Math.min(NZ-1,q))*NX+Math.max(0,Math.min(NX-1,p))],a=h(i-1,j)-h(i+1,j),b=h(i,j-1)-h(i,j+1),l=Math.hypot(a,2*GS,b);return[a/l,2*GS/l,b/l]};
const idxs=LODS.map(st=>{const m=NQ/st,w=m+1,id=[];for(let j=0;j<m;j++)for(let i=0;i<m;i++){const p=j*w+i,q=p+w;id.push(p,q,p+1,q,q+1,p+1)}
 // etek: kenar köşeleri aşağı uzatılır
 const ken=[...Array(w).keys(),...Array.from({length:m},(_,k)=>(k+1)*w+m),...Array.from({length:m},(_,k)=>m*w+m-1-k),...Array.from({length:m},(_,k)=>(m-1-k)*w)],b=w*w;
 for(let k=0;k+1<ken.length;k++)id.push(ken[k],ken[k+1],b+k,ken[k+1],b+k+1,b+k);return{id:new T.BufferAttribute(new Uint16Array(id),1),ken}});
for(let cj=0;cj<(NZ-1)/NQ;cj++)for(let ci=0;ci<(NX-1)/NQ;ci++){
 let top=-99;for(let j=0;j<=NQ;j+=2)for(let i=0;i<=NQ;i+=2)top=Math.max(top,grid[(cj*NQ+j)*NX+ci*NQ+i]);if(top<-7.2)continue;
 // ayrıntılı düzeyler ilk kez yaklaşılınca kurulur
 const dogu=ci*NQ>=NX0-1,yap=l=>{const st=LODS[l],m=NQ/st,w=m+1,ken=idxs[l].ken,n=w*w+ken.length,P=new Float32Array(n*3),N=new Int8Array(n*4),U=new Uint16Array(n*2);
  const yaz=(o,i,j,d)=>{const gi=ci*NQ+i,gj=cj*NQ+j,v=nrm(gi,gj);P[o*3]=X0+gi*GS;P[o*3+1]=grid[gj*NX+gi]-d;P[o*3+2]=Z0+gj*GS;N[o*4]=v[0]*127;N[o*4+1]=v[1]*127;N[o*4+2]=v[2]*127;U[o*2]=(dogu?(gi-NX0+1)/(NX-NX0):gi/(NX0-1))*65535;U[o*2+1]=(dogu?gj/(NZ-1):Math.max(0,gj-KZ)/(NZE-1))*65535};
  for(let j=0;j<w;j++)for(let i=0;i<w;i++)yaz(j*w+i,i*st,j*st,0);ken.forEach((p,k)=>yaz(w*w+k,p%w*st,(p/w|0)*st,st*2.2));
  const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(P,3));g.setAttribute('normal',new T.InterleavedBufferAttribute(new T.InterleavedBuffer(N,4),3,0,true));g.setAttribute('uv',new T.BufferAttribute(U,2,true));g.setIndex(idxs[l].id);g.computeBoundingSphere();
  const M=new T.Mesh(g,dogu?toprak2:toprak);M.receiveShadow=l===0;M.castShadow=l===0&&top>14;M.visible=false;M.matrixAutoUpdate=false;G.add(M);return M},lod=[null,null,yap(2)];
 parca.push({x:X0+(ci+.5)*NQ*GS,z:Z0+(cj+.5)*NQ*GS,lod,yap});
 if(ci===4)await bekle()}
ilerle(45);await bekle();
// ---------- deniz ve göl ----------
const wc=document.createElement('canvas');wc.width=wc.height=256;{const w=wc.getContext('2d'),im=w.createImageData(256,256),F=(x,y)=>{const a=x/256*Math.PI*2,b=y/256*Math.PI*2;return Math.sin(a*3+b*2)+Math.sin(a*5-b*4+1)*.6+Math.sin(b*9+a*2)*.3+Math.sin(a*13+b*11)*.18};
 for(let y=0;y<256;y++)for(let x=0;x<256;x++){const a=F(x-1,y)-F(x+1,y),b=F(x,y-1)-F(x,y+1),l=Math.hypot(a,b,.5),o=(y*256+x)*4;im.data[o]=128+a/l*127;im.data[o+1]=128+b/l*127;im.data[o+2]=128+.5/l*127;im.data[o+3]=255}w.putImageData(im,0,0)}
const dalga=new T.CanvasTexture(wc);dalga.wrapS=dalga.wrapT=T.RepeatWrapping;dalga.repeat.set(420,420);dalga.anisotropy=ANISO;
const su=new T.Mesh(new T.PlaneGeometry(6000,6000),new T.MeshPhongMaterial({color:0x27687c,transparent:true,opacity:.8,shininess:36,specular:0x3c4a50,normalMap:dalga,normalScale:new T.Vector2(.22,.22),depthWrite:false}));su.rotation.x=-Math.PI/2;su.position.y=WL;su.receiveShadow=true;G.add(su);
const dip=new T.Mesh(new T.PlaneGeometry(6000,6000),new T.MeshPhongMaterial({color:0x235562}));dip.rotation.x=-Math.PI/2;dip.position.y=-7.6;G.add(dip);
// ---------- gökyüzü ----------
const bc=document.createElement('canvas');bc.width=1024;bc.height=256;{const g=bc.getContext('2d');for(let i=0;i<620;i++){const x=Math.random()*1024,y=30+Math.random()*190,r=(12+Math.random()*46)*(.5+y/300);for(const o of[-1024,0,1024]){const q=g.createRadialGradient(x+o,y,0,x+o,y,r);q.addColorStop(0,'rgba(255,255,255,'+(.05+Math.random()*.1)+')');q.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=q;g.fillRect(x+o-r,y-r*.6,r*2,r*1.2)}}}
const bulut=new T.CanvasTexture(bc);bulut.wrapS=T.RepeatWrapping;
const gokU={ust:{value:new T.Color(0x4f86c0)},ufuk:{value:new T.Color(0xcfdbe6)},bulut:{value:bulut},ka:{value:0},gk:{value:1},gunes:{value:new T.Vector3(20,35,10).normalize()},ay:{value:new T.Vector3(0,-1,0)},gece:{value:0},safak:{value:0},kut:{value:0},t:{value:0}};
const gok=new T.Mesh(new T.SphereGeometry(2600,32,20),new T.ShaderMaterial({uniforms:gokU,side:T.BackSide,depthWrite:false,depthTest:false,fog:false,
 vertexShader:'varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`uniform vec3 ust;uniform vec3 ufuk;uniform sampler2D bulut;uniform float ka;uniform float gk;uniform vec3 gunes;uniform vec3 ay;uniform float gece;uniform float safak;uniform float kut;uniform float t;varying vec3 v;
 float hs(vec3 p){return fract(sin(dot(p,vec3(12.9898,78.233,37.719)))*43758.5453);}
 void main(){vec3 d=normalize(v);float h=max(d.y,0.);vec3 c=mix(ufuk,ust,1.-exp(-h*4.2));float a=atan(d.z,d.x)/6.2831853;
 float b=texture2D(bulut,vec2(a*2.+ka,clamp(h*1.5,0.02,.98))).a*smoothstep(.03,.16,h)*(1.-smoothstep(.55,.8,h));
 float gy=pow(max(dot(normalize(d.xz+1e-4),normalize(gunes.xz)),0.),2.);c=mix(c,vec3(1.,.55,.27),safak*exp(-h*6.5)*(.12+.6*gy));
 if(gece>.01){vec3 p=d*95.,i=floor(p),f=fract(p)-.5;float r=hs(i),y=smoothstep(.02,.2,h)*gece*gk;c+=vec3(.86,.92,1.)*step(.968,r)*smoothstep(.26,.02,length(f+(vec3(hs(i+3.),hs(i+7.),hs(i+11.))-.5)*.4))*(.45+.55*sin(t*2.+r*900.)*.4+(r-.968)*22.)*y;
  float m=dot(d,ay);vec3 q=(d-ay)*26.;float k=.86+.14*sin(q.x*5.+1.)*sin(q.y*4.+q.z*3.);c+=vec3(.62,.72,1.)*(pow(max(m,0.),260.)*.34+pow(max(m,0.),18.)*.1)*gece;c=mix(c,vec3(.97,.97,.9)*k,smoothstep(.99925,.99945,m)*gece);
  if(kut>.01){float e=0.;for(int n=0;n<3;n++){float z=float(n);float yk=.2+z*.07+.06*sin(a*19.+t*.05+z*2.)+.03*sin(a*43.-t*.09+z);float s1=h-yk;e+=smoothstep(-.012,.02,s1)*exp(-max(s1,0.)*(9.-z*1.5))*(.45+.55*sin(a*170.+sin(a*31.+t*.12)*4.+z*2.))*(.5+.5*sin(a*7.+t*.04+z*1.7));}c+=mix(vec3(.12,.85,.5),vec3(.5,.25,.85),smoothstep(.3,.75,h))*max(e,0.)*.34*kut;}}
 c=mix(c,mix(mix(vec3(1.,.985,.96),vec3(1.,.66,.5),safak*.8),ufuk*1.35,gece),b*.95*gk*(1.-gece*.55));
 float s=max(dot(d,gunes),0.);c+=vec3(1.,.86,.62)*(pow(s,420.)*1.6+pow(s,14.)*.16)*gk*(1.-gece)*smoothstep(-.06,.03,gunes.y);gl_FragColor=vec4(c,1.);}`}));gok.renderOrder=-10;gok.frustumCulled=false;G.add(gok);
// ---------- bitkiler ----------
const griDoku=async ad=>{const i=await resim(window.TREE_TEX[ad]),k=document.createElement('canvas');k.width=i.width;k.height=i.height;const g=k.getContext('2d');g.drawImage(i,0,0);const d=g.getImageData(0,0,k.width,k.height),p=d.data;
  for(let j=0;j<p.length;j+=4){const l=Math.min(255,(p[j]*.3+p[j+1]*.59+p[j+2]*.11)*2.15+26);p[j]=p[j+1]=p[j+2]=l}g.putImageData(d,0,0);const t=new T.CanvasTexture(k);t.anisotropy=ANISO;return t};
const duz=async(ad,tekrar)=>{const t=new T.Texture(await resim(window.TREE_TEX[ad]));t.needsUpdate=true;t.anisotropy=ANISO;if(tekrar)t.wrapS=t.wrapT=T.RepeatWrapping;return t};
const TX={cam:await duz('cam',1),kabuk:await duz('kabuk',1),hus:await duz('hus',1),igne:await duz('igne'),mese:await griDoku('mese'),disbudak:await griDoku('disbudak'),yesil:await duz('disbudak')};
const karla=(s,mask,ruzgar)=>{s.vertexShader='varying vec3 vSnow;\n'+s.vertexShader.replace('#include <fog_vertex>',`#include <fog_vertex>
 vec4 sp=vec4(transformed,1.);
 #ifdef USE_INSTANCING
  sp=instanceMatrix*sp;
 #endif
 vSnow=(modelMatrix*sp).xyz;`);
 s.fragmentShader=SNOW_NOISE.replace('uniform float snow;','')+IKLIM+s.fragmentShader.replace('#include <alphatest_fragment>',`#include <alphatest_fragment>
 float ks=iklim(vSnow);if(ks>.02){${mask} diffuseColor.rgb=mix(diffuseColor.rgb,KARRENK,cap*.94*ks);}`);s.fragmentShader=s.fragmentShader.replace('KARRENK',ruzgar!=null?'vec3(.76,.79,.84)':'vec3(.6,.635,.69)');if(ruzgar!=null)addWind(s,ruzgar)};
const yaprakMat=(tx,test)=>{const m=new T.MeshPhongMaterial({map:tx,alphaTest:test,side:T.DoubleSide,vertexColors:true,shininess:0,specular:0});m.onBeforeCompile=s=>{karla(s,LEAF_SNOW,true);s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_begin>',T.ShaderChunk.normal_fragment_begin.replace('normal = normal * faceDirection;',''))};return m};
const govdeMat=tx=>{const m=new T.MeshPhongMaterial({map:tx,vertexColors:true,shininess:0,specular:0});m.onBeforeCompile=s=>karla(s,WOOD_SNOW,false);return m};
const katiMat=o=>{const m=new T.MeshPhongMaterial({shininess:0,specular:0,...o});m.onBeforeCompile=s=>karla(s,SOLID_SNOW);return m};
const derin=tx=>{const d=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,map:tx,alphaTest:.42,side:T.DoubleSide});d.onBeforeCompile=s=>addWind(s,true);return d};
const cok=(geo,m,n,golge)=>{const g=new T.BufferGeometry();g.index=geo.index;g.attributes=geo.attributes;const M=new T.InstancedMesh(g,m,n);M.instanceColor=new T.InstancedBufferAttribute(new Float32Array(n*3).fill(1),3);M.count=0;M.frustumCulled=false;M.castShadow=golge;M.receiveShadow=false;G.add(M);return M};
const TUR=[{kind:'ladin',seed:11,h:11.5,low:2.2,w:3.5,bark:'cam',leaf:'igne'},{kind:'ladin',seed:23,h:13,low:2.8,w:2.8,bark:'cam',leaf:'igne'},{kind:'saricam',seed:37,h:12.5,low:5.6,w:3.6,bark:'cam',leaf:'igne'},{kind:'ladin',seed:51,h:8.2,low:1.8,w:2.9,bark:'cam',leaf:'igne'},
 {kind:'genis',seed:5,h:9.4,low:3.2,w:4,bark:'kabuk',leaf:'mese'},{kind:'genis',seed:8,h:10.8,low:3.4,w:3.2,bark:'kabuk',leaf:'disbudak'},{kind:'hus',seed:14,h:10.4,low:3.6,w:2.3,bark:'hus',leaf:'disbudak'}];
const ARK=[0xc4d6b8,0xaec4ae,0xcfe0bc,0xdcecc0].map(h=>new T.Color(h)),SON=[0xe8b030,0xdd8424,0xc9521c,0xa82f1a,0xd89a2a,0xb8702a,0xa8983a].map(h=>new T.Color(h)),GOV=[0xd8c4b4,0xc9b9ac,0xe6c0a0,0xd0c0b0,0xc4b4a6,0xb8aca0,0xf2f0ea].map(h=>new T.Color(h));
const renk=new Float32Array(agac.n*3);{const k=new T.Color();for(let i=0;i<agac.n;i++){const t=agac.t[i],c=agac.c[i];if(t<4)k.copy(ARK[t]).multiplyScalar(.74);else k.copy(SON[t===6?[0,0,4,1,0,4,6][c*7|0]:c*7|0]);if(i>=AG0)t<4?k.setHex(0x9fb088):k.setHex([0x86a548,0x7b9c44,0x94ad52,0x6f9040][c*4|0]);k.offsetHSL((c*13%1-.5)*.03,0,(c*31%1-.5)*.1);k.toArray(renk,i*3)}}
const R0=78,R1=205;const depo={};const dm=(k,f)=>depo[k]??=f();
const orman=TUR.map((o,t)=>{const y=makeTree(o,false),u=makeTree(o,true),lt=TX[o.leaf],lm=dm('l'+o.leaf,()=>yaprakMat(lt,.42)),lu=dm('u'+o.leaf,()=>yaprakMat(lt,.22)),gm=dm('g'+o.bark,()=>govdeMat(TX[o.bark]));
 const r={gy:cok(y.wood,gm,170,true),ly:cok(y.leaf,lm,170,true),gu:cok(u.wood,gm,620,false),lu:cok(u.leaf,lu,620,false),model:y,uz:u};r.ly.customDepthMaterial=dm('d'+o.leaf,()=>derin(lt));return r});
ilerle(65);await bekle();
// uzak ağaçlar: her tür bir kez resme çekilir, bütün orman tek çizimde iki çapraz karta basılır
const TW=192,TH=256,atlas=new T.WebGLRenderTarget(TW*7,TH,{minFilter:T.LinearMipmapLinearFilter,generateMipmaps:true});
{const s=new T.Scene();s.add(new T.HemisphereLight(0xe8f0ff,0x8a7a60,.85));const l=new T.DirectionalLight(0xfff1d6,.55);l.position.set(3,6,5);s.add(l);
 const eskiH=renderer.getRenderTarget(),ec=new T.Color(),ea=renderer.getClearAlpha();renderer.getClearColor(ec);renderer.setClearColor(0x6a5a40,0);renderer.setRenderTarget(atlas);renderer.clear();const esh=renderer.shadowMap.enabled;renderer.shadowMap.enabled=false;const eac=renderer.autoClear;renderer.autoClear=false;
 TUR.forEach((o,t)=>{const g=new T.Group(),lm=new T.MeshLambertMaterial({map:TX[o.leaf],alphaTest:.3,side:T.DoubleSide,vertexColors:true,color:t<4?0xffffff:0xffffff}),gm=new T.MeshLambertMaterial({map:TX[o.bark],vertexColors:true});g.add(new T.Mesh(orman[t].model.wood,gm),new T.Mesh(orman[t].model.leaf,lm));s.add(g);
  const c=new T.OrthographicCamera(-4.9,4.9,13.8,-.2,.1,60);c.position.set(0,0,30);atlas.viewport.set(t*TW,0,TW,TH);atlas.scissor.set(t*TW,0,TW,TH);atlas.scissorTest=true;renderer.setRenderTarget(atlas);renderer.render(s,c);s.remove(g)});
 renderer.setRenderTarget(eskiH);renderer.setClearColor(ec,ea);renderer.shadowMap.enabled=esh;renderer.autoClear=eac}
const uzak=(()=>{const g=new T.InstancedBufferGeometry(),p=[],u=[],n=[],id=[];for(let k=0;k<2;k++){const a=k*Math.PI/2,x=Math.cos(a)*4.9,z=Math.sin(a)*4.9,b=k*4;p.push(-x,-.2,-z,x,-.2,z,-x,13.8,-z,x,13.8,z);u.push(0,0,1,0,0,1,1,1);n.push(0,1,0,0,1,0,0,1,0,0,1,0);id.push(b,b+1,b+2,b+1,b+3,b+2)}
 g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(u,2));g.setAttribute('normal',new T.Float32BufferAttribute(n,3));g.setIndex(id);
 const a=new Float32Array(agac.n*4),b=new Float32Array(agac.n*2),r=new Float32Array(agac.n*3);for(let i=0;i<agac.n;i++){a.set([agac.x[i],agac.y[i],agac.z[i],agac.s[i]],i*4);b.set([agac.t[i],agac.a[i]],i*2);for(let k=0;k<3;k++)r[i*3+k]=agac.t[i]<4?renk[i*3+k]*1.3:renk[i*3+k]}
 g.setAttribute('yer',new T.InstancedBufferAttribute(a,4));g.setAttribute('tb',new T.InstancedBufferAttribute(b,2));g.setAttribute('rk',new T.InstancedBufferAttribute(r,3));g.instanceCount=agac.n;
 const m=new T.ShaderMaterial({side:T.DoubleSide,fog:true,uniforms:T.UniformsUtils.merge([T.UniformsLib.fog,{at:{value:null},R:{value:R1},isik:{value:1},gr:{value:null}}]),
  vertexShader:`attribute vec4 yer;attribute vec2 tb;attribute vec3 rk;varying vec2 vU;varying vec3 vC;varying float vK;varying float vY;uniform float R;
  #include <fog_pars_vertex>
  ${IKLIM}
  void main(){float uz=distance(cameraPosition.xz,yer.xz),k=step(R,uz);vec3 p=position*yer.w*k*1.04;float c=cos(tb.y),s=sin(tb.y);p.xz=mat2(c,s,-s,c)*p.xz;vU=vec2((uv.x*.96+.02+tb.x)/7.,uv.y);vC=rk;vY=uv.y;vK=iklim(yer.xyz);
  vec4 mvPosition=viewMatrix*vec4(p+yer.xyz,1.);gl_Position=projectionMatrix*mvPosition;
  #include <fog_vertex>
  }`,fragmentShader:`uniform sampler2D at;uniform float isik;uniform vec3 gr;varying vec2 vU;varying vec3 vC;varying float vK;varying float vY;
  #include <common>
  #include <fog_pars_fragment>
  void main(){vec4 t=texture2D(at,vU);if(t.a<.3)discard;vec3 q=t.rgb/max(t.a,.35);float l=dot(q,vec3(.33));vec3 c=q*vC*(.72+.38*vY)*isik;c=mix(c,vec3(.86,.9,.96)*(.72+l*.5),vK*smoothstep(.22,.5,l+vY*.12)*.72);gl_FragColor=vec4(c*gr,1.);
  #include <fog_fragment>
  }`});m.uniforms.at.value=atlas.texture;m.uniforms.gr.value=new T.Color(1,1,1);const M=new T.Mesh(g,m);M.frustumCulled=false;G.add(M);return M})();
// kayalar
const O=new T.Object3D(),C=new T.Color(),tasMat=katiMat({map:rock,color:0xd2cdc4}),kayaM=[0,1,2].map(k=>cok(yumru(1,k*3.7+1.3,2),tasMat,120,true)),kayaMx=new Float32Array(kaya.n*16);
for(let i=0;i<kaya.n;i++){const s=kaya.s[i];O.position.set(kaya.x[i],kaya.y[i]+s*.1,kaya.z[i]);O.rotation.set(kaya.c[i]*.5,kaya.a[i],kaya.c[i]*.4);O.scale.set(s*1.25,s*(.75+kaya.c[i]*.5),s);O.updateMatrix();kayaMx.set(O.matrix.elements,i*16)}
// çarpışma: ağaç gövdeleri ve kayalar
const tgrid=new Map(),ekle=t=>{const k=tkey(t.x,t.z);(tgrid.get(k)||tgrid.set(k,[]).get(k)).push(t)};
for(let i=0;i<agac.n;i++)ekle({x:agac.x[i],z:agac.z[i],r:.38*agac.s[i],y:agac.y[i],top:agac.y[i]+6});
for(let i=0;i<kaya.n;i++){const s=kaya.s[i];if(s>1)ekle({x:kaya.x[i],z:kaya.z[i],r:s*1.02,y:kaya.y[i],top:kaya.y[i]+s*.85})}
// ---------- işaretler: zirve taşı, yol levhaları ----------
const ahsap=katiMat({color:0x7a5a3a,map:TX.kabuk}),levha=(x,z,a,yazilar)=>{const g=new T.Group();g.position.set(x,H(x,z),z);g.rotation.y=a;const d=new T.Mesh(new T.CylinderGeometry(.11,.14,3.4,7),ahsap);d.position.y=1.6;d.castShadow=true;g.add(d);
 yazilar.forEach(([t,yon],i)=>{const k=document.createElement('canvas');k.width=512;k.height=112;const q=k.getContext('2d');q.fillStyle='#6b4a2c';q.fillRect(0,0,512,112);q.strokeStyle='#3d2714';q.lineWidth=10;q.strokeRect(5,5,502,102);for(let n=0;n<9;n++){q.fillStyle='rgba(30,16,6,.18)';q.fillRect(0,12+n*11,512,2)}q.fillStyle='#f3e3c0';q.font='700 58px "Roboto Condensed",system-ui';q.textAlign='center';q.textBaseline='middle';q.fillText(t,256,60);
  const p=new T.CanvasTexture(k);p.anisotropy=ANISO;const m=new T.Mesh(new T.BoxGeometry(2.3,.5,.09),[ahsap,ahsap,ahsap,ahsap,new T.MeshPhongMaterial({map:p,shininess:0}),new T.MeshPhongMaterial({map:p,shininess:0})]);m.position.set(yon*.5,2.95-i*.62,.1);m.castShadow=true;g.add(m)});G.add(g);ekle({x,z,r:.2,y:H(x,z),top:H(x,z)+3})};
const yolda=(ad,uc,geri)=>{const p=D.yol.find(y=>y.ad===ad).p,i=uc?p.length-1-geri:geri,[x,z]=p[i],q=p[Math.max(0,Math.min(p.length-1,i+(uc?-1:1)))],a=Math.atan2(q[0]-x,q[1]-z);return{x:x+Math.cos(a)*5.2,z:z-Math.sin(a)*5.2,a}};
{let l=yolda('ana yol alderon',1,6);levha(l.x,l.z,l.a,[['← ZİRVE',-1],['SIBERIA →',1],['ALDERON',0]]);l=yolda('ana yol siberia',1,6);levha(l.x,l.z,l.a,[['← ZİRVE',-1],['ALDERON →',1],['SIBERIA',0]]);
 const[tx,tz]=ob.zirve;levha(tx+5,tz-5,.6,[['ZİRVE',0],['ALDERON →',1],['← SIBERIA',-1]]);
 for(const k of['zirve','KD','KB','KG','KO']){const[x,z]=[ob[k][0]+3.5,ob[k][1]+4];let y=H(x,z);for(let i=0;i<6;i++){const s=(k==='zirve'?1.15:.8)*(1-i*.14),m=new T.Mesh(yumru(s,i*2.3+x,1),tasMat);m.scale.y=.55;m.position.set(x+Math.sin(i*2)*.12,y+s*.3,z+Math.cos(i*3)*.12);y+=s*.85;m.rotation.y=i;m.castShadow=true;G.add(m)}ekle({x,z,r:1,y:H(x,z),top:H(x,z)+2.6})}}
// ---------- şehirler ----------
ilerle(72);await bekle();
const seh=(await import('./sehir.js')).sehirKur({T,G,H,D,ANISO,katiMat,ekle,TX,softTex:c.softTex,rock});
ilerle(82);await bekle();
ilerle(80);await bekle();
const urfa=await(await import('./urfa.js')).urfaKur({T,G,H,ANISO,walls:seh.walls,ekle,dalga,rock,lambalar:seh.lambalar,softTex:c.softTex});
// ---------- yer örtüsü: yalnız oyuncunun çevresinde, yere bağlı sabit rastlantıyla ----------
const bl=[],bn=[];for(let i=0;i<17;i++){const a=i*2.4,o=.08+(i%5)*.07,x=Math.cos(a)*o,z=Math.sin(a)*o,dx=Math.cos(a+1.6)*.017,dz=Math.sin(a+1.6)*.017;bl.push(x-dx,0,z-dz,x+dx,0,z+dz,x*1.9,.26+(i%5)*.085,z*1.9);bn.push(0,1,0,0,1,0,0,1,0)}
const ot=new T.BufferGeometry();ot.setAttribute('position',new T.Float32BufferAttribute(bl,3));ot.setAttribute('normal',new T.Float32BufferAttribute(bn,3));
const yk=new T.PlaneGeometry(.34,.4);yk.rotateX(-Math.PI/2);yk.translate(0,.035,0);const yt=document.createElement('canvas');yt.width=yt.height=64;yaprakC(yt.getContext('2d'),32,28,25,0,'#ffffff');const ytx=new T.CanvasTexture(yt);
const tas=yumru(.4,2,1),D2=T.DoubleSide;
const ortu=[
 {m:cok(ot,new T.MeshLambertMaterial({side:D2}),3600,false),R:42,h:1.25,p:(k,s)=>k>.4?(k>.8?.006:.05):.9,ren:(k,s,r)=>k>.5?C.setHex(0xa89a6a):C.setHex(s>.5?0xb59a48:0x8a9448).offsetHSL((r-.5)*.05,0,(r-.5)*.14),ol:r=>.75+r*.75},
 {m:cok(yk,new T.MeshLambertMaterial({map:ytx,alphaTest:.5,side:D2}),1500,false),R:26,h:1.15,p:(k,s,f)=>k>.3||s<.3?0:.75*s,ren:(k,s,r)=>C.set(YAP[r*6|0]).offsetHSL(0,.05,.06),ol:r=>.7+r*.8,egik:1},
 {m:cok(makeFern(),yaprakMat(TX.igne,.35),420,false),R:58,h:4.4,p:(k,s)=>k>.35?.04:.34,ren:(k,s,r)=>C.setHex(s>.5?(r>.5?0xd8a860:0xc4c070):0xa9cc80),ol:r=>1+r*.6},
 {m:cok(makeShrub(3,false),yaprakMat(TX.disbudak,.4),260,true),R:92,h:9,p:(k,s)=>k>.4?0:.4,ren:(k,s,r)=>s>.4?C.copy(SON[r*7|0]):C.setHex(0x8fae58),ol:r=>1+r*.7},
 {m:cok(makeShrub(9,true),yaprakMat(TX.igne,.4),200,true),R:92,h:11,p:(k,s)=>k>.4?.42:.12,ren:(k,s,r)=>C.setHex(0xb8ccae),ol:r=>1+r*.7},
 {m:cok(tas,tasMat,260,false),R:64,h:6,p:()=>.3,ren:(k,s,r)=>C.setHex(0xffffff).offsetHSL(0,0,-r*.2),ol:r=>.5+r*r*1.6}];
const KU=[.42,0,0,.05,.03,.3];
const rasgele=(i,j,k)=>{let h=(i*374761393+j*668265263+k*1274126177)|0;h=Math.imul(h^h>>>13,1274126177);return((h^h>>>16)>>>0)/4294967296};
function ortuKur(px,pz){ortu.forEach((o,q)=>{let n=0;const cap=o.m.instanceMatrix.count,i0=Math.floor((px-o.R)/o.h),i1=Math.ceil((px+o.R)/o.h),j0=Math.floor((pz-o.R)/o.h),j1=Math.ceil((pz+o.R)/o.h);
 for(let j=j0;j<=j1&&n<cap;j++)for(let i=i0;i<=i1&&n<cap;i++){const r=rasgele(i,j,q*7+1);if(r>.85)continue;const x=(i+rasgele(i,j,q*7+2))*o.h,z=(j+rasgele(i,j,q*7+3))*o.h;if((x-px)**2+(z-pz)**2>o.R*o.R)continue;
  const y=H(x,z);if(y<WL+.9)continue;const pk=x>975&&x<1295&&z>125&&z<345?urfa.site.ortu(x,z)||urfa.eski.ortu(x,z):x>1412&&x<1522&&z<-570&&z>-650?urfa.nevali.ortu(x,z):x>1140&&x<1870&&z<350?urfa.eski.ortu(x,z):0;if(pk===2||pk===1&&(q&&q!==3||q===3&&r>.18))continue;const k=kar(x,y,z),s=sm(-120,190,z),ku=x>430&&kurak(x)>rasgele(i,j,q*7+6);if(r>.85*(pk?.95:ku?KU[q]:o.p(k,s)))continue;const yd=yolD(x,z);if(q!==1&&yd<(q===0?2.6:3.4)||egim(x,z)>(q===5?1.3:.85))continue;
  const b=Math.hypot(x-ob.buz[0],z-ob.buz[1]);if(b<ob.buz[2]+4)continue;const w=rasgele(i,j,q*7+4),sc=o.ol(w);
  O.position.set(x,y,z);if(o.egik){O.rotation.set(Math.atan2(H(x,z+.6)-H(x,z-.6),1.2)*-1,0,Math.atan2(H(x+.6,z)-H(x-.6,z),1.2));O.rotateY(w*40)}else O.rotation.set(0,w*40,0);O.scale.setScalar(sc);O.updateMatrix();o.m.setMatrixAt(n,O.matrix);o.m.setColorAt(n++,pk?C.setHex(q?0x7f9f4c:0x86a044).offsetHSL((rasgele(i,j,q*7+5)-.5)*.04,0,(rasgele(i,j,q*7+5)-.5)*.12):ku&&!q?C.setHex(0xb5a468).offsetHSL((rasgele(i,j,q*7+5)-.5)*.03,0,(rasgele(i,j,q*7+5)-.5)*.14):ku&&q===3?C.setHex(0x9a9256):o.ren(k,s,rasgele(i,j,q*7+5)))}
 o.m.count=n;o.m.instanceMatrix.needsUpdate=true;o.m.instanceColor.needsUpdate=true})}
// yakın ağaçlar: kameraya uzaklığa göre ayrıntılı ya da sade modele dağıtılır
const M4=new Float32Array(16),yon=new T.Vector3();
function agacKur(){const x0=cam.position.x,z0=cam.position.z;cam.getWorldDirection(yon);const l=Math.hypot(yon.x,yon.z)||1,vx=yon.x/l,vz=yon.z/l,ny=[0,0,0,0,0,0,0],nu=[0,0,0,0,0,0,0];
 for(let i=0;i<agac.n;i++){const dx=agac.x[i]-x0,dz=agac.z[i]-z0,d=dx*dx+dz*dz;if(d>(R1+1)*(R1+1))continue;if(d>900&&dx*vx+dz*vz<-14)continue;const t=agac.t[i],r=orman[t],yakin=d<R0*R0&&ny[t]<170;if(!yakin&&nu[t]>=620)continue;const n=yakin?ny[t]++:nu[t]++,s=agac.s[i],a=agac.a[i],c=Math.cos(a)*s,q=Math.sin(a)*s;
  M4[0]=c;M4[1]=0;M4[2]=-q;M4[3]=0;M4[4]=0;M4[5]=s;M4[6]=0;M4[7]=0;M4[8]=q;M4[9]=0;M4[10]=c;M4[11]=0;M4[12]=agac.x[i];M4[13]=agac.y[i]-.1;M4[14]=agac.z[i];M4[15]=1;
  const L=yakin?r.ly:r.lu,W=yakin?r.gy:r.gu;L.instanceMatrix.array.set(M4,n*16);W.instanceMatrix.array.set(M4,n*16);L.instanceColor.array.set([renk[i*3],renk[i*3+1],renk[i*3+2]],n*3);const g=GOV[t];W.instanceColor.array.set([g.r,g.g,g.b],n*3)}
 const nk=[0,0,0];for(let i=0;i<kaya.n;i++){const dx=kaya.x[i]-x0,dz=kaya.z[i]-z0,d=dx*dx+dz*dz,u=90+kaya.s[i]*110,t=kaya.t[i];if(d>u*u||nk[t]>=120||d>900&&dx*vx+dz*vz<-14)continue;const n=nk[t]++;kayaM[t].instanceMatrix.array.set(kayaMx.subarray(i*16,i*16+16),n*16);const l=1-kaya.c[i]*.25;kayaM[t].instanceColor.array.set([l,l,l],n*3)}
 kayaM.forEach((m,t)=>{m.count=nk[t];m.instanceMatrix.needsUpdate=m.instanceColor.needsUpdate=true});
 orman.forEach((r,t)=>{for(const[m,n]of[[r.gy,ny[t]],[r.ly,ny[t]],[r.gu,nu[t]],[r.lu,nu[t]]]){m.count=n;m.visible=n>0;if(n){m.instanceMatrix.updateRange.count=n*16;m.instanceMatrix.needsUpdate=true;m.instanceColor.updateRange.count=n*3;m.instanceColor.needsUpdate=true}}})}
// dökülen yapraklar
const YN=150,yd=new Float32Array(YN*3),yv=[],yg=new T.BufferGeometry(),yc=new Float32Array(YN*3);for(let i=0;i<YN;i++){yd.set([Math.random()*44,Math.random()*16,Math.random()*44],i*3);yv.push([.9+Math.random()*.9,Math.random()*7]);C.set(YAP[i%6]).offsetHSL(0,0,.08).toArray(yc,i*3)}
yg.setAttribute('position',new T.BufferAttribute(yd.slice(),3));yg.setAttribute('color',new T.BufferAttribute(yc,3));const dusen=new T.Points(yg,new T.PointsMaterial({size:.22,map:ytx,alphaTest:.4,vertexColors:true}));dusen.frustumCulled=false;G.add(dusen);
// küçük harita: eski dünya ve doğudaki Urfa (300 birim örtüşür, araç ekranı da bunu kullanır)
const ek=(()=>{const x0=XE-300,w=(NX-1)*GS+X0-x0,h=(NZ-1)*GS,k=document.createElement('canvas');k.width=Math.round(w*.75);k.height=Math.round(h*.75);const g=k.getContext('2d');g.scale(.75,.75);const ow=(NX0-1)*GS;g.fillStyle='#295d6c';g.fillRect(0,0,w,h);g.drawImage(zemin,X0-x0,ZE-Z0,ow,(NZE-1)*GS);g.drawImage(zemin2,XE-x0,0,w-300,h);g.lineCap=g.lineJoin='round';for(const c_ of[['#e9e2d0',4],['#26282c',0]])for(const y of urfa.V.yol){const e_=y.t==='eski';if(e_&&c_[1])continue;g.strokeStyle=e_?'#a89878':c_[0];g.lineWidth=e_?5.2:y.w*1.12+c_[1];g.beginPath();y.p.forEach(([x,z],i)=>g[i?'lineTo':'moveTo'](x-x0,z-Z0));g.stroke()}g.save();g.translate(-x0,-Z0);urfa.site.harita(g);urfa.nevali.harita(g);urfa.eski.harita(g);g.restore();for(const[x,z,r,ri]of urfa.V.donel)for(const[c_,q]of[['#26282c',r],['#8c9152',ri]]){g.fillStyle=c_;g.beginPath();g.arc(x-x0,z-Z0,q,0,7);g.fill()}return{map:k,zemin:zemin2,x0,w,h,xe:XE,we:w-300}})();
const map=document.createElement('canvas');map.width=864;map.height=1404;{const g=map.getContext('2d');g.drawImage(zemin,0,0,864,1404);const k=864/((NX0-1)*GS),kz=1404/((NZE-1)*GS);for(const S of D.seh){g.lineCap=g.lineJoin='round';g.strokeStyle=S.s>0?'#c9b596':'#8f949c';for(const[,w,p]of S.sok){g.lineWidth=w*k;g.beginPath();p.forEach(([x,z],i)=>g[i?'lineTo':'moveTo']((x-X0)*k,(z-ZE)*kz));g.stroke()}g.fillStyle=g.strokeStyle;for(const[x,z,r]of S.mey){g.beginPath();g.arc((x-X0)*k,(z-ZE)*kz,r*k,0,7);g.fill()}
 for(const e of[...S.ev,S.yon]){g.save();g.translate((e[0]-X0)*k,(e[1]-ZE)*kz);g.rotate(-e[4]);g.fillStyle=e===S.yon?(S.s>0?'#7a2f1c':'#1f3158'):S.s>0?'#a8472e':'#4a3a30';g.strokeStyle='rgba(20,14,10,.8)';g.lineWidth=.8;g.fillRect(-e[2]/2*k,-e[3]/2*k,e[2]*k,e[3]*k);g.strokeRect(-e[2]/2*k,-e[3]/2*k,e[2]*k,e[3]*k);g.restore()}}}
ilerle(92);await bekle();
let kurulu=0,ox=1e9,oz=1e9,ax=1e9,az=1e9,ay=9,sure=0,ks=0,ss=0,ky=0,ilk=true;const F=new T.Color(),yeni=new T.Color();
koprude=urfa.V.mey.find(a=>a[0]==='kpark')[5];
const W={urfa,ek,savasta:false,kat:false,x1:X0+(NX-1)*GS,baris:(x,z)=>urfa.baris(x,z),asfalt:(x,z)=>urfa.asfalt(x,z),H,kar,yolD,D,ob,group:G,map,zemin,tgrid,X0,Z0,ZE,GHE:(NZE-1)*GS,GW:(NX0-1)*GS,GH:(NZ-1)*GS,walls:seh.walls,boxes:seh.boxes,seh,kamera:seh.kamera,tavan:(x,z)=>Math.min(seh.tavan(x,z),urfa.eski.tavan(x,z)),blockers:[],coins:[],kars:0,
 inside(o,pad=0){let d=false;if(o.z>918-pad){o.z=918-pad;d=true}{const s=(o.x>560?Z0+18:-918)+pad;if(o.z<s){o.z=s;d=true}}if(W.savasta&&o.x>urfa.S0-14){o.x=urfa.S0-14;d=true}if(o.x>1040&&o.x<1200&&urfa.site.it(o,pad))d=true;if(o.x>560){const cx=1500,cz=o.z<-640?-1000:0;if(o.x>W.x1-pad){o.x=W.x1-pad;d=true}for(let k=0;k<200&&H(o.x,o.z)<-6.6;k++){const a=cx-o.x,b=cz-o.z,l=Math.hypot(a,b)||1;o.x+=a/l;o.z+=b/l;d=true}return d}const m=220*Math.sin(Math.PI*Math.max(-800,Math.min(800,o.z))/800);for(let k=0;k<200&&H(o.x,o.z)<-6.6;k++){o.x+=Math.sign(m-o.x)*1;d=true}return d},
 spawn(t){const[x,z]=t?ob.S0:ob.A0,s=t?-1:1;return{x:x+(Math.random()-.5)*8,z:z+s*(10+Math.random()*8)}},
 bakis:t=>{const[x,z]=t?ob.S0:ob.A0;return t?0:Math.PI},
 yuzey(x,y,z){const g=H(x,z);if(g<WL-.05&&y<WL+.2)return'su';if(kar(x,g,z)>.5&&egim(x,z)<1.1)return'kar';if(egim(x,z)>.9)return'kaya';return yolD(x,z)<3?'patika':'cim'},
 bolge(x,z){const u_=x>-60&&urfa.bolge(x,z);if(u_)return u_;if(x>520)return'Doğu Bozkırı';const y=H(x,z),z0=Math.hypot(x-ob.zirve[0],z-ob.zirve[1]);if(z0<22)return'Zirve';for(const[k,a]of[['KD','Doğu Omzu'],['KB','Kuzey Omzu'],['KG','Batı Omzu'],['KO','Güneş Tepesi']])if(Math.hypot(x-ob[k][0],z-ob[k][1])<26)return a;
  if(Math.hypot(x-ob.gol[0],z-ob.gol[1])<ob.gol[2]+26)return'Alderon Gölü';if(Math.hypot(x-ob.buz[0],z-ob.buz[1])<ob.buz[2]+20)return'Buz Gölü';if(Math.hypot(x-220*Math.sin(Math.PI*.9375)*Math.sign(z),Math.abs(z)-750)<150){const S=D.seh[z>0?0:1];if(seh.tavan(x,z)<1e8)return z>0?'Alderon Yönetim Sarayı':'Siberia Yönetim Kalesi';for(const[a,b,r]of S.mey)if(Math.hypot(a-x,b-z)<r)return(z>0?'Alderon · ':'Siberia · ')+(b===S.mey[0][1]?(z>0?'Çeşme Meydanı':'Ateş Meydanı'):'Saray Meydanı');let en=9,ad='';for(const[n,w,q]of S.sok)for(const[a,b]of q){const d=Math.hypot(a-x,b-z);if(d<en){en=d;ad=n}}return(z>0?'Alderon şehri':'Siberia şehri')+(ad?' · '+ad:'')}
  if(z0<360&&y>58)return'Merkezî Dağ';return Math.abs(z)<330?'Dağ eteği':z>0?'Alderon sonbahar ormanı':'Siberia karlı ormanı'},
 // havayı bulunulan yere göre ayarlar
 hava(dt,firtina){const p=cam.position,y=H(p.x,p.z),hk=kar(p.x,Math.min(p.y,y+6),p.z),k=ilk?1:Math.min(1,dt*1.2);ks+=(hk-ks)*k;ss+=(sm(-120,190,p.z)-ss)*k;ky+=(sm(55,150,p.y)-ky)*k;ilk=false;W.kars=ks;
  const kq=kurak(p.x),kuzey=(1-sm(-330,120,p.z))*(1-kq),puslu=ks*(1-ky*.8);
  F.setHex(0xd6cdb8).lerp(yeni.setHex(0xbfcddc),Math.max(kuzey*.9,ky*.75));F.lerp(yeni.setHex(0xc6d0da),puslu*.8);
  gokU.ufuk.value.copy(F);gokU.ust.value.setHex(0x4a82c4).lerp(yeni.setHex(0x9fb2c6),puslu*.85);gokU.gk.value=1-puslu*.8;gokU.ka.value=(gokU.ka.value+dt*.0011)%1;gok.position.copy(p);{const b=6000/420;su.position.x=dip.position.x=Math.round(p.x/b)*b;su.position.z=dip.position.z=Math.round(p.z/b)*b}W.kq=kq;
  scene.fog.color.copy(F);scene.background.copy(F);scene.fog.near=lerp(lerp(150,28,puslu),260,ky);scene.fog.far=lerp(lerp(1500,560,puslu),2500,ky)*(1-.62*firtina*puslu);
  c.hemi.intensity=.62+.06*ks;c.sun.intensity=lerp(.68,.52,puslu);c.rim.intensity=.3;c.sun.color.setHex(0xffe6bd).lerp(yeni.setHex(0xfff4e4),ks);uzak.material.uniforms.isik.value=lerp(1.02,.95,ks);W.gun?.step(dt);
  dalga.offset.x=(dalga.offset.x+dt*.01)%1;dalga.offset.y=(dalga.offset.y+dt*.022)%1},
 ciz(dt,yaw,zorla){const p=cam.position;urfa.ciz(p,scene.fog.far);urfa.site.ciz(dt||0,p,scene.fog.far);urfa.nevali.ciz(p,scene.fog.far);urfa.eski.ciz(p,scene.fog.far);let hak=zorla||kurulu++<3?99:2;for(const q of parca){const d=Math.max(0,Math.hypot(q.x-p.x,q.z-p.z)-102),gor=d<scene.fog.far+120;let l=d<95?0:d<430?1:2;while(l<2&&!q.lod[l]){if(gor&&hak>0){hak--;q.lod[l]=q.yap(l)}else l++}for(let k=0;k<3;k++)if(q.lod[k])q.lod[k].visible=k===l&&gor}
  seh.ciz(dt,p);sure+=dt;const don=Math.abs(Math.atan2(Math.sin(yaw-ay),Math.cos(yaw-ay)));if(zorla||Math.hypot(p.x-ax,p.z-az)>5||don>.3||sure>1){ax=p.x;az=p.z;ay=yaw;sure=0;agacKur()}
  if(zorla||Math.hypot(p.x-ox,p.z-oz)>6){ox=p.x;oz=p.z;ortuKur(p.x,p.z)}
  const g=(1-ks)*ss*(1-(W.kq||0));dusen.visible=g>.25&&seh.tavan(p.x,p.z)>1e8&&p.y-H(p.x,p.z)<25;if(dusen.visible){const a=yg.attributes.position,o=a.array,t=performance.now()/1000,sar=(v,m,w)=>m-w/2+((v-m+w/2)%w+w)%w;for(let i=0;i<YN;i++){const j=i*3;yd[j+1]-=yv[i][0]*dt;yd[j]+=.5*dt;o[j]=sar(yd[j]+Math.sin(t*1.3+yv[i][1])*1.1,p.x,44);o[j+1]=sar(yd[j+1],p.y+3,16);o[j+2]=sar(yd[j+2]+Math.cos(t*1.1+yv[i][1])*1.1,p.z,44)}a.needsUpdate=true;yg.setDrawRange(0,Math.round(YN*g))}},
 olc(){const p=cam.position,a=performance.now();for(let i=0;i<10;i++)agacKur();const b=performance.now();for(let i=0;i<10;i++)ortuKur(p.x,p.z);return[(b-a)/10,(performance.now()-b)/10]},
 sifirla(){ilk=true;kurulu=0;ox=ax=1e9}};
ilerle(95);await bekle();
W.halk=await(await import('./halk.js')).halkKur({T,scene,cam,W,D,H,G,oyun:c.oyun});
W.gun=(await import('./gun.js')).gunKur({T,scene,cam,G,W,H,hemi:c.hemi,sun:c.sun,rim:c.rim,vmIsik:c.vmIsik,gokU,uzakU:uzak.material.uniforms,MAT:seh.MAT,lambalar:seh.lambalar,atesler:seh.atesler,duman:seh.duman,dusen,softTex:c.softTex,lantern:c.lantern,kar:c.kar,oyun:c.oyun,emisyon:f=>{for(const t of[0,1])f(c.oyun.giysi[t].mat);W.halk.parlak.forEach(f)}});
return W}
