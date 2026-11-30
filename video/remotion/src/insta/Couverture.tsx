import React from 'react';
import { AbsoluteFill, Img, staticFile } from 'remotion';
import { Backdrop, FT, Fonts, K, VIEW, forme } from './kit';

/* Couvertures des 3 Reels : tout le contenu utile tient dans la zone
   centrale 1080x1440 (recadrage 3:4 de la grille du profil). */
const DATA = [
  { n: '1/3', l1: 'Tout le basket', l2: 'au même endroit', screen: 'home' },
  { n: '2/3', l1: 'Trouve ton event', l2: 'en 30 secondes', screen: 'fiche' },
  { n: '3/3', l1: 'Organisateurs :', l2: 'tous tes outils', screen: 'orga-liste' },
];

export const Couverture: React.FC<{ n: number }> = ({ n }) => {
  const d = DATA[n - 1];
  const k = 1.18, w = VIEW.w * k, h = VIEW.h * k;
  return (
    <AbsoluteFill style={{ background: K.ink }}>
      <Fonts />
      <Backdrop cy={70} />
      <div style={{ position: 'absolute', left: 0, width: 1080, top: 290, textAlign: 'center' }}>
        <Img src={staticFile('v5/logo-ebok.png')} style={{ width: 250 }} />
        <div style={{ marginTop: 34, fontFamily: FT.title, fontWeight: 300, fontSize: 84, lineHeight: 1.1, letterSpacing: '-0.025em', color: K.paper }}>{d.l1}</div>
        <div style={{ fontFamily: FT.title, fontWeight: 700, fontSize: 84, lineHeight: 1.15, letterSpacing: '-0.025em', color: K.accL }}>{d.l2}</div>
      </div>
      <div style={{ position: 'absolute', left: (1080 - w) / 2, top: 790, width: w, height: h, transform: 'rotate(-4deg)' }}>
        <div style={{ position: 'absolute', inset: -11, borderRadius: 56, background: '#0B0A09', boxShadow: '0 50px 140px rgba(0,0,0,0.6)' }} />
        <div style={{ position: 'absolute', inset: 0, borderRadius: 45, overflow: 'hidden' }}>
          <Img src={staticFile(`v5/${d.screen}.png`)} style={{ width: w }} />
        </div>
      </div>
      <div style={{ position: 'absolute', right: 70, top: 300, fontFamily: FT.mono, fontWeight: 700, fontSize: 40, color: K.paper, background: K.acc, padding: '8px 18px', borderRadius: forme(16) }}>{d.n}</div>
    </AbsoluteFill>
  );
};
