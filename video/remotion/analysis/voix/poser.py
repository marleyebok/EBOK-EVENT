import json, subprocess
FPS=30
# (début, fin) de chaque phrase dans la voix, d'après la transcription mot à mot
SEG={1:[(0,3.19),(3.37,7.55),(7.72,9.27),(9.42,12.09),(12.26,15.12),(15.29,19.59),(19.70,22.78),(22.86,27.26)],
2:[(0,3.92),(4.08,8.60),(8.81,10.98),(11.16,14.01),(14.13,20.52),(20.69,22.26),(22.41,29.03),(29.18,33.24),(33.45,35.90),(36.02,39.24)],
3:[(0,2.82),(3.00,9.33),(9.58,12.75),(12.92,18.20),(18.36,23.23),(23.41,26.02),(26.17,29.84),(30.12,33.37),(33.58,36.28),(36.43,39.74),(39.92,43.89)]}
# début des plans (en temps musicaux) et durée d'un temps
SLOT={1:(0.57145,[0.3,8,16,20,28,34,44,52],1132),2:(0.69231,[0.2,8,14,19,24,33,37,47,56,61],1495),3:(0.57145,[0.2,6,20,28,40,51,58,67,75,82,89],1714)}
out={}
for v in (1,2,3):
    T,starts,total=SLOT[v]; prev=-1; pl=[]
    for (a,b),s in zip(SEG[v],starts):
        at=max(s*T, prev+0.12)
        pl.append((at,a,b)); prev=at+(b-a)
    # piste voix : chaque phrase découpée (avec 40 ms de marge) puis posée à sa place
    inputs=[]; filt=[]
    for i,(at,a,b) in enumerate(pl):
        a0=max(0,a-0.04); b1=b+0.06
        filt.append(f"[0:a]atrim={a0}:{b1},asetpts=PTS-STARTPTS,afade=t=in:d=0.02,afade=t=out:st={b1-a0-0.04}:d=0.04,adelay={int(at*1000)}|{int(at*1000)}[s{i}]")
    filt.append("".join(f"[s{i}]" for i in range(len(pl)))+f"amix=inputs={len(pl)}:normalize=0,apad,atrim=0:{total/FPS},loudnorm=I=-16:TP=-1.5:LRA=7[out]")
    subprocess.run(['ffmpeg','-y','-v','error','-i',f'analysis/voix/v{v}-brut.mp3','-filter_complex',';'.join(filt),'-map','[out]','-ar','48000','-b:a','192k',f'public/voix/v{v}.mp3'],check=True)
    out[v]=[{'at':round(at*FPS),'to':round((at+(b-a))*FPS)+8} for at,a,b in pl]
    print('v',v,[(round(at,2),round(at+b-a,2)) for at,a,b in pl])
json.dump(out,open('src/insta/voix-timing.json','w'))
