import sys, math
from PIL import Image, ImageDraw, ImageFilter
S=1024
def grad(size):
    img=Image.new('RGB',(size,size))
    px=img.load()
    c1=(255,165,205); c2=(226,71,159); c3=(139,92,246)
    for y in range(size):
        for x in range(size):
            t=(x+y)/(2*(size-1))
            if t<0.5:
                k=t/0.5; c=tuple(int(c1[i]+(c2[i]-c1[i])*k) for i in range(3))
            else:
                k=(t-0.5)/0.5; c=tuple(int(c2[i]+(c3[i]-c2[i])*k) for i in range(3))
            px[x,y]=c
    return img
def mark(size, bg=True, pad=0.0):
    big=size*4
    base=grad(256).resize((big,big),Image.BICUBIC) if bg else Image.new('RGB',(big,big),(0,0,0))
    out=Image.new('RGBA',(big,big),(0,0,0,0))
    if bg:
        m=Image.new('L',(big,big),0); ImageDraw.Draw(m).rounded_rectangle([0,0,big-1,big-1],radius=int(big*0.23),fill=255)
        out.paste(base,(0,0),m)
    d=ImageDraw.Draw(out)
    s=big*(1-2*pad)/24.0; ox=big*pad; oy=big*pad
    # crescent: circle minus offset circle
    cm=Image.new('L',(big,big),0); cd=ImageDraw.Draw(cm)
    cx,cy,r=11.3,12.6,8.2
    cd.ellipse([ox+(cx-r)*s,oy+(cy-r)*s,ox+(cx+r)*s,oy+(cy+r)*s],fill=255)
    cx2,cy2,r2=15.2,9.6,6.9
    cd.ellipse([ox+(cx2-r2)*s,oy+(cy2-r2)*s,ox+(cx2+r2)*s,oy+(cy2+r2)*s],fill=0)
    white=Image.new('RGBA',(big,big),(255,255,255,255))
    out.paste(white,(0,0),cm)
    # sparkle
    sx,sy,R,r0=18.6,5.6,2.3,0.55
    pts=[]
    for i in range(8):
        a=math.pi/4*i - math.pi/2
        rr=R if i%2==0 else r0
        pts.append((ox+(sx+rr*math.cos(a))*s, oy+(sy+rr*math.sin(a))*s))
    d.polygon(pts,fill=(255,255,255,255))
    return out.resize((size,size),Image.LANCZOS)
outdir=sys.argv[1]
icon=mark(1024,True,0.14); icon.save(outdir+'/icon.png')
for n in (192,512): mark(n,True,0.14).save(outdir+f'/icon-{n}.png')
icon.save(outdir+'/icon.ico',sizes=[(16,16),(24,24),(32,32),(48,48),(64,64),(128,128),(256,256)])
# tray (16/32 white crescent on transparent) and android status bar icon
mark(64,False,0.08).save(outdir+'/tray.png')
print('ok')
