import numpy as np, librosa
T=0.69231; bf=lambda n: round(n*T*30)
y, sr = librosa.load('analysis/nobgm3.wav', sr=None)
env=librosa.onset.onset_strength(y=y, sr=sr, hop_length=128); tt=librosa.times_like(env, sr=sr, hop_length=128)
for name,b in [('choc1',8),('zoom',26),('valider-doc',40.5),('choc2',42),('paiement',46),('present',56),('logo',69)]:
    t=bf(b)/30; m=(tt>t-0.06)&(tt<t+0.2); k=np.argmax(env*m); print(f"{name:12s} écart {(tt[k]-t)*30:+.2f} f")
z,_=librosa.load('analysis/full3.wav', sr=None); yp=librosa.effects.hpss(z)[1]
on=librosa.onset.onset_detect(y=yp, sr=sr, units='time'); errs=[]
for n in range(0,74):
    d=on-n*T; k=np.argmin(np.abs(d))
    if abs(d[k])<0.08: errs.append(d[k]*30)
print("musique : %d temps retrouvés, écart moyen %+.2f f, max %.2f f" % (len(errs), np.mean(errs), np.max(np.abs(errs))))
