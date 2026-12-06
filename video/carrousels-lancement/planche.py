import sys,glob,os
from PIL import Image
D=os.path.dirname(os.path.abspath(__file__)); out=sys.argv[1] if len(sys.argv)>1 else D
for s in 'abc':
    fs=sorted(glob.glob(os.path.join(D,'png',s+'-*.png'))); w,h=432,540
    W=Image.new('RGB',(w*len(fs)+12*(len(fs)-1),h),'#d8d2c6')
    for k,f in enumerate(fs): W.paste(Image.open(f).convert('RGB').resize((w,h)),(k*(w+12),0))
    W.save(os.path.join(out,f'planche-{s}.png'))
