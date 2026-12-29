import numpy as np, json
from PIL import Image
from scipy import ndimage as N
S='td2_work/up/'; O='public/tardigrades2/'; R={}
def matte(i, thr=.80, seeds=(), sat=.10):
    im=np.asarray(Image.open(f'{S}{i}.png').convert('RGB')).astype(np.float32)/255; h,w,_=im.shape
    mn,mx=im.min(2),im.max(2); light=(mn>thr)&(mx-mn<sat)
    lab,n=N.label(light); keep=set(np.unique(np.r_[lab[0],lab[-1],lab[:,0],lab[:,-1]]))-{0}
    for x,y in seeds: keep.add(lab[int(y*h/756),int(x*w/1344)])
    keep.discard(0); out=np.isin(lab,list(keep)); bg=np.median(im[out],axis=0)      # paper white of this picture
    out=N.binary_dilation(out,iterations=2)
    a=np.ones((h,w),np.float32); c=im.copy(); t=np.clip(im/bg,0,1); ua=1-t.min(2); g=np.clip((N.gaussian_filter(ua,2)-.012)/.07,0,1); ua=ua*g*g*(3-2*g)     # un-multiply: shadows and glows stay, white goes
    a[out]=ua[out]; q=np.clip((t-(1-ua[...,None]))/np.maximum(ua[...,None],1e-3),0,1); c[out]=q[out]
    a[a<.012]=0; return c,a,w/1344
def save(name,c,a,box,k,pad=0):
    x0,y0,x1,y1=[int(round(v*k)) for v in box]; x0=max(0,x0);y0=max(0,y0); A=a[y0:y1,x0:x1]; C=c[y0:y1,x0:x1]
    ys,xs=np.where(A>.04); l,r,t,b=xs.min(),xs.max()+1,ys.min(),ys.max()+1; A=A[t:b,l:r];C=C[t:b,l:r]
    im=Image.fromarray((np.dstack([C,A])*255+.5).astype(np.uint8),'RGBA')
    m=1500/max(im.size)
    if m<1: im=im.resize((round(im.width*m),round(im.height*m)),Image.LANCZOS)
    im.save(f'{O}{name}.webp',quality=93,method=4); R[name]=dict(r=round(im.width/im.height,4),box=[round((x0+l)/k,1),round((y0+t)/k,1),round((x0+r)/k,1),round((y0+b)/k,1)])
def comps(a,k,thr=.25,mina=60):
    lab,n=N.label(a>thr); sl=N.find_objects(lab); sz=N.sum(a>thr,lab,range(1,n+1)); return lab,[(j+1,sz[j]/k/k,[sl[j][1].start/k,sl[j][0].start/k,sl[j][1].stop/k,sl[j][0].stop/k]) for j in range(n) if sz[j]/k/k>mina]
if __name__=='__main__':
    print(Image.open(S+'1.png').size)
    c,a,k=matte(1,.86); save('moss',c,a,(480,80,1310,680),k)
    im=np.asarray(Image.open(S+'2.png').convert('RGB')).astype(np.float32)/255; k=im.shape[1]/1344
    for n,x in (('ice',68),('lava',380),('sea',692),('space',1004)): save(n,im,np.ones(im.shape[:2]),(x+1,243,x+271,513),k)
    c,a,k=matte(3); lab,cs=comps(a,k); b3=max((q for q in cs if q[2][2]<470),key=lambda q:q[1]); save('bear3',c,a*N.binary_dilation(lab==b3[0],iterations=16),(90,270,460,519),k); save('sand',c,a,(515,230,880,540),k); save('needle',c,a,(880,0,1344,520),k)
    c,a,k=matte(4); save('droplet',c,a,(100,80,790,700),k)
    c,a,k=matte(5); lab,cs=comps(a,k); b5=max((q for q in cs if q[2][2]<680),key=lambda q:q[1]); save('bear',c,a*N.binary_dilation(lab==b5[0],iterations=16),(70,200,680,560),k); tun=max((q for q in cs if q[2][0]>800),key=lambda q:q[1]); save('tun',c,a*N.binary_dilation(lab==tun[0],iterations=16),(820,235,1260,530),k)
    c,a,k=matte(6,.86); save('watch',c,a,(560,60,1290,700),k)
    c,a,k=matte(7); lab,cs=comps(a,k,.3); L=[q for q in cs if q[2][2]<660 and q[2][1]<620]; big=max(L,key=lambda q:q[1]); save('cellbad',c,a*(lab==big[0]),(100,100,650,612),k)
    corner=np.isin(lab,[q[0] for q in L if q[0]!=big[0]]); save('shards',c,a*corner,(100,100,650,620),k); save('cellok',c,a,(720,110,1230,640),k)
    c,a,k=matte(8); save('cube',c,a,(400,100,1200,700),k)
    c,a,k=matte(9,.80); save('wake',c,a,(200,90,1130,690),k)
    c,a,k=matte(10); lab,cs=comps(a,k,.35,40); dna=[q for q in cs if 315<(q[2][0]+q[2][2])/2<560 and q[2][2]<580 and q[2][0]>310]; dn=np.isin(lab,[q[0] for q in dna])
    save('dna',c,a*N.binary_dilation(dn,iterations=6),(300,0,600,756),k); print('arrows',[(q[0],round(q[1]),[round(v) for v in q[2]]) for q in cs if q not in dna])
    rl=[q for q in cs if q not in dna and q[2][2]<342]; rr=[q for q in cs if q not in dna and q[2][0]>520]
    for nm,rs,bx in (('rays_l',rl,(0,0,345,756)),('rays_r',rr,(515,0,1000,756))): save(nm,c,a*N.binary_dilation(np.isin(lab,[q[0] for q in rs]),iterations=14)*(~N.binary_dilation(dn,iterations=4)),bx,k)
    c,a,k=matte(11); save('dsup',c,a,(330,50,1030,720),k)
    c,a,k=matte(12,.80,seeds=((672,300),)); a2=a.copy(); H,W=a.shape; yy,xx=np.mgrid[:H,:W]; d=np.hypot(xx/k-672,yy/k-378); a2[d<196]=0; a2[d>312]=0; m=int(672*k); c=c.copy(); c[:,m:2*m]=c[:,m-1::-1][:,:m]; a2[:,m:2*m]=a2[:,m-1::-1][:,:m]; save('ring',c,a2,(350,60,1000,700),k)
    c,a,k=matte(13); save('foton',c,a,(340,90,990,670),k)
    c,a,k=matte(14); save('iss',c,a,(50,100,790,670),k); save('petri',c,a,(820,150,1280,620),k)
    c,a,k=matte(15); save('vial',c,a,(160,180,390,580),k); save('helmet',c,a,(480,180,860,580),k); save('wheat',c,a,(900,180,1230,580),k)
    c,a,k=matte(16); save('macro',c,a,(600,20,1330,735),k)
    json.dump(R,open('src/tardigrades2/art.json','w'),indent=0)
    names=list(R); T=Image.new('RGB',(6*400,5*330),(244,241,234))
    for i,n in enumerate(names):
        im=Image.open(f'{O}{n}.webp').convert('RGBA'); im.thumbnail((380,310)); T.paste(im,((i%6)*400+10,(i//6)*330+10),im)
    T.save('td2_work/cut.png'); print(names)
