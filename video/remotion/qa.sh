#!/bin/bash
# Rend des images fixes aux frames données et les assemble en planche.
# Usage : bash qa.sh <PromoVertical|PromoPaysage> <suffixe> <frames...>
cd "$(dirname "$0")"
COMP="$1"; TAG="$2"; shift 2
mkdir -p out/qa/$TAG
for fr in "$@"; do
  npx remotion still src/index.tsx "$COMP" "out/qa/$TAG/f$(printf %04d $fr).png" --frame=$fr --scale=0.5 >/dev/null 2>&1 &
  while [ "$(jobs -r | wc -l)" -ge 2 ]; do wait -n; done
done
wait
python3 - "$TAG" <<'EOF'
import sys, glob
from PIL import Image, ImageDraw
tag = sys.argv[1]
fs = sorted(glob.glob(f'out/qa/{tag}/f*.png'))
ims = [Image.open(f) for f in fs]
w, h = ims[0].size
s = 0.5 if h > w else 0.4
tw, th = int(w * s), int(h * s)
cols = 6 if h > w else 4
rows = (len(ims) + cols - 1) // cols
sheet = Image.new('RGB', (tw * cols, (th + 24) * rows), 'white')
d = ImageDraw.Draw(sheet)
for i, (f, im) in enumerate(zip(fs, ims)):
    x, y = (i % cols) * tw, (i // cols) * (th + 24)
    sheet.paste(im.convert('RGB').resize((tw, th)), (x, y + 24))
    d.text((x + 6, y + 4), f.split('/')[-1], fill='black')
sheet.save(f'out/qa/sheet-{tag}.png')
print(f'out/qa/sheet-{tag}.png', len(ims))
EOF
