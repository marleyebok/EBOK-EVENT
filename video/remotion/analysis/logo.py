import numpy as np, librosa
y, sr = librosa.load('analysis/nobgm.wav', sr=None)
t0=831/30
for d in range(-4,12):
    a=int((t0+d/30)*sr); b=int((t0+(d+1)/30)*sr); print(d, round(float(np.sqrt(np.mean(y[a:b]**2))),4))
