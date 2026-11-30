import React from 'react';
import { AbsoluteFill, Audio, Easing, Img, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';

/* ====================================================================
   Kit commun des 3 vidéos Instagram EBOK (série « lancement »).
   Charte = celle du site : encre #1C1A17, papier #F4F0E7, bordeaux
   #B32A3B ; titres Unbounded (fin + gras, comme « Partout où ça joue »),
   texte Archivo, étiquettes JetBrains Mono ; forme du logo (coins
   arrondis / carrés en diagonale) sur les cadres et étiquettes.
   ==================================================================== */
export const FPS = 30;
export const W = 1080;
export const H = 1920;

export const K = {
  ink: '#141210',
  ink2: '#1C1A17',
  ink3: '#2A2622',
  paper: '#F4F0E7',
  cream: '#FBF9F4',
  dim: '#A9A196',
  mute: '#6F675D',
  acc: '#B32A3B',
  accL: '#E0646F',
  green: '#3DBE7A',
};
export const FT = {
  title: 'Unbounded, sans-serif',
  body: 'Archivo, sans-serif',
  mono: 'JetBrainsMono, monospace',
};
/** Forme du logo EBOK : grands rayons haut-gauche / bas-droite. */
export const forme = (r: number) => `${r}px ${r * 0.16}px ${r}px ${r * 0.16}px`;

export const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;
export const EASE = {
  enter: Easing.bezier(0.16, 1, 0.3, 1),
  pop: Easing.bezier(0.2, 1.3, 0.3, 1),
  inOut: Easing.bezier(0.65, 0, 0.35, 1),
  push: Easing.bezier(0.55, 0, 0.7, 1),
  out: Easing.out(Easing.cubic),
};
export const ramp = (f: number, a: number, b: number, ease = EASE.out) => interpolate(f, [a, b], [0, 1], { ...clamp, easing: ease });
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/** Grille musicale : n temps → frame (l'arrondi se fait ici seulement). */
export const beats = (beatSec: number) => (n: number) => Math.round(n * beatSec * FPS);

export const Fonts: React.FC = () => (
  <style>{`
    @font-face { font-family: Unbounded; font-weight: 300; src: url(${staticFile('fonts/unbounded-latin-300-normal.woff2')}); }
    @font-face { font-family: Unbounded; font-weight: 600; src: url(${staticFile('fonts/unbounded-latin-600-normal.woff2')}); }
    @font-face { font-family: Unbounded; font-weight: 700 900; src: url(${staticFile('fonts/unbounded-latin-700-normal.woff2')}); }
    @font-face { font-family: Archivo; font-weight: 500; src: url(${staticFile('fonts/archivo-500.woff2')}); }
    @font-face { font-family: Archivo; font-weight: 600 700; src: url(${staticFile('fonts/archivo-700.woff2')}); }
    @font-face { font-family: Archivo; font-weight: 800; src: url(${staticFile('fonts/archivo-800.woff2')}); }
    @font-face { font-family: JetBrainsMono; font-weight: 400 700; src: url(${staticFile('fonts/jbm-700.woff2')}); }
  `}</style>
);

/* ------------------------------------------------------------------ */
/* Fond : encre + une seule lumière bordeaux qui respire derrière le sujet */
export const Backdrop: React.FC<{ glow?: number; cy?: number }> = ({ glow = 1, cy = 62 }) => (
  <AbsoluteFill style={{ background: K.ink }}>
    <AbsoluteFill style={{ background: `radial-gradient(1000px 1150px at 50% ${cy}%, rgba(179,42,59,${0.42 * glow}), rgba(179,42,59,0) 70%)` }} />
    <AbsoluteFill style={{ background: 'radial-gradient(1400px 900px at 50% -10%, rgba(244,240,231,0.06), rgba(244,240,231,0) 70%)' }} />
  </AbsoluteFill>
);

/* ------------------------------------------------------------------ */
/* Téléphone : captures réelles (390x844 CSS, @3x). Écran à k px vidéo
   par px CSS. Changement d'écran en fondu court ; zoom/translation dans
   l'écran (cadrage sur un détail) ; entrée par le bas. */
export const VIEW = { w: 390, h: 844 };
export const PH = { k: 1.62, x: (W - 390 * 1.62) / 2, y: 500 };
export type Screen = { src: string; from: number; scrollY?: number };
export type Cam = { at: number; dur?: number; z: number; fx: number; fy: number }; // fx/fy : point visé (px CSS)

const camAt = (f: number, cams: Cam[]) => {
  let z = 1, fx = VIEW.w / 2, fy = VIEW.h / 2;
  for (const c of cams) {
    const t = ramp(f, c.at, c.at + (c.dur ?? 16), EASE.inOut);
    if (t <= 0) break;
    z = lerp(z, c.z, t); fx = lerp(fx, c.fx, t); fy = lerp(fy, c.fy, t);
  }
  return { z, fx, fy };
};

export const Phone: React.FC<{
  screens: Screen[]; enter?: number; exit?: number; cams?: Cam[]; dim?: number; children?: React.ReactNode; y?: number; scale?: number;
}> = ({ screens, enter, exit, cams = [], dim = 0, children, y = PH.y, scale = 1 }) => {
  const f = useCurrentFrame();
  const k = PH.k * scale;
  const w = VIEW.w * k, h = VIEW.h * k;
  const x = (W - w) / 2;
  const inT = enter === undefined ? 1 : ramp(f, enter, enter + 16, EASE.enter);
  const outT = exit === undefined ? 0 : ramp(f, exit - 12, exit, EASE.inOut);
  const dy = (1 - inT) * 1100 + outT * 1100;
  const tilt = (1 - inT) * 12 - outT * 8;
  const { z, fx, fy } = camAt(f, cams);
  // le point visé glisse vers le centre de l'écran
  // le point visé vient au centre, sans jamais montrer le vide autour de la capture
  const cl = (v: number, lo: number) => Math.min(0, Math.max(lo, v));
  const txc = cl((VIEW.w / 2 - fx * z) * k, w - w * z), tyc = cl((VIEW.h / 2 - fy * z) * k, h - h * z);
  let cur = screens[0], prev: Screen | null = null;
  for (let i = 0; i < screens.length; i++) if (f >= screens[i].from) { prev = i > 0 ? screens[i - 1] : null; cur = screens[i]; }
  const fade = prev ? ramp(f, cur.from, cur.from + 6) : 1;
  const bezel = 12;
  const img = (s: Screen, o: number) => (
    <Img src={staticFile(`v5/${s.src}.png`)} style={{ position: 'absolute', left: 0, top: -(s.scrollY ?? 0) * k, width: w, opacity: o }} />
  );
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, transform: `translateY(${dy}px) perspective(1800px) rotateX(${tilt}deg)`, transformOrigin: '50% 100%' }}>
      <div style={{ position: 'absolute', inset: -bezel, borderRadius: 62, background: '#0B0A09', boxShadow: '0 50px 140px rgba(0,0,0,0.6), inset 0 0 0 2px rgba(255,255,255,0.10)' }} />
      <div style={{ position: 'absolute', inset: 0, borderRadius: 50, overflow: 'hidden', background: K.paper }}>
        <div style={{ position: 'absolute', left: 0, top: 0, width: w, height: h, transformOrigin: '0 0', transform: `translate(${txc}px, ${tyc}px) scale(${z})` }}>
          {prev && fade < 1 ? img(prev, 1) : null}
          {img(cur, fade)}
          {children}
        </div>
        {dim > 0 ? <AbsoluteFill style={{ background: `rgba(15,14,13,${dim})` }} /> : null}
      </div>
    </div>
  );
};
/** Rectangle d'une zone de l'écran (px CSS) → coordonnées vidéo, sans zoom. */
export const scr = (x: number, y: number) => ({ x: PH.x + x * PH.k, y: PH.y + y * PH.k });

/* ------------------------------------------------------------------ */
/* Cadre « forme du logo » qui s'allume autour d'une zone de l'écran
   (à poser en enfant de <Phone> : coordonnées CSS de la capture). */
export const Ring: React.FC<{ x: number; y: number; w: number; h: number; at: number; until?: number; r?: number }> = ({ x, y, w, h, at, until, r = 16 }) => {
  const f = useCurrentFrame();
  if (f < at || (until !== undefined && f > until + 8)) return null;
  const a = ramp(f, at, at + 10, EASE.pop);
  const o = until === undefined ? a : a * (1 - ramp(f, until, until + 8));
  const s = 1.08 - 0.08 * a;
  const k = PH.k;
  return (
    <div style={{ position: 'absolute', left: (x - 4) * k, top: (y - 4) * k, width: (w + 8) * k, height: (h + 8) * k, borderRadius: forme(r * k), border: `${3.2 * k}px solid ${K.acc}`, boxShadow: `0 0 0 ${6 * k}px rgba(179,42,59,0.18)`, opacity: o, transform: `scale(${s})` }} />
  );
};

/* Doigt : point qui touche l'écran (onde) — coordonnées CSS de la capture. */
export const Tap: React.FC<{ x: number; y: number; at: number }> = ({ x, y, at }) => {
  const f = useCurrentFrame();
  const t = f - at;
  if (t < -10 || t > 22) return null;
  const k = PH.k;
  const come = ramp(f, at - 10, at, EASE.enter);
  const press = t >= 0 && t < 5 ? 0.85 : 1;
  const ring = ramp(f, at, at + 16);
  const leave = ramp(f, at + 10, at + 22);
  return (
    <>
      <div style={{ position: 'absolute', left: x * k - 40 * ring * k, top: y * k - 40 * ring * k, width: 80 * ring * k, height: 80 * ring * k, borderRadius: '50%', border: `${2 * k}px solid rgba(255,255,255,${0.9 * (1 - ring)})` }} />
      <div style={{ position: 'absolute', left: x * k - 17 * k, top: y * k - 17 * k + (1 - come) * 60 * k, width: 34 * k, height: 34 * k, borderRadius: '50%', background: 'rgba(28,26,23,0.42)', border: `${2.5 * k}px solid rgba(255,255,255,0.95)`, boxShadow: '0 6px 18px rgba(0,0,0,0.35)', opacity: come * (1 - leave), transform: `scale(${press})` }} />
    </>
  );
};

/* ------------------------------------------------------------------ */
/* Élément détaché de l'écran : il quitte sa place réelle, grossit et
   flotte devant le téléphone avec une ombre, puis revient (ou reste). */
export const Lift: React.FC<{ img: string; r: { x: number; y: number; w: number; h: number }; at: number; back?: number; to: { cx: number; cy: number; w: number }; radius?: number; rot?: number }> = ({ img, r, at, back, to, radius = 18, rot = 0 }) => {
  const f = useCurrentFrame();
  if (f < at) return null;
  const rise = ramp(f, at, at + 14, EASE.pop);
  const ret = back === undefined ? 0 : ramp(f, back, back + 14, EASE.inOut);
  if (back !== undefined && f > back + 14) return null;
  const p = rise * (1 - ret);
  const o = scr(r.x + r.w / 2, r.y + r.h / 2);
  const cx = lerp(o.x, to.cx, p), cy = lerp(o.y, to.cy, p);
  const w = lerp(r.w * PH.k, to.w, p), h = w * (r.h / r.w);
  const bob = Math.sin(((f - at) / 46) * Math.PI * 2) * 7 * p;
  return (
    <div style={{ position: 'absolute', left: cx - w / 2, top: cy - h / 2 + bob, width: w, height: h, transform: `rotate(${rot * p}deg)` }}>
      <div style={{ position: 'absolute', inset: 0, borderRadius: forme(radius * (w / (r.w * PH.k)) * 1.2), overflow: 'hidden', background: K.cream, boxShadow: `0 ${18 * p}px ${30 * p}px rgba(0,0,0,${0.3 * p}), 0 ${60 * p}px ${130 * p}px rgba(0,0,0,${0.45 * p})` }}>
        <Img src={staticFile(`v5/${img}.png`)} style={{ width: '100%', height: '100%', display: 'block' }} />
      </div>
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* Titre façon accueil du site : partie fine + mot fort en bordeaux.
   Les mots montent d'un masque, un par un. */
export type Seg = { t: string; b?: boolean; acc?: boolean };
export const Title: React.FC<{ at: number; until?: number; lines: Seg[][]; y?: number; size?: number; kicker?: string; align?: 'center' | 'left'; color?: string }> = ({ at, until, lines, y = 150, size = 84, kicker, align = 'center', color = K.paper }) => {
  const f = useCurrentFrame();
  if (f < at - 2) return null;
  const out = until === undefined ? 0 : ramp(f, until - 8, until, EASE.inOut);
  if (out >= 1) return null;
  let wi = 0;
  return (
    <div style={{ position: 'absolute', left: 70, width: W - 140, top: y, textAlign: align, opacity: 1 - out, transform: `translateY(${-out * 30}px)`, filter: `blur(${out * 8}px)` }}>
      {kicker ? (
        <div style={{ display: 'inline-block', marginBottom: 26, fontFamily: FT.mono, fontWeight: 700, fontSize: 30, letterSpacing: 3, color: K.paper, background: K.acc, padding: '8px 18px', borderRadius: forme(14), opacity: ramp(f, at, at + 8), transform: `translateY(${(1 - ramp(f, at, at + 12, EASE.enter)) * 20}px)` }}>{kicker}</div>
      ) : null}
      {lines.map((segs, li) => (
        <div key={li} style={{ fontFamily: FT.title, fontSize: size, lineHeight: 1.12, letterSpacing: '-0.025em', color }}>
          {segs.map((s, si) => s.t.split(' ').filter(Boolean).map((w, k) => {
            const i = wi++;
            const t = ramp(f, at + 3 + i * 3, at + 17 + i * 3, EASE.enter);
            return (
              <span key={`${si}-${k}`} style={{ display: 'inline-block', overflow: 'hidden', verticalAlign: 'top', paddingBottom: size * 0.12, marginRight: size * 0.26 }}>
                <span style={{ display: 'inline-block', transform: `translateY(${(1 - t) * 110}%)`, fontWeight: s.b ? 700 : 300, color: s.acc ? K.accL : undefined }}>{w}</span>
              </span>
            );
          }))}
        </div>
      ))}
    </div>
  );
};

/* Mot tamponné sur le temps : 1.2 → 0.97 → 1, léger penché. */
export const Stomp: React.FC<{ text: string; at: number; until: number; size?: number; y?: number; rot?: number; color?: string; bg?: string }> = ({ text, at, until, size = 150, y = 860, rot = -2, color = K.paper, bg }) => {
  const f = useCurrentFrame();
  if (f < at || f >= until) return null;
  const t = f - at;
  const s = t < 4 ? interpolate(t, [0, 4], [1.22, 0.97], { ...clamp, easing: EASE.out }) : interpolate(t, [4, 7], [0.97, 1], clamp);
  return (
    <div style={{ position: 'absolute', left: 0, width: W, top: y, textAlign: 'center' }}>
      <span style={{ display: 'inline-block', fontFamily: FT.title, fontWeight: 700, fontSize: size, lineHeight: 1, letterSpacing: '-0.03em', color, background: bg, padding: bg ? '18px 34px 22px' : 0, borderRadius: bg ? forme(40) : 0, transform: `scale(${s}) rotate(${rot}deg)`, textShadow: bg ? 'none' : '0 10px 50px rgba(0,0,0,0.65)' }}>{text}</span>
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* Logo EBOK qui tombe et s'écrase (pop + onde), puis tient. */
export const LogoSlam: React.FC<{ at: number; until?: number; y?: number; w?: number; sub?: string }> = ({ at, until, y = 760, w = 640, sub }) => {
  const f = useCurrentFrame();
  if (f < at) return null;
  const out = until === undefined ? 0 : ramp(f, until - 8, until, EASE.inOut);
  if (out >= 1) return null;
  const t = f - at;
  const s = t < 6 ? interpolate(t, [0, 6], [2.4, 0.94], { ...clamp, easing: EASE.push }) : interpolate(t, [6, 12], [0.94, 1], { ...clamp, easing: EASE.out });
  const o = ramp(f, at, at + 3);
  const wave = ramp(f, at + 5, at + 30);
  const h = w * (380 / 847);
  return (
    <div style={{ position: 'absolute', left: 0, width: W, top: y, textAlign: 'center', opacity: 1 - out }}>
      <div style={{ position: 'absolute', left: W / 2 - w * 0.8 * (0.6 + wave), top: h / 2 - w * 0.8 * (0.6 + wave), width: w * 1.6 * (0.6 + wave), height: w * 1.6 * (0.6 + wave), borderRadius: '50%', border: `4px solid rgba(224,100,111,${0.7 * (1 - wave)})` }} />
      <Img src={staticFile('v5/logo-ebok.png')} style={{ width: w, height: h, opacity: o, transform: `scale(${s})`, filter: 'drop-shadow(0 30px 70px rgba(0,0,0,0.55))' }} />
      {sub ? <div style={{ marginTop: 40, fontFamily: FT.title, fontWeight: 300, fontSize: 54, letterSpacing: '-0.02em', color: K.paper, opacity: ramp(f, at + 10, at + 22), transform: `translateY(${(1 - ramp(f, at + 10, at + 24, EASE.enter)) * 24}px)` }}>{sub}</div> : null}
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* Affiches qui se distribuent (deck-deal) : chaque carte part de sous
   l'écran et file vers sa place, légère rotation, dépassement à l'arrivée. */
export type Card = { src: string; x: number; y: number; w: number; rot: number; at: number };
export const PosterDeal: React.FC<{ cards: Card[]; out?: number; blur?: number }> = ({ cards, out, blur = 0 }) => {
  const f = useCurrentFrame();
  const o = out === undefined ? 1 : 1 - ramp(f, out - 10, out, EASE.inOut);
  return (
    <AbsoluteFill style={{ opacity: o, filter: blur ? `blur(${blur}px)` : undefined }}>
      {cards.map((c, i) => {
        if (f < c.at) return null;
        const t = ramp(f, c.at, c.at + 13, EASE.pop);
        const x = lerp(W / 2, c.x, t), y = lerp(H + 300, c.y, t);
        const r = lerp(c.rot * 3 + (i % 2 ? 25 : -25), c.rot, t);
        return (
          <div key={i} style={{ position: 'absolute', left: x - c.w / 2, top: y - c.w * 0.65, width: c.w, height: c.w * 1.3, transform: `rotate(${r}deg)`, borderRadius: forme(26), overflow: 'hidden', boxShadow: '0 30px 80px rgba(0,0,0,0.55)', background: K.ink3 }}>
            <Img src={staticFile(`v5/aff/${c.src}.jpg`)} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ */
/* Fin de vidéo : logo, signature, adresse du site et compte Instagram. */
export const Outro: React.FC<{ at: number; line?: Seg[]; cta?: string }> = ({ at, line = [{ t: 'Partout où' }, { t: 'ça joue', b: true, acc: true }], cta = 'ebok.fr' }) => {
  const f = useCurrentFrame();
  if (f < at) return null;
  const pill = ramp(f, at + 24, at + 38, EASE.pop);
  return (
    <>
      <LogoSlam at={at} y={560} w={600} />
      <Title at={at + 10} y={940} size={76} lines={[line]} />
      <div style={{ position: 'absolute', left: 0, width: W, top: 1130, textAlign: 'center' }}>
        <span style={{ display: 'inline-block', fontFamily: FT.title, fontWeight: 600, fontSize: 64, letterSpacing: '-0.02em', color: K.paper, background: K.acc, padding: '20px 46px 26px', borderRadius: forme(44), transform: `scale(${0.7 + 0.3 * pill})`, opacity: pill, boxShadow: '0 24px 60px rgba(179,42,59,0.45)' }}>{cta}</span>
        <div style={{ marginTop: 36, display: 'inline-flex', alignItems: 'center', gap: 16, fontFamily: FT.body, fontWeight: 700, fontSize: 42, color: K.paper, opacity: ramp(f, at + 34, at + 46), transform: `translateY(${(1 - ramp(f, at + 34, at + 48, EASE.enter)) * 16}px)` }}>
          {/* picto Instagram au trait (appareil photo arrondi) */}
          <svg width={52} height={52} viewBox="0 0 24 24" fill="none" stroke={K.paper} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
            <rect x="3" y="3" width="18" height="18" rx="5.2" />
            <circle cx="12" cy="12" r="4.1" />
            <circle cx="17.4" cy="6.6" r="0.9" fill={K.paper} stroke="none" />
          </svg>
          ebok.fr
        </div>
      </div>
    </>
  );
};

/* ------------------------------------------------------------------ */
/* Sous-titres de la voix off (version avec voix) : bas de l'écran, au-
   dessus de la zone couverte par l'interface Instagram. */
export type VoLine = { at: number; text: string; to: number };
export const Subs: React.FC<{ lines: VoLine[] }> = ({ lines }) => {
  const f = useCurrentFrame();
  const l = lines.find((x) => f >= x.at && f < x.to);
  if (!l) return null;
  const o = ramp(f, l.at, l.at + 5) * (1 - ramp(f, l.to - 5, l.to));
  return (
    <div style={{ position: 'absolute', left: 90, width: W - 180, top: 1490, textAlign: 'center', opacity: o }}>
      <span style={{ fontFamily: FT.body, fontWeight: 700, fontSize: 40, lineHeight: 1.32, color: K.paper, background: 'rgba(20,18,16,0.82)', padding: '6px 16px', borderRadius: forme(14), boxDecorationBreak: 'clone', WebkitBoxDecorationBreak: 'clone' }}>{l.text}</span>
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* Son : musique (coupable par la prop bgm), voix off (prop voix), bruitages. */
export type Sfx = { from: number; src: string; volume: number; dur?: number };
export const Sound: React.FC<{ bgm: boolean; music: string; startFrom: number; total: number; musicVol: number; sfx: Sfx[]; voix?: boolean; voiceFile?: string; duck?: (f: number) => number }> = ({ bgm, music, startFrom, total, musicVol, sfx, voix, voiceFile, duck }) => (
  <>
    {bgm ? <Audio src={staticFile(`audio/${music}.mp3`)} startFrom={startFrom} volume={(fr) => musicVol * (duck ? duck(fr) : 1) * interpolate(fr, [0, 6, total - 45, total], [0, 1, 1, 0], clamp)} /> : null}
    {voix && voiceFile ? <Audio src={staticFile(voiceFile)} volume={1} /> : null}
    {sfx.map((s, i) => (
      <Sequence key={i} from={s.from} durationInFrames={s.dur ?? 60}>
        <Audio src={staticFile(`audio/${s.src}.mp3`)} volume={s.volume} />
      </Sequence>
    ))}
  </>
);

/* Pastille (chips de bricolage, étiquettes) */
export const Chip: React.FC<{ text: string; at: number; x: number; y: number; rot?: number; until?: number; strike?: number; size?: number; icon?: React.ReactNode }> = ({ text, at, x, y, rot = 0, until, strike, size = 46, icon }) => {
  const f = useCurrentFrame();
  if (f < at) return null;
  const a = ramp(f, at, at + 12, EASE.pop);
  const out = until === undefined ? 0 : ramp(f, until - 8, until, EASE.inOut);
  if (out >= 1) return null;
  const st = strike === undefined ? 0 : ramp(f, strike, strike + 7, EASE.out);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) rotate(${rot}deg) scale(${(0.6 + 0.4 * a) * (1 - out * 0.3)})`, opacity: a * (1 - out) }}>
      <div style={{ position: 'relative', display: 'inline-flex', alignItems: 'center', gap: size * 0.4, padding: `${size * 0.42}px ${size * 0.8}px`, borderRadius: forme(size * 0.9), background: st > 0.5 ? K.ink3 : K.cream, color: st > 0.5 ? K.mute : K.ink2, fontFamily: FT.body, fontWeight: 700, fontSize: size, whiteSpace: 'nowrap', boxShadow: '0 20px 50px rgba(0,0,0,0.45)' }}>
        {icon}{text}
        {strike !== undefined ? <div style={{ position: 'absolute', left: '4%', top: '50%', height: size * 0.14, width: `${92 * st}%`, background: K.accL, borderRadius: 6, transform: 'rotate(-4deg)' }} /> : null}
      </div>
    </div>
  );
};
