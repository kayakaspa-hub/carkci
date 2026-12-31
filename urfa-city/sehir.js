// Bütün yapıların paylaştığı duvar, kutu ve lamba listeleri; kameranın duvardan geçmesini önleyen hesap.
export function ortakKur({H}){
const walls=[],boxes=[],lambalar=[];
// kamera ile oyuncu arasında duvar varsa ona kadar olan oran (0..1)
function kamera(a,b){let en=1;const dx=b.x-a.x,dy=b.y-a.y,dz=b.z-a.z;for(const w of walls){const ax=a.x-w.x,az=a.z-w.z,R0=Math.hypot(w.w,w.d)/2+7;if(Math.abs(ax)>R0||Math.abs(az)>R0)continue;const c=Math.cos(w.a),s=Math.sin(w.a),ox=ax*c-az*s,oz=ax*s+az*c,ux=dx*c-dz*s,uz=dx*s+dz*c,ust=w.ust??H(w.x,w.z)+w.h,alt=w.alt??-99;let t0=0,t1=en,dis=false;for(const[o,u,l,h]of[[ox,ux,-w.w/2-.25,w.w/2+.25],[oz,uz,-w.d/2-.25,w.d/2+.25],[a.y,dy,alt-.2,ust+.2]]){if(Math.abs(u)<1e-6){if(o<l||o>h){dis=true;break}continue}let p=(l-o)/u,q=(h-o)/u;if(p>q)[p,q]=[q,p];t0=Math.max(t0,p);t1=Math.min(t1,q);if(t0>t1){dis=true;break}}if(!dis&&t0>0)en=Math.min(en,t0)}
 return en}
return{walls,boxes,lambalar,kamera}}
