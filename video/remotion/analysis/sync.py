import numpy as np, librosa
y, sr = librosa.load('analysis/nobgm.wav', sr=None)
T=0.69231; bf=lambda n: round(n*T*30)
def onset_near(t, win=0.12):
    a=int((t-win)*sr); b=int((t+win)*sr); seg=np.abs(y[a:b])
    env=np.convolve(seg, np.ones(48)/48, 'same'); thr=0.2*env.max()
    return (a+np.argmax(env>thr))/sr
for name,fr in [('choc1',bf(5)),('zoom',bf(17)),('choc2',bf(23)),('present',bf(30)),('logo',bf(40))]:
    t=fr/30; o=onset_near(t); print(f"{name:8s} attendu {t:6.3f}s  mesuré {o:6.3f}s  écart {(o-t)*30:+.2f} f")
# musique : écart des attaques de batterie aux temps
z, _ = librosa.load('analysis/full.wav', sr=None)
yp = librosa.effects.hpss(z)[1]
on = librosa.onset.onset_detect(y=yp, sr=sr, units='time', backtrack=False)
errs=[]
for n in range(0,43):
    t=n*T; d=on-t; k=np.argmin(np.abs(d))
    if abs(d[k])<0.08: errs.append(d[k]*30)
print("temps musicaux trouvés:", len(errs), "écart moyen %+.2f f, max %.2f f" % (np.mean(errs), np.max(np.abs(errs))))
