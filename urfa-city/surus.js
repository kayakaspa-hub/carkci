// AÇIK DÜNYA araçları: park, binme, sürme, çarpma, hasar, kamera, ses, kayıt ve online eşitleme. Model arac.js dosyasındadır.
import{aracYap,icYap,aynaKoy,ARAC,GOZ}from'./arac.js';
const B=1/.665,KM=.665*3.6,CAN=150,DINGIL=(ARAC.on-ARAC.arka)*B,ARD=-ARAC.arka*B,TEKER=.6,YENI=45;
// meydanlardaki park yerleri: ülke, x, z, yön
const PARK=[[0,35.1,732.7,4.09],[0,50.9,737.1,.1],[1,-45.9,-747.5,0],[1,-39.4,-766.4,4.2]];
export function surusKur(c){
 const{T,scene,cam,me,W,$,say,groundH,collide,walls,WL,oyun}=c,V3=T.Vector3,L=[],duz=(v,a,b)=>Math.max(a,Math.min(b,v)),yak=(a,b,k)=>a+Math.atan2(Math.sin(b-a),Math.cos(b-a))*k;
 let ben=null,icte=false,gaz=false,fren=false,direk=0,gec=0,hedefBin=null,sarsinti=0,vurT=0,kork=0,bakT=0,ekranT=0,ses=null,duman=0,bozT=[0,-9],sonCan=-1,sonHiz=-1;
 const icler=[null,null],mat=new T.MeshBasicMaterial(),su=()=>performance.now()/1000;
 for(const[i,[t,x,z,r]]of PARK.entries()){
  const m=aracYap(T,t),kok=new T.Group();kok.rotation.order='YXZ';kok.scale.setScalar(B);kok.add(m.kok);W.group.add(kok);
  const duvar={x,z,w:2.36*B,d:5.05*B,a:r,h:3.3,arac:1};W.walls.push(duvar);
  // mermi siperi (park hâlinde) ve vurulabilir gövde
  const kutu=(w,h,d,y,z)=>{const o=new T.Mesh(new T.BoxGeometry(w,h,d),mat);o.visible=false;o.position.set(0,y,z);o.userData={arac:i};kok.add(o);return o};
  const alt=kutu(2.3,1.05,5,1.05,0),ust=kutu(1.75,.6,2.9,1.85,-.75);const a={i,t,kok,m,duvar,kutu:[alt,ust],x,y:0,z,r,v:0,hp:CAN,surucu:null,bozuk:0,yat:0,yuk:0,teker:0,yon:0,sal:0,birak:-9,son:null,yanik:0};L.push(a);
  // park hâlindeki araç mermi siperidir; içinde sürücü varken askerler araca ateş edebilsin diye siper sayılmaz
  for(const k of[alt,ust]){const o=new T.Mesh(k.geometry,mat);o.visible=false;o.position.copy(k.position);o.raycast=function(q,h){if(a!==ben&&!a.surucu)T.Mesh.prototype.raycast.call(this,q,h)};kok.add(o);W.boxes.push(o)}}
 // bozulan araç kararır
 const isli=new T.MeshPhongMaterial({color:0x2e2b28,shininess:4,specular:0x0a0a0a,side:T.DoubleSide});
 function boya(a){const v=!!a.bozuk;if(a.isli===v)return;a.isli=v;a.m.kok.traverse(o=>{if(!o.isMesh)return;o.userData.mt??=o.material;o.material=v?isli:o.userData.mt})}
 const kabuk=(a,v)=>{a.duvar.h=v?3.3:-1};
 function yerles(a,k=1){ // aracı araziye oturtur
  const s=Math.sin(a.r),q=Math.cos(a.r),h=(u,w)=>Math.max(groundH(a.x+s*u+q*w,a.z+q*u-s*w),WL-1.2),on=ARAC.on*B,ar=ARAC.arka*B,g=1.5,a1=h(on,g),a2=h(on,-g),b1=h(ar,g),b2=h(ar,-g),of=(a1+a2)/2,oa=(b1+b2)/2,y=oa+(of-oa)*(-ar/(on-ar)),yu=-Math.atan2(of-oa,on-ar),ya=Math.atan2((a1+b1-a2-b2)/2,2*g);
  a.y+=(y-a.y)*k;a.yuk+=(duz(yu,-.75,.75)-a.yuk)*k;a.yat+=(duz(ya,-.5,.5)-a.yat)*k;
  a.kok.position.set(a.x,a.y,a.z);a.kok.rotation.set(a.yuk,a.r,a.yat);a.duvar.x=a.x;a.duvar.z=a.z;a.duvar.a=a.r}
 function parkEt(a){const[,x,z,r]=PARK[a.i];Object.assign(a,{x,z,r,v:0,hp:CAN,bozuk:0,surucu:null,yon:0});kabuk(a,true);yerles(a)}
 const donus=(v,dt)=>{const d=v*dt/(ARAC.yaricap*B),e=.12;return e*Math.tanh(d/e)};
 // yol mu: sokak ve patika noktalarına uzaklık
 const nk=new Map(),an=(x,z)=>Math.floor(x/9)*4096+Math.floor(z/9);for(const d of W.halk.dug){const k=an(d.x,d.z);nk.has(k)?nk.get(k).push(d):nk.set(k,[d])}
 function yolda(x,z){if(W.asfalt(x,z))return 2;for(const S of W.D.seh)for(const[a,b,r]of S.mey)if((a-x)**2+(b-z)**2<r*r)return true;for(let i=-1;i<2;i++)for(let j=-1;j<2;j++)for(const d of nk.get(an(x+i*9,z+j*9))||[])if((d.x-x)**2+(d.z-z)**2<(d.tur?30:20))return true;return false}
 // ---------- binme ve inme ----------
 function uzaklik(a,p){const dx=p.x-a.x,dz=p.z-a.z,s=Math.sin(a.r),q=Math.cos(a.r),lx=Math.abs(dx*q-dz*s)-1.8,lz=Math.abs(dx*s+dz*q)-3.8;return Math.hypot(Math.max(0,lx),Math.max(0,lz))}
 function bin(a){
  if(ben||!a||a.surucu||a.bozuk||me.dead||c.over())return;c.setScope(false);ben=a;kabuk(a,false);a.v=0;icte=false;gaz=fren=false;direk=0;gec=0;me.st=0;me.vx=me.vy=me.vz=0;me.fps=false;$('cr').classList.remove('on');
  c.yaw(c.yaw()+0);c.pitch(.3);$('wrap').classList.add('aracta');$('bin').hidden=true;hedefBin=null;c.applyView();motor(true);sonCan=sonHiz=-1;navigator.vibrate?.(25);say(a.hp<CAN*.35?'Araç hasarlı, dikkat et':'Gaza bas, sol kolla yön ver')}
 function in_(zorla){
  if(!ben)return false;const a=ben;if(!zorla&&Math.abs(a.v)>4.5){say('İnmek için önce yavaşla');return false}
  const s=Math.sin(a.r),q=Math.cos(a.r);let yer=null;for(const[u,w]of[[.2,3],[.2,-3],[-5.2,0],[5.2,0],[-3,3.6],[-3,-3.6]]){const p={x:a.x+s*u+q*w,z:a.z+q*u-s*w},y=groundH(p.x,p.z),o={...p};collide(o,.6,y);if(Math.hypot(o.x-p.x,o.z-p.z)<.25&&Math.abs(y-a.y)<2.2&&y>WL-1){yer=p;break}}
  ben=null;a.v=0;a.birak=su();kabuk(a,true);yerles(a);icGizle();a.m.kok.visible=true;if(yer){me.x=yer.x;me.z=yer.z}else{me.x=a.x+q*3;me.z=a.z-s*3}
  me.y=Math.max(groundH(me.x,me.z),a.y-1);me.vx=me.vy=me.vz=0;me.r=a.r;c.kokKoy();me.fps=c.fpsTercih();if(me.fps)c.pitch(.05);$('wrap').classList.remove('aracta');motor(false);c.applyView();navigator.vibrate?.(15);return true}
 // ---------- hasar ----------
 function hasar(d){if(!ben)return;ben.hp-=d;if(ben.hp<=0){const a=ben;a.hp=0;boz(a);bozT=[a.i,su()];in_(true);me.safe=Math.max(me.safe,1.5);say('Aracın bozuldu! '+YENI+' saniye sonra meydanda yenisi olacak')}}
 function boz(a){if(a.bozuk)return;a.bozuk=su();a.hp=0;for(let i=0;i<9;i++)c.duman(new V3(a.x+(Math.random()-.5)*4,a.y+1.5+Math.random()*1.5,a.z+(Math.random()-.5)*4),i<4?0xffb050:0x34302c,i<4);gumb(.7,90)}
 function gumb(g,f=140){const s=c.ses();if(!s)return;const t=s.ac.currentTime,n=s.ac.createBufferSource(),b=s.ac.createBiquadFilter(),v=s.ac.createGain();n.buffer=s.noise;b.type='lowpass';b.frequency.value=f*3;v.gain.setValueAtTime(Math.min(.9,g),t);v.gain.exponentialRampToValueAtTime(.001,t+.35);n.connect(b);b.connect(v);v.connect(s.out);n.start(t);n.stop(t+.4)}
 // ---------- motor sesi ----------
 // motor.mp3: V8 döngüleri [devir, yük, başlangıç sn, süre sn]; devir ve gaza göre birbirine karışır
 const DONGU=[[0,0,.06,1.578957],[0,1,1.87896,1.578957],[.22,0,3.69791,1.459229],[.22,1,5.39714,1.459229],[.45,0,7.09637,1.510907],[.45,1,8.84728,1.510907],[.7,0,10.59819,1.505374],[.7,1,12.34356,1.505374],[1,0,14.08893,1.508186],[1,1,15.83712,1.508186]],DV=[0,.22,.45,.7,1],hzl=r=>760+r*2900,VIT=[6.6,12.4,18.4,99];
 let kayitli=null,tampon=null;fetch('./motor.mp3').then(r=>{if(!r.ok)throw r.status;return r.arrayBuffer()}).then(b=>kayitli=b).catch(e=>console.error('motor sesi',e));
 function motor(ac_){const s=c.ses();if(!ac_){if(ses){const e=ses;ses=null;try{e.v.gain.setTargetAtTime(0,e.ac.currentTime,.12);setTimeout(()=>{for(const o of e.hep)o.stop();e.v.disconnect()},700)}catch(_){}}return}
  if(!s||ses)return;const A=s.ac;if(!tampon){if(kayitli){const b=kayitli;kayitli=null;A.decodeAudioData(b,x=>tampon=x,e=>console.error('motor sesi',e))}return}
  const v=A.createGain();v.gain.value=0;v.connect(s.out);const hep=[],d=DONGU.map(([r,y,bas,sure])=>{const o=A.createBufferSource(),g=A.createGain();o.buffer=tampon;o.loop=true;o.loopStart=bas;o.loopEnd=bas+sure;g.gain.value=0;o.connect(g);g.connect(v);o.start(0,bas+Math.random()*sure*.9);hep.push(o);return{o,g}});
  // yol uğultusu
  const n=A.createBufferSource(),f=A.createBiquadFilter(),ng=A.createGain();n.buffer=s.noise;n.loop=true;f.type='bandpass';f.frequency.value=260;f.Q.value=.5;ng.gain.value=0;n.connect(f);f.connect(ng);ng.connect(v);n.start();hep.push(n);ses={d,hep,ng,v,ac:A,dv:0,yk:.1,vit:0,ara:0}}
 function motorAyar(v,g,dt,vm){if(!ses)return motor(true);const e=ses,t=e.ac.currentTime,sp=Math.abs(v);
  // vites: büyütürken gaz kısa bir an kesilir
  if(v>=0&&sp>VIT[e.vit]){e.vit++;e.ara=.2}else if(e.vit&&sp<VIT[e.vit-1]-1.6)e.vit--;e.ara-=dt;
  const a=e.vit?VIT[e.vit-1]:0,b=e.vit<3?VIT[e.vit]:25,u=duz((sp-a)/(b-a),0,1),hd=v<-.3?.08+.6*Math.min(1,sp/6.5):sp<.4?(g?.24:0):e.vit?.42+.42*u:.04+.78*u,yh=e.ara>0?.12:g?(sp>vm*.93?.5:1):sp<.4?.05:0;
  e.dv+=(hd-e.dv)*(1-Math.exp(-dt*(hd>e.dv?6:4.5)));e.yk+=(yh-e.yk)*(1-Math.exp(-dt*11));
  let k=0;while(k<DV.length-2&&DV[k+1]<e.dv)k++;const w=duz((e.dv-DV[k])/(DV[k+1]-DV[k]),0,1),h=hzl(e.dv);
  e.d.forEach(({o,g},i)=>{const r=DONGU[i][0],n=i>>1,p=n===k?Math.cos(w*Math.PI/2):n===k+1?Math.sin(w*Math.PI/2):0;g.gain.setTargetAtTime(p*(i&1?Math.sqrt(e.yk):Math.sqrt(1-e.yk)),t,.025);o.playbackRate.setTargetAtTime(h/hzl(r),t,.025)});
  e.ng.gain.setTargetAtTime(Math.pow(Math.min(1,sp/24),1.3)*.5,t,.1);e.v.gain.setTargetAtTime(.42,t,.12)}
 // ---------- sürüş ----------
 function sur(dt,x){
  const a=ben,K=c.keys,ga=gaz||K.KeyW||K.ArrowUp,fr=fren||K.KeyS||K.ArrowDown||K.Space;const ks=(K.KeyD||K.ArrowRight?1:0)-(K.KeyA||K.ArrowLeft?1:0),hd=ks||(Math.abs(x)<.08?0:Math.sign(x)*Math.pow(Math.abs(x),1.35));direk+=duz(hd-direk,-dt*(hd?3.6:5),dt*(hd?3.6:5));
  const g0=groundH(a.x,a.z),yol=yolda(a.x,a.z),kar=W.kar(a.x,g0,a.z)>.5,suda=g0<WL-.25;let vm=yol===2?30:yol?(kar?21:24):kar?12:15;if(suda)vm=6;if(a.hp<CAN*.3)vm*=.75;a.yer=yol?'yol':kar?'kar':'arazi';
  const eg=Math.sin(a.yuk);// yokuş yukarı: negatif
  if(ga&&!fr){a.v+=(a.v<0?20:11.5*Math.max(.12,1-a.v/vm))*dt;gec=0}
  else if(fr){if(a.v>.25){a.v=Math.max(0,a.v-22*dt);if(!a.v)gec=.22}else if((gec-=dt)<=0)a.v=Math.max(-6.5,a.v-8*dt)}
  else a.v-=Math.sign(a.v)*Math.min(Math.abs(a.v),(1.6+Math.abs(a.v)*.12)*dt);
  if(ga||Math.abs(a.v)>.6)a.v+=eg*8.5*dt;else if(!fr)a.v=0;
  if(a.v>vm)a.v-=(a.v-vm)*Math.min(1,dt*2.2);
  a.frende=!!fr;const v0=a.v,sp=Math.abs(a.v),aci=direk*.6/(1+sp*.115);a.yon=direk*TEKER;const eskiR=a.r,ox=a.x,oz=a.z;a.r-=a.v/DINGIL*Math.tan(aci)*dt*(kar&&!yol?.82:1);a.x+=ARD*(Math.sin(a.r)-Math.sin(eskiR));a.z+=ARD*(Math.cos(a.r)-Math.cos(eskiR));
  let s=Math.sin(a.r),q=Math.cos(a.r);
  // hızlıyken ince engeli atlamamak için yol küçük adımlara bölünür
  const n=Math.max(1,Math.ceil(sp*dt/.5));let itX=0,itZ=0,ck=0;
  for(let i=0;i<n;i++){a.x+=s*a.v*dt/n;a.z+=q*a.v*dt/n;let px=0,pz=0,don=0;for(const u of[2.15,0,-2.15]){const p={x:a.x+s*u,z:a.z+q*u},b={...p};collide(b,1.66,a.y);const dx=b.x-p.x,dz=b.z-p.z,m=Math.hypot(dx,dz);if(m<1e-4)continue;if(m>Math.hypot(px,pz)){px=dx;pz=dz}don+=(dx*q-dz*s)*Math.sign(u)}
   if(px||pz){a.x+=px;a.z+=pz;a.r+=duz(don*.09,-.05,.05);itX+=px;itZ+=pz;const m=Math.hypot(px,pz),nf=(px*s+pz*q)/m*Math.sign(a.v||1);if(nf<0){const f=-nf,et=Math.abs(a.v)*f,yeni_=vurT<=-.2||et>5;
     if(f>.88){ck=Math.max(ck,et);a.v=Math.abs(a.v)>2?-Math.sign(a.v)*Math.min(2.5,et*.12):0}
     else{if(yeni_&&et>3){ck=Math.max(ck,et);a.v*=1-f*f*.7}a.v*=1-Math.min(.9,f*f*dt/n*4);
      // duvara çapraz sürtünce burnu duvar boyunca döner, araç yapışmadan kayar
      const y_=Math.sign(a.v||1),nx=px/m,nz=pz/m,k_=(s*nx+q*nz),tx=s-nx*k_,tz=q-nz*k_,fr_=Math.atan2(Math.sin(Math.atan2(tx,tz)-a.r),Math.cos(Math.atan2(tx,tz)-a.r));a.r+=duz(fr_*y_*y_,-1,1)*Math.min(1,(1.6+Math.abs(a.v)*.25)*dt/n)}}
    s=Math.sin(a.r);q=Math.cos(a.r);if(ck>9)break}}
  // dik yamaç, uçurum ve derin su
  const y1=Math.sign(v0||1),bu=ARAC.on*B+1.1,h=u=>groundH(a.x+s*u*y1,a.z+q*u*y1),hb=h(bu),ho=h(bu-2.2),ek=(hb-ho)/2.2,yt=Math.abs(groundH(a.x+q*1.6,a.z-s*1.6)-groundH(a.x-q*1.6,a.z+s*1.6))/3.2,eskiYt=Math.abs(groundH(ox+Math.cos(eskiR)*1.6,oz-Math.sin(eskiR)*1.6)-groundH(ox-Math.cos(eskiR)*1.6,oz+Math.sin(eskiR)*1.6))/3.2;
  if(v0&&(ek>1.02||ek<-1.5||hb<WL-1||yt>1&&yt>eskiYt+.01)){a.x=ox;a.z=oz;a.r=eskiR;if(sp>3)ck=Math.max(ck,hb<WL-1?0:sp*.6);a.v=-y1*Math.min(1.5,sp*.12)}
  const e={x:a.x,z:a.z};W.inside(e,4);if(e.x!==a.x||e.z!==a.z){a.x=e.x;a.z=e.z;a.v*=.5}
  if(ck>3&&vurT<=0){vurT=.35;gumb(ck/22);sarsinti=Math.min(1,ck/14);navigator.vibrate?.(Math.min(90,ck*6));if(ck>7)hasar((ck-6)*1.7);if(!ben)return}
  vurT-=dt;const once=a.y;yerles(a,1-Math.exp(-dt*14));
  a.teker+=donus(a.v,dt);const iv=(a.v-(a.ev??a.v))/Math.max(dt,.004);a.ev=a.v;a.iv=(a.iv||0)+(duz(iv,-24,14)-(a.iv||0))*Math.min(1,dt*7);a.sal+=(duz(-aci*a.v*.022,-.055,.055)-a.sal)*Math.min(1,dt*6);
  ezme(a,dt);motorAyar(a.v,ga,dt,vm);
  // hızlı araç yakındaki sivilleri kaçırır
  if((kork-=dt)<=0&&sp>3){kork=.45;W.halk.sesEkle(a.x+s*(4+sp*.7),a.z+q*(4+sp*.7));me.gurultu=Math.max(me.gurultu||0,1)}
  // toz ve kar
  if(sp>7&&!yol&&Math.random()<dt*16){const t=Math.random()<.5?1:-1;c.toz(new V3(a.x-s*2.6+q*1.5*t,a.y+.4,a.z-q*2.6-s*1.5*t),kar?0xf2f6fb:0xb79a6c)}
  if(a.hp<CAN*.35&&(duman-=dt)<=0){duman=.16+a.hp/CAN*.5;c.duman(new V3(a.x+s*2.9,a.y+2.3,a.z+q*2.9),0x3a3733,false)}
  me.x=a.x;me.z=a.z;me.y=a.y;me.r=a.r;me.ground=true;me.vx=s*a.v;me.vz=q*a.v}
 // ---------- çarpılan askerler ve siviller ----------
 function ezme(a,dt){const s=Math.sin(a.r),q=Math.cos(a.r),sp=Math.abs(a.v),yn=Math.sign(a.v)||1,an_=su();
  const bak=(p,f)=>{const dx=p.x-a.x,dz=p.z-a.z;if(dx*dx+dz*dz>(sp>3?400:40)||Math.abs((p.y||0)-a.y)>3.5)return;f(dx*q-dz*s,(dx*s+dz*q)*yn)};
  const it=(p,lx,m)=>{const t=lx>=0?1:-1;p.x+=q*t*m;p.z-=s*t*m};
  for(const p of W.halk.S){if(p.pas||p.ko)continue;bak(p,(lx,lz)=>{if(Math.abs(lx)>2.2||Math.abs(lz)>4.3)return;if(p.team!==me.team&&sp>5.5){if(p.ezT>an_)return;p.ezT=an_+1.5;c.ez(p);a.v*=.9;gumb(.45);sarsinti=Math.max(sarsinti,.3);navigator.vibrate?.(35)}else if(oyun.yonetici())it(p,lx,Math.min(2.3-Math.abs(lx),dt*(6+sp)))})}
  for(const p of W.halk.siv)if(p.durum!=='ev')bak(p,(lx,lz)=>{if(Math.abs(lx)<2.3&&Math.abs(lz)<4.4)it(p,lx,Math.min(2.4-Math.abs(lx),dt*(14+sp*1.6)));else if(sp>4&&lz>0&&lz<5+sp*.8&&Math.abs(lx)<3)it(p,lx,Math.min(3.1-Math.abs(lx),dt*(6+sp*.5)))});
  if(sp>5.5)for(const p of oyun.insanlar()){if(p===me||p.ko||p.team===me.team||L.some(k=>k.surucu===p.uid))continue;bak(p,(lx,lz)=>{if(Math.abs(lx)<2.2&&Math.abs(lz)<4.4&&!(p.ezT>an_)){p.ezT=an_+2;c.ezOyuncu(p);gumb(.45);a.v*=.9}})}}
 // ---------- kamera ----------
 function icAl(){const t=ben.t;if(!icler[t]){const m=icYap(T,t);m.kok.visible=false;icler[t]=m}const m=icler[t];if(m.kok.parent!==ben.kok)ben.kok.add(m.kok);return m}
 function icGizle(){for(const m of icler)if(m)m.kok.visible=false}
 function kameraDegis(){if(!ben)return;icte=!icte;c.pitch(.3);c.yaw(ben.r+Math.PI);if(icte)icAl().kok.visible=true;else icGizle();ben.m.kok.visible=!icte;c.applyView()}
 function goruntu(){cam.fov=icte?64:60;cam.near=icte?.12:.3;cam.updateProjectionMatrix()}
 const q3=new V3(),go=new V3(),bk=new V3();
 function kamera(dt){const a=ben,sp=Math.abs(a.v);
  // parmak bırakılınca bakış yavaşça öne döner
  if(c.bakiyor())bakT=1.1;else if((bakT-=dt)<=0){const geri=a.v<-1.5&&!icte;c.yaw(yak(c.yaw(),a.r+Math.PI,1-Math.exp(-dt*(geri?1.2:sp>1?3.2:1.6))));if(sp>1||icte)c.pitch(c.pitch()+(.3-c.pitch())*(1-Math.exp(-dt*1.6)))}
  sarsinti=Math.max(0,sarsinti-dt*2.6);const sr=sarsinti*sarsinti,tit=k=>(Math.random()-.5)*k*sr+(sp>9&&a.yer!=='yol'?(Math.random()-.5)*.035*k:0);
  if(icte){const m=icAl();m.kok.visible=true;a.kok.updateWorldMatrix(true,true);let of=Math.atan2(Math.sin(c.yaw()-a.r-Math.PI),Math.cos(c.yaw()-a.r-Math.PI));of=duz(of,-2,2);c.yaw(a.r+Math.PI+of);const eg=.19+(c.pitch()-.3)*.8;go.set(GOZ[0]+tit(.05),GOZ[1]+tit(.07),GOZ[2]-Math.abs(of)*.03);bk.set(go.x+Math.sin(of-.05)*Math.cos(eg),go.y-Math.sin(eg),go.z+Math.cos(of-.05)*Math.cos(eg));
   go.applyMatrix4(m.kok.matrixWorld);bk.applyMatrix4(m.kok.matrixWorld);cam.position.copy(go);cam.up.set(0,1,0).transformDirection(m.kok.matrixWorld);cam.lookAt(bk);cam.up.set(0,1,0);
   m.cevir(direk*1.35);if((ekranT-=dt)<=0){ekranT=.12;const nv=c.harita.nav,d=nv?c.harita.kalan():null;m.cizG(a.v*KM,Math.ceil(a.hp/CAN*100),d?d.m:'');const E=a.x>W.ek.xe-150?W.ek:null,M=E?E.map:W.map,P=E?(x,z)=>[(x-E.x0)*.75,(z-W.Z0)*.75]:(x,z)=>[(x-W.X0)/W.GW*M.width,(z-W.ZE)/W.GHE*M.height],[x,y]=P(a.x,a.z);m.cizH(M,x,y,a.r+Math.PI,3.2,nv?nv.yol.filter((p,i)=>nv.q[i]>nv.s).map(p=>P(p.x,p.z)).slice(0,60):null,d?d.m+' · '+(d.t||nv.ad||''):'')}
   cam.updateMatrixWorld();return}
  const yw=c.yaw(),pt=duz(c.pitch(),-.05,1.1),uz=11.6+sp*.11,fx=a.x,fy=a.y+2.9,fz=a.z,cp=Math.cos(pt),wt=new V3(fx+Math.sin(yw)*cp*uz,fy+Math.sin(pt)*uz*.95,fz+Math.cos(yw)*cp*uz),fr=new V3(fx,fy,fz),ok=fr.clone();
  for(let i=1;i<=14;i++){q3.lerpVectors(fr,wt,i/14);const g=groundH(q3.x,q3.z)+.6;if(q3.y<g){if(g-q3.y>3.5)break;q3.y=g}ok.copy(q3)}
  const t=W.kamera(fr,ok);if(t<1)ok.lerpVectors(fr,ok.clone(),Math.max(.12,t-.03));ok.y=Math.max(Math.min(ok.y,W.tavan(ok.x,ok.z)),groundH(ok.x,ok.z)+.7,WL+.45);
  cam.position.set(ok.x+tit(.5),ok.y+tit(.4),ok.z+tit(.5));cam.lookAt(fx-Math.sin(yw)*5,fy-.4,fz-Math.cos(yw)*5);const f=60+Math.min(7,sp*.3);if(Math.abs(cam.fov-f)>.15){cam.fov+=(f-cam.fov)*Math.min(1,dt*3);cam.updateProjectionMatrix()}cam.updateMatrixWorld()}
 // ---------- her karede ----------
 function step(dt){const an_=su(),bin_=$('bin');
  for(const a of L){
   if(a.bozuk){if(an_-a.bozuk>YENI&&!a.surucu)parkEt(a);else if(!a.surucu&&(a.yanik-=dt)<=0&&(a.x-me.x)**2+(a.z-me.z)**2<9e3){a.yanik=.22;const s=Math.sin(a.r),q=Math.cos(a.r);c.duman(new V3(a.x+s*2.6,a.y+2.2,a.z+q*2.6),0x2c2a28,false)}}
   if(a.surucu){const p=c.others[a.surucu];if(!p||p.yok)birakti(a);else{const k=1-Math.exp(-dt*9),bx=a.x,bz=a.z;if(Math.hypot(a.hx-a.x,a.hz-a.z)>45){a.x=a.hx;a.z=a.hz}a.x+=(a.hx-a.x)*k;a.z+=(a.hz-a.z)*k;const er=a.r;a.r=yak(a.r,a.hr,k);const s=Math.sin(a.r),q=Math.cos(a.r),v=((a.x-bx)*s+(a.z-bz)*q)/Math.max(dt,.004);a.v+=(v-a.v)*Math.min(1,dt*8);a.teker+=donus(a.v,dt);a.yon+=(duz(-Math.atan2(Math.sin(a.r-er),Math.cos(a.r-er))/Math.max(dt,.004)*DINGIL/Math.max(4,Math.abs(a.v))*Math.sign(a.v||1)*(1+Math.abs(a.v)*.115),-TEKER,TEKER)-a.yon)*Math.min(1,dt*6);yerles(a,1-Math.exp(-dt*14));p.man.root.visible=false}}
   boya(a);const d=Math.hypot(a.x-cam.position.x,a.z-cam.position.z);a.kok.visible=d<Math.min(700,scene.fog.far);
   if(a.kok.visible){a.m.tekerler.forEach((t,i)=>{t.don.rotation.x=a.teker;if(i<2)t.yon.rotation.y=-a.yon});a.m.govde.rotation.set(duz(-(a===ben?a.iv||0:0)*.0022,-.035,.05),0,a===ben?a.sal:0)}}
  if(ben){const k=Math.ceil(ben.hp/CAN*100),h=Math.round(Math.abs(ben.v)*KM);if(h!==sonHiz){sonHiz=h;$('ahiz').textContent=h}if(k!==sonCan){sonCan=k;$('acan').textContent=k;$('acu').style.width=k+'%';$('agos').classList.toggle('az',k<=30)}$('ain').classList.toggle('sol',Math.abs(ben.v)>4.5)}
  else{let en=1.9,b=null;if(!me.dead&&!c.over())for(const a of L)if(!a.surucu&&!a.bozuk&&Math.abs(me.y-a.y)<2.6){const u=uzaklik(a,me);if(u<en){en=u;b=a}}hedefBin=b;if(bin_.hidden!==!b)bin_.hidden=!b}}
 // ---------- online ----------
 function birakti(a){a.surucu=null;a.birak=su();a.v=0;if(a.hx!=null){a.x=a.hx;a.z=a.hz;a.r=a.hr}yerles(a);kabuk(a,true)}
 function agOku(id,s,q){const m=/^s(\d)h(\d+)$/.exec(s),a=m&&L[+m[1]];for(const k of L)if(k.surucu===id&&k!==a)birakti(k);if(!a)return;if(!+m[2]){if(a!==ben&&!a.bozuk){if(a.surucu&&a.hx!=null){a.x=a.hx;a.z=a.hz;a.r=a.hr}a.surucu=null;a.birak=su();kabuk(a,true);yerles(a);boz(a)}return}
  if(a===ben){if(id<c.uid()){say('Araca senden önce binildi');in_(true)}else return}
  if(a.surucu!==id){a.surucu=id;a.bozuk=0;kabuk(a,true);if(Math.hypot(a.x-q.x,a.z-q.z)>20){a.x=q.x;a.z=q.z;a.r=q.r}}a.hx=+q.x||0;a.hz=+q.z||0;a.hr=+q.r||0;a.hp=+m[2]/100*CAN}
 const yv=v=>Math.round(v*100)/100;
 function gonder(){const o={};let var_=false;for(const a of L){const dolu=a.surucu||a===ben,v={x:dolu?0:yv(a.x),y:0,z:dolu?0:yv(a.z),r:dolu?0:yv(a.r),name:'',hp:dolu?0:Math.round(a.hp),ko:!dolu&&a.bozuk?2:0,a:'',n:0,st:dolu?1:0,tm:a.t},k=JSON.stringify(v);if(k===a.son)continue;a.son=k;o['a'+a.i]=v;var_=true}return var_?o:null}
 function al(l){for(const a of L){const q=l?.['a'+a.i];if(!q||a===ben||a.surucu||+q.st||su()-a.birak<2.5)continue;if(+q.ko===2){if(!a.bozuk){a.x=+q.x;a.z=+q.z;a.r=+q.r;a.bozuk=su();a.hp=0;yerles(a)}continue}if(a.bozuk&&su()-a.bozuk<2.5)continue;a.bozuk=0;a.hp=+q.hp||CAN;if(Math.hypot(a.x-q.x,a.z-q.z)>.05||Math.abs(a.r-q.r)>.02){a.x=+q.x||0;a.z=+q.z||0;a.r=+q.r||0;yerles(a)}}}
 // ---------- düğmeler ----------
 const bas=(id,f)=>{const b=$(id);b.onpointerdown=e=>{e.preventDefault();try{b.setPointerCapture(e.pointerId)}catch(_){}b.classList.add('on');f(true)};b.onpointerup=b.onpointercancel=b.onlostpointercapture=()=>{b.classList.remove('on');f(false)}};
 bas('gaz',v=>gaz=v);bas('fren',v=>fren=v);$('ain').onpointerdown=()=>in_();$('bin').onpointerdown=e=>{e.preventDefault();bin(hedefBin)};
 return{ayna:aynaKoy,L,CAN,get ben(){return ben},get icte(){return icte},bin,in_,sur,step,kamera,kameraDegis,goruntu,hasar,agOku,gonder,al,
  tus(k){if(k==='KeyG')ben?in_():bin(hedefBin)},birakTus(){gaz=fren=false;for(const i of['gaz','fren'])$(i).classList.remove('on')},sustur:()=>motor(false),
  kod:()=>ben?'s'+ben.i+'h'+Math.max(1,Math.ceil(ben.hp/CAN*100)):su()-bozT[1]<1.2?'s'+bozT[0]+'h0':null,
  hedefler:()=>L.filter(a=>a!==ben&&a.kok.visible).flatMap(a=>a.kutu),siper:o=>!L[o].surucu&&L[o]!==ben,surucusu:i=>L[i].surucu,
  sifirla(){if(ben)in_(true);icGizle();for(const a of L){a.m.kok.visible=true;a.son=null;a.birak=-9;parkEt(a)}$('bin').hidden=true},
  kayit:()=>({b:ben?ben.i:-1,l:L.map(a=>[yv(a.x),yv(a.z),yv(a.r),a.bozuk?0:Math.round(a.hp)])}),
  yukle(k){if(!k||!Array.isArray(k.l))return;k.l.forEach((q,i)=>{const a=L[i];if(!a||!q.every(Number.isFinite))return;if(q[3]<=0){parkEt(a);return}[a.x,a.z,a.r]=q;a.hp=Math.min(CAN,q[3]);yerles(a)});if(L[k.b]&&L[k.b].hp>0)bin(L[k.b])}}}
