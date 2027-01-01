import React from 'react';
import { useCurrentFrame } from 'remotion';
import { EASE, FPS, ramp } from './kit';
import { Mot } from './sous-titres-v3';

/* Sous-titres incrustés, calés mot à mot sur la voix :
   une pastille encre, le mot prononcé surligné en bordeaux.
   Chaque groupe a son décalage `dt` (temps voix → temps vidéo), ce qui permet
   de les réutiliser sur un montage court où la voix est redécoupée. */
const BX = '#9B1C2B';

export const SousTitres: React.FC<{ groupes: { mots: Mot[]; dt: number }[]; y?: number | ((t: number) => number | null); size?: number }> = ({ groupes, y = 1400, size = 58 }) => {
  const f = useCurrentFrame();
  const t = f / FPS;
  let actif = -1;
  groupes.forEach((g, i) => {
    const debut = g.mots[0][1] + g.dt - 0.08;
    const suivant = groupes[i + 1] ? groupes[i + 1].mots[0][1] + groupes[i + 1].dt - 0.08 : Infinity;
    const fin = Math.min(suivant, g.mots[g.mots.length - 1][2] + g.dt + 0.7);
    if (t >= debut && t < fin) actif = i;
  });
  if (actif < 0) return null;
  const top = typeof y === 'function' ? y(t) : y;
  if (top === null) return null;
  const g = groupes[actif];
  const f0 = Math.round((g.mots[0][1] + g.dt - 0.08) * FPS);
  const pop = ramp(f, f0, f0 + 5, EASE.pop);
  return (
    <div style={{ position: 'absolute', left: 60, right: 60, top, display: 'flex', justifyContent: 'center' }}>
      <div style={{ maxWidth: 900, padding: '14px 26px 18px', borderRadius: 22, background: 'rgba(20,18,16,0.88)', boxShadow: '0 14px 34px rgba(0,0,0,0.28)', textAlign: 'center', lineHeight: 1.18, transform: `scale(${0.88 + 0.12 * pop})`, opacity: pop }}>
        {g.mots.map(([w, a, b], i) => {
          const on = t >= a + g.dt - 0.03 && t < (g.mots[i + 1] ? g.mots[i + 1][1] : b + 0.6) + g.dt - 0.03;
          const dit = t >= a + g.dt - 0.03;
          return (
            <span key={i} style={{ display: 'inline-block', margin: '2px 6px', padding: '0 10px 4px', borderRadius: 12, fontFamily: 'Archivo, sans-serif', fontWeight: 800, fontSize: size, color: dit ? '#FBF9F4' : 'rgba(251,249,244,0.5)', background: on ? BX : 'transparent' }}>{w}</span>
          );
        })}
      </div>
    </div>
  );
};
