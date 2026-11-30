import numpy as np, librosa
y, sr = librosa.load('analysis/nobgm.wav', sr=None)
T=0.69231; bf=lambda n: round(n*T*30)
hop=128
env=librosa.onset.onset_strength(y=y, sr=sr, hop_length=hop)
tt=librosa.times_like(env, sr=sr, hop_length=hop)
for name,fr in [('choc1',bf(5)),('zoom',bf(17)),('choc2',bf(23)),('valider',bf(26)),('present',bf(30)),('logo',bf(40))]:
    t=fr/30; m=(tt>t-0.06)&(tt<t+0.2); k=np.argmax(env*m); print(f"{name:8s} écart {(tt[k]-t)*30:+.2f} f")
