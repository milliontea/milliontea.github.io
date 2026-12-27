# Patch kapağı: konuşma balonu ve NEW rozeti. Yazıları aşağıdaki iki satırdan değiştir, sonra: python3 k.py && node k.js -> w.png (2560x1440), t.png (1200x1800)
import sys
# x,y sol üst; tw kuyruk ucu
def bal(x,y,w,h,uc,yazi,fs,taban,renk='#fff6e3',ink='#3a1512'):
    (ux,uy),(tx,ty)=uc,taban; import math
    a=math.atan2(uy-ty,ux-tx); g=min(w,h)*.2; dx,dy=-math.sin(a)*g,math.cos(a)*g
    r=h*.36; kutu=f'M{x+r} {y}H{x+w-r}Q{x+w} {y} {x+w} {y+r}V{y+h-r}Q{x+w} {y+h} {x+w-r} {y+h}H{x+r}Q{x} {y+h} {x} {y+h-r}V{y+r}Q{x} {y} {x+r} {y}Z'
    kuy=f'M{tx+dx} {ty+dy}Q{(tx+ux)/2+dx*.3} {(ty+uy)/2+dy*.3} {ux} {uy}Q{(tx+ux)/2-dx*.7} {(ty+uy)/2-dy*.7} {tx-dx} {ty-dy}Z'
    st=yazi.split('|'); lh=fs*.95; y0=y+h/2-(len(st)-1)*lh/2+fs*.36
    t=''.join(f'<text x="{x+w/2}" y="{y0+i*lh}" font-size="{fs}" fill="{ink}">{s}</text>' for i,s in enumerate(st))
    k=fs*.17
    return f'<g filter="url(#g)"><g stroke="#4a0f12" stroke-width="{k*2}" stroke-linejoin="round" fill="#4a0f12"><path d="{kutu}"/><path d="{kuy}"/></g></g><g fill="{renk}"><path d="{kutu}"/><path d="{kuy}"/></g>{t}'
def rozet(cx,cy,r,a='NEW!',b='VOICES'):
    import math; p=' '.join(f'{cx+math.sin(i*math.pi/18)*(r if i%2 else r*.88):.1f},{cy+math.cos(i*math.pi/18)*(r if i%2 else r*.88):.1f}' for i in range(36))
    return f'<g transform="rotate(-9 {cx} {cy})"><g filter="url(#g)"><polygon points="{p}" fill="#4a0f12" stroke="#4a0f12" stroke-width="{r*.12}" stroke-linejoin="round"/></g><polygon points="{p}" fill="#ffc94d"/><text x="{cx}" y="{cy-r*.02}" font-size="{r*.56}" fill="#a8240f">{a}</text><text x="{cx}" y="{cy+r*.42}" font-size="{r*(.42 if len(b)<8 else .265)}" fill="#3a1512">{b}</text></g>'
def sayfa(im,W,H,ic): return f'<!doctype html><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Baloo+2:wght@800&display=block"><style>*{{margin:0}}body{{width:{W}px;height:{H}px;background:url({im}) 0 0/100% 100%}}text{{font-family:"Baloo 2";font-weight:800;text-anchor:middle}}</style><svg width="{W}" height="{H}" viewBox="0 0 {W} {H}" style="display:block"><defs><filter id="g" x="-20%" y="-20%" width="140%" height="150%"><feDropShadow dx="0" dy="5" stdDeviation="6" flood-color="#1c0504" flood-opacity=".45"/></filter></defs>{ic}</svg>'
open('w.html','w').write(sayfa('genis.jpg',1280,720,bal(34,52,350,142,(352,262),'We’ll have|300 teas!',62,(270,180))+bal(738,168,186,92,(706,146),'Coming,|my friend!',36,(775,205),'#a8240f','#fff6e3')+bal(850,22,396,124,(976,204),'500 teas|for my shop!',52,(1010,125))+rozet(1158,585,108,'NEW!','AUTO MODE')))
open('t.html','w').write(sayfa('uzun.jpg',480,720,bal(14,22,168,76,(206,100),'Coming,|my friend!',33,(140,70),'#a8240f','#fff6e3')+bal(292,196,180,92,(432,312),'300 teas|over here!',35,(400,270))+rozet(412,642,62,'NEW!','AUTO MODE')))
