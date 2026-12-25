# An invented person, painted from scratch: the demo portrait on the page.
import cairocffi as cairo,numpy as np,cv2,math
R=np.random.default_rng(7);W,H=1200,1600
def layer(draw,blur=0):
    s=cairo.ImageSurface(cairo.FORMAT_ARGB32,W,H);c=cairo.Context(s);c.set_line_cap(1);draw(c)
    a=np.ndarray((H,W,4),np.uint8,s.get_data()).copy()
    return cv2.GaussianBlur(a,(0,0),blur) if blur else a
def over(b,l,o=1.):
    l=l.astype(np.float32)*o;a=l[...,3:]/255;return b*(1-a)+l[...,:3]
def clip(l,m):return (l.astype(np.float32)*m[...,None]).astype(np.uint8)
rgb=lambda c,r,g,b,a=1:c.set_source_rgba(r/255,g/255,b/255,a)
def path(c,p,close=True):
    # smooth curve through points
    P=np.array(p,float);n=len(P);c.move_to(*P[0])
    for i in range(n if close else n-1):
        g=lambda k:P[k%n] if close else P[min(max(k,0),n-1)]
        a,b,d,e=g(i-1),g(i),g(i+1),g(i+2);c.curve_to(*(b+(d-a)/6),*(d-(e-b)/6),*d)
def blob(x,y,rx,ry,col,a,blur,rot=0):
    def f(c):c.translate(x,y);c.rotate(rot);c.scale(rx,ry);c.arc(0,0,1,0,7);rgb(c,*col,a);c.fill()
    return layer(f,blur)
mask=lambda pts:layer(lambda c:(path(c,pts),rgb(c,255,255,255),c.fill()),1.2)[...,3]/255.
yy,xx=np.mgrid[0:H,0:W].astype(np.float32)
im=np.zeros((H,W,3),np.float32);im[:]=np.array([176,168,150]);im+=((yy/H)*-50)[...,None]
cx=600
# hair behind
back=[(600,215),(760,250),(880,390),(925,600),(950,850),(1010,1080),(1045,1350),(1060,1640),(140,1640),(155,1350),(190,1080),(250,850),(275,600),(320,390),(440,250)]
bm=mask(back);im=over(im,layer(lambda c:(path(c,back),rgb(c,14,10,12),c.fill()),1.2))
def strands(n,gen,lo,hi,wid,al,m=None):
    def f(c):
        for _ in range(n):
            p=gen();t=R.random()**1.6;v=lo+(hi-lo)*t;rgb(c,*(v),al*(.4+.6*R.random()));c.set_line_width(wid*(.5+R.random()));path(c,p,False);c.stroke()
    l=layer(f,.7);return clip(l,m) if m is not None else l
dk=np.array([12,8,10.]);lt=np.array([78,48,46.])
def gback():
    s=1 if R.random()<.5 else -1;k=R.random();ph=R.random()*6.28;am=10+18*R.random();x0=cx+s*(10+60*k);P=[(x0,235+20*k)]
    for i in range(1,12):
        u=i/11;y=240+1400*u;x=cx+s*((150+190*k)*min(1,u*3.2)**.7+ (70+90*k)*u**1.5)+am*u*math.sin(u*11+ph*.5+k*3);P.append((x,y))
    return P
im=over(im,strands(1900,gback,dk,lt,3.0,.55,bm))
# clothes, neck
torso=[(600,1125),(720,1140),(900,1220),(1040,1310),(1120,1640),(80,1640),(160,1310),(300,1220),(480,1140)]
neckp=[(492,890),(708,890),(714,1070),(760,1150),(860,1220),(700,1370),(600,1420),(500,1370),(340,1220),(440,1150),(486,1050)]
im=over(im,layer(lambda c:(path(c,torso),rgb(c,24,112,118),c.fill()),1.5))
nm=mask(neckp);im=over(im,layer(lambda c:(path(c,neckp),rgb(c,186,128,98),c.fill()),1.5))
for b in(blob(600,1040,150,75,(92,46,34),.75,28),blob(480,1090,40,150,(110,58,42),.5,30),blob(725,1090,40,150,(110,58,42),.5,30),blob(600,1220,120,40,(228,170,136),.45,30)):im=over(im,clip(b,nm))
im=over(im,layer(lambda c:(c.set_line_width(5),rgb(c,120,66,48,.6),path(c,[(420,1208),(500,1242),(572,1262)],False),c.stroke(),path(c,[(780,1208),(700,1242),(628,1262)],False),c.stroke()),4))
# neckline trim and necklace
im=over(im,layer(lambda c:(c.set_line_width(20),rgb(c,214,168,84),path(c,[(338,1222),(505,1372),(600,1422),(695,1372),(862,1222)],False),c.stroke()),1))
def neckl(c):
    for t in np.linspace(-1,1,41):
        x=600+190*t;y=1285-90*t*t;c.arc(x,y,5.5,0,7);rgb(c,240,206,130);c.fill()
    c.arc(600,1302,13,0,7);rgb(c,200,40,52);c.fill()
im=over(im,layer(neckl,.8))
# ears
# face
fp=[(600,330),(712,350),(792,430),(822,560),(822,690),(800,810),(752,925),(682,1015),(600,1045),(518,1015),(448,925),(400,810),(378,690),(378,560),(408,430),(488,350)]
fm=mask(fp);im=over(im,layer(lambda c:(path(c,fp),rgb(c,214,158,124),c.fill()),1.2))
F=lambda b:clip(b,fm)
for b in(blob(382,720,70,330,(120,62,44),.62,46),blob(826,720,80,340,(104,52,38),.72,50),blob(600,1060,210,60,(130,70,50),.7,34),blob(600,345,240,55,(120,64,46),.5,36),
  blob(600,470,150,80,(246,200,166),.62,46),blob(495,735,72,52,(248,196,164),.55,30),blob(705,735,72,52,(246,190,158),.5,30),blob(480,790,75,50,(222,112,96),.34,34),blob(722,790,75,50,(222,112,96),.34,34),
  blob(600,965,52,34,(244,192,160),.5,18),blob(600,650,17,110,(252,212,182),.62,14),blob(600,772,26,20,(255,220,194),.7,10),
  blob(505,600,82,44,(132,74,58),.55,22),blob(695,600,82,44,(132,74,58),.55,22),blob(560,690,16,80,(150,88,66),.42,14),blob(642,690,16,80,(142,82,62),.5,14),
  blob(600,812,54,10,(112,56,44),.62,8),blob(556,785,14,20,(136,74,58),.5,8),blob(646,785,14,20,(130,70,54),.55,8),blob(600,842,12,20,(160,96,76),.4,8),blob(600,928,62,10,(132,72,58),.5,10),
  blob(470,850,10,56,(140,78,62),.45,10,.42),blob(732,850,10,56,(136,74,60),.5,10,-.42)):im=over(im,F(b))
im=over(im,layer(lambda c:(rgb(c,64,28,24,.9),c.save(),c.translate(577,803),c.scale(12,6),c.arc(0,0,1,0,7),c.fill(),c.restore(),c.save(),c.translate(624,803),c.scale(12,6),c.arc(0,0,1,0,7),c.fill(),c.restore()),1.6))
# eyes
for s in(-1,1):
    X=lambda u:cx+s*(103+u) # u>0 is the outer side
    ep=[(X(-52),668),(X(-26),640),(X(4),630),(X(34),640),(X(58),658),(X(32),678),(X(2),686),(X(-28),681)]
    em=mask(ep);im=over(im,layer(lambda c:(path(c,ep),rgb(c,240,232,226),c.fill()),1));E=lambda b:clip(b,em)
    ix=X(0)+3
    im=over(im,E(layer(lambda c:(c.arc(ix,656,30,0,7),rgb(c,44,22,14),c.fill()),1.2)))
    def iris(c):
        for a in np.linspace(0,6.28,90):
            rgb(c,*(np.array([150,86,40])*(.6+.6*R.random())),.8);c.set_line_width(1.6);c.move_to(ix+12*math.cos(a),656+12*math.sin(a));c.line_to(ix+27*math.cos(a),656+27*math.sin(a));c.stroke()
        c.arc(ix,656,13,0,7);rgb(c,8,5,6);c.fill()
    im=over(im,E(layer(iris,.7)));im=over(im,E(blob(X(3),632,62,13,(50,26,22),.7,6)))
    im=over(im,layer(lambda c:(rgb(c,255,255,255),c.arc(ix-10,645,7.5,0,7),c.fill(),rgb(c,255,255,255,.6),c.arc(ix+11,667,4,0,7),c.fill()),.7))
    def lash(c):
        rgb(c,18,9,10);c.set_line_width(9);path(c,[(X(-54),670),(X(-26),640),(X(4),629),(X(34),639),(X(62),657),(X(74),647)],False);c.stroke()
        for u in np.linspace(-20,62,18):
            y=640-(1-((u-6)/48)**2)*11 if abs(u-6)<48 else 645;c.set_line_width(3);c.move_to(X(u),y);c.curve_to(X(u+3),y-9,X(u+7),y-15,X(u+10+u*.12),y-19);c.stroke()
        c.set_line_width(3);rgb(c,70,34,30,.8);path(c,[(X(58),660),(X(32),679),(X(2),687),(X(-28),682)],False);c.stroke()
        c.set_line_width(4);rgb(c,96,48,38,.8);path(c,[(X(-46),640),(X(-20),617),(X(8),608),(X(40),617),(X(66),636)],False);c.stroke()
    im=over(im,layer(lash,.9))
    def brow(c):
        for _ in range(330):
            t=R.random();u=-62+150*t;y=560-34*math.sin(min(1,t*1.18)*2.2)+ (18*t*t*t*2)+(R.random()-.5)*(24-15*t);rgb(c,34,19,17,.75);c.set_line_width(2.6);c.move_to(X(u),y+5);c.line_to(X(u+13+8*t),y-7+13*t);c.stroke()
    im=over(im,layer(brow,.8))
# mouth: an open smile
lip=[(494,872),(546,862),(582,851),(600,857),(618,851),(654,862),(706,872),(664,912),(600,930),(536,912)]
im=over(im,layer(lambda c:(path(c,lip),rgb(c,176,42,58),c.fill()),1.5));lm=mask(lip)
teeth=[(520,874),(600,871),(680,874),(646,896),(600,903),(554,896)]
im=over(im,layer(lambda c:(path(c,teeth),rgb(c,246,240,234),c.fill()),1.2))
im=over(im,layer(lambda c:([ (rgb(c,190,176,170,.7),c.set_line_width(1.6),c.move_to(x,873),c.line_to(x,899-abs(x-600)*.12),c.stroke()) for x in(570,585,600.5,616,631)]),.6))
im=over(im,clip(blob(600,917,40,6,(244,150,150),.75,5),lm));im=over(im,clip(blob(600,936,90,10,(110,20,36),.5,6),lm))
im=over(im,layer(lambda c:(rgb(c,92,30,34,.9),c.set_line_width(4),path(c,[(488,868),(520,876),(554,898),(600,905),(646,898),(680,876),(712,868)],False),c.stroke()),1.3))
im=over(im,layer(lambda c:(c.arc(600,540,9,0,7),rgb(c,176,24,40),c.fill()),.8))
# hair in front: parted in the middle, falling past the cheeks
for s in(-1,1):
    X=lambda u:cx+s*u
    fr=[(X(-6),236),(X(120),252),(X(235),340),(X(292),520),(X(318),760),(X(352),1010),(X(420),1290),(X(440),1640),(X(215),1640),(X(232),1330),(X(236),1100),(X(214),900),(X(224),700),(X(206),540),(X(140),420),(X(48),350),(X(-2),322)]
    m=mask(fr);im=over(im,layer(lambda c:(path(c,fr),rgb(c,60,28,24,.55),c.fill()),16),.7);im=over(im,layer(lambda c:(path(c,fr),rgb(c,15,10,12),c.fill()),1.2))
    def gen():
        k=R.random();ph=R.random();P=[(X(-2+4*k),320-82*k)]
        inn=[(48,350),(140,420),(206,540),(224,700),(214,900),(236,1100),(232,1330),(215,1640)];o=[(120,252),(235,340),(292,520),(318,760),(352,1010),(420,1290),(440,1640),(446,1700)]
        for i,(a,b) in enumerate(zip(inn,o)):
            q=np.array(a)*(1-k)+np.array(b)*k;P.append((X(q[0]+9*math.sin(i*1.9+ph*2+k*7)*(i>2)),q[1]))
        return P
    im=over(im,strands(1000,gen,dk,lt,2.8,.6,m));im=over(im,strands(130,gen,np.array([84,54,50.]),np.array([176,132,122.]),2.2,.5,m))
    # soft shine across the crown and the lengths
    im=over(im,clip(blob(X(165),400,70,38,(190,150,144),.26,24,.75*s),m));im=over(im,clip(blob(X(300),1020,40,150,(170,126,120),.16,30,-.12*s),m))
    # earring
    im=over(im,layer(lambda c:(rgb(c,246,206,112),c.arc(X(214),868,9,0,7),c.fill(),path(c,[(X(214),884),(X(238),926),(X(190),926)]),c.fill(),[ (c.arc(X(192+j*11),940,4.5,0,7),c.fill()) for j in range(5)]),.8))
im=over(im,layer(lambda c:(rgb(c,176,122,98),c.set_line_width(8),path(c,[(600,238),(599,290),(600,340)],False),c.stroke()),2))
im=np.clip(im+R.normal(0,2.2,(H,W,1)),0,255).astype(np.uint8)
M=cv2.getRotationMatrix2D((600,1250),5.5,1.0);im=cv2.warpAffine(im,M,(W,H),flags=cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE)
cv2.imwrite('www/demo.jpg',im[60:1560],[cv2.IMWRITE_JPEG_QUALITY,86])   # cairo keeps blue first, as OpenCV does
