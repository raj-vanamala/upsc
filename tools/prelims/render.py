import pymupdf as f,sys,os
src,out=sys.argv[1],sys.argv[2]
d=f.open(src)
for i in range(d.page_count):
    p=d[i]; r=p.rect; w=r.width
    for side,clip in (('L',f.Rect(0,0,w/2+2,r.height)),('R',f.Rect(w/2-2,0,w,r.height))):
        fn=os.path.join(out,f'{i:03d}{side}.png')
        if not os.path.exists(fn): p.get_pixmap(dpi=200,clip=clip,colorspace=f.csGRAY).save(fn)
print('rendered',d.page_count)
