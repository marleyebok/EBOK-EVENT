import json, numpy as np, librosa
from scipy.signal import butter, sosfilt
y, sr = librosa.load("public/audio/tonight.mp3", sr=None, mono=True)
dur = len(y)/sr
yp = librosa.effects.hpss(y)[1]
tempo, beats = librosa.beat.beat_track(y=yp, sr=sr, tightness=400, units="time")
def fit(b):
    i = np.arange(len(b)); A = np.vstack([i, np.ones_like(i)]).T
    (T, t0), *_ = np.linalg.lstsq(A, b, rcond=None); return T, t0, np.abs(b-(t0+i*T)).max()
T, t0, res = fit(beats)
print(f"dur={dur:.2f}s tempo={float(np.atleast_1d(tempo)[0]):.2f} fitBPM={60/T:.2f} t0={t0:.4f} T={T:.5f} res={res*1000:.0f}ms n={len(beats)}")
def band_env(lo, hi):
    sos = butter(4, [lo, hi], btype="band", fs=sr, output="sos")
    env = librosa.onset.onset_strength(y=sosfilt(sos, yp), sr=sr); return env, librosa.times_like(env, sr=sr)
on_env = librosa.onset.onset_strength(y=yp, sr=sr); on_t = librosa.times_like(on_env, sr=sr)
onsets = librosa.onset.onset_detect(onset_envelope=on_env, sr=sr, units="time")
def score(TT, tt0):
    n = int((min(dur,40)-tt0)/TT); g = tt0+np.arange(n)*TT
    d = np.array([np.min(np.abs(onsets-x)) for x in g]); return (d<0.035).mean(), d[d<0.035].mean()*1000
for k,(TT,tt0) in {"0.5x":(2*T,t0),"1x":(T,t0),"2x":(T/2,t0)}.items(): print(k, "match=%.2f mean=%.1fms"%score(TT,tt0))
kick, kt = band_env(40,160); snare, st = band_env(150,500)
rms = librosa.feature.rms(y=y)[0]; rt = librosa.times_like(rms, sr=sr)
rows=[]
for n in range(int((dur-t0)/T)):
    t=t0+n*T; rows.append((n, round(t,3), float(kick[np.argmin(abs(kt-t))]), float(snare[np.argmin(abs(st-t))]), float(rms[np.argmin(abs(rt-t))])))
for r in rows[:200:4]: print("b%-3d t=%6.2f kick=%5.2f snare=%5.2f rms=%.3f"%r)
json.dump({"bpm":60/T,"t0":t0,"T":T,"beats":beats.tolist(),"rows":rows}, open("analysis/beat_tonight.json","w"))
