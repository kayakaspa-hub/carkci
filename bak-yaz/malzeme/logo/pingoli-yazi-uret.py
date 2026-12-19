import cv2, numpy as np
im=cv2.imread('kaynak.png').astype(np.float32); bg=cv2.imread('bg.png').astype(np.float32)
b=np.load('beyaz.npy')
im_t=im.copy(); _tm=cv2.dilate(np.load('turM.npy'),cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(9,9)))>0; im_t[_tm]=bg[_tm]
k=lambda r: cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(2*r+1,2*r+1))
PAD=24
def glyph(x0,x1,y0=840,y1=1160):
    m=np.zeros_like(b); m[y0:y1,x0:x1]=b[y0:y1,x0:x1]
    a=cv2.GaussianBlur(cv2.dilate(m,k(15)).astype(np.float32),(0,0),3)
    return dict(img=im_t[800:1180,x0-PAD:x1+PAD].copy(),a=a[800:1180,x0-PAD:x1+PAD].copy(),x0=x0,x1=x1,Y0=800)
G={'P':glyph(230,440),'i':glyph(444,526),'n':glyph(539,707),'g':glyph(720,888),'o':glyph(899,1068)}
m=np.zeros_like(b); m[926:1100,444:526]=b[926:1100,444:526]
a=cv2.GaussianBlur(cv2.dilate(m,k(15)).astype(np.float32),(0,0),3)
img=im[910:1180,420:550].copy(); a=a[910:1180,420:550].copy()
st=16; cap=slice(0,st+30); mid=slice(st+30,1040-910); low=slice(1040-910,img.shape[0]); mid_h=1040-(884+30)
vr=lambda x,h: cv2.resize(x,(x.shape[1],h),interpolation=cv2.INTER_LINEAR)
G['l']=dict(img=np.concatenate([img[cap],vr(img[mid],mid_h),img[low]]),a=np.concatenate([a[cap],vr(a[mid],mid_h),a[low]]),x0=444,x1=526,Y0=884-st)
tur=np.load('turM.npy').astype(np.float32); tur[cv2.dilate(b,k(3))>0]=0; tur[:,718:]=0
ta=cv2.GaussianBlur(tur,(0,0),2)
U=dict(img=im[1070:1185,365:735].copy(),a=ta[1070:1185,365:735].copy())
sira='Pingoli'; gap=13; s=0.83; cy=1000
gen=[G[c]['x1']-G[c]['x0'] for c in sira]; toplam=sum(gen)+gap*(len(sira)-1)
x=648-toplam*s/2; out=bg.copy(); konum={}
def koy(img,a,X,Y,sc=s):
    h,w=img.shape[:2]; nh,nw=int(round(h*sc)),int(round(w*sc))
    img=cv2.resize(img,(nw,nh),interpolation=cv2.INTER_AREA); a=cv2.resize(a,(nw,nh),interpolation=cv2.INTER_AREA)[...,None]
    X,Y=int(round(X)),int(round(Y)); out[Y:Y+nh,X:X+nw]=out[Y:Y+nh,X:X+nw]*(1-a)+img*a
for c,w in zip(sira,gen):
    konum[c]=konum.get(c,[])+[(x,x+w*s)]
    g=G[c]; koy(g['img'],g['a'],x-PAD*s,cy+(g['Y0']-cy)*s); x+=(w+gap)*s
gx=konum['g'][0][0]; u_s=0.74; uw=370*u_s
koy(U['img'],U['a'],gx-uw-4,cy+(1070-cy)*s+6,u_s)
cv2.imwrite('yeni.png',out.astype(np.uint8))
from PIL import Image; Image.open('yeni.png').crop((0,780,1254,1254)).save('yeni_bant.png')
