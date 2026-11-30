import numpy as np, librosa, glob, os
for f in sorted(glob.glob('public/audio/*.mp3')):
    if 'bgm' in f: continue
    y, sr = librosa.load(f, sr=48000, duration=3)
    env=librosa.onset.onset_strength(y=y, sr=sr, hop_length=128); tt=librosa.times_like(env, sr=sr, hop_length=128)
    a=np.abs(y); pk=np.argmax(a)/sr
    print(f"{os.path.basename(f):28s} attaque {tt[np.argmax(env)]*30:5.2f} f   pic {pk*30:5.2f} f")
