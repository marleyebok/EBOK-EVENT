import React from 'react';
import { AbsoluteFill, Audio, Img, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { BEAT_SEC, C, EASE, FPS, SOURCE_BEAT0, bf, clamp, lerp, ramp } from './lib';
import { LAG } from './PromoV3';

/* ====================================================================
   v4 — style « keynote » : fond noir, grande typographie, un message
   par plan, écrans en grand et immobiles, un seul geste par plan.
   4 parties : présentation · créer et diffuser · gérer · clôture.
   Minutage en temps musicaux (1 temps = 0,69 s).
   ==================================================================== */
const SONG_OFFSET_BEATS = 19;
const BGM_START_V4 = Math.round((SOURCE_BEAT0 + SONG_OFFSET_BEATS * BEAT_SEC) * FPS);
export const DURATION_V4 = bf(82);

const K = {
  bg: '#0A0A0B',
  white: '#F5F5F7',
  gray: '#8E8E93',
  dim: '#5A5A60',
  accent: '#E0435A',
  green: '#3DBE7A',
  tile: '#1C1C1E',
};
const FONT = 'Archivo, sans-serif';
const MONO = 'JetBrainsMono, monospace';
const W = 1080;
const tex = (n: string) => staticFile(`tex3/${n}.png`);
const v4 = (n: string) => staticFile(`v4/${n}.png`);

/* ---------- Apparition « keynote » : fondu + montée + flou ---------- */
const inOut = (f: number, from: number, to: number, enter = 16, exit = 10) => {
  const a = ramp(f, from, from + enter, EASE.enter);
  const b = to >= 99999 ? 0 : ramp(f, to - exit, to, EASE.inOut);
  return { a, b, o: a * (1 - b) };
};

type LineSpec = { t: React.ReactNode; size?: number; color?: string; weight?: number; mono?: boolean; gap?: number; pill?: boolean };
const Block: React.FC<{ from: number; to: number; y: number; lines: LineSpec[]; stagger?: number; align?: 'center' | 'left' }> = ({ from, to, y, lines, stagger = 5, align = 'center' }) => {
  const f = useCurrentFrame();
  if (f < from || f >= to) return null;
  return (
    <div style={{ position: 'absolute', left: 80, width: W - 160, top: y, textAlign: align }}>
      {lines.map((l, i) => {
        const { a, b } = inOut(f, from + i * stagger, to, 18, 10);
        const o = a * (1 - b);
        return (
          <div key={i} style={{
            fontFamily: l.mono ? MONO : FONT, fontWeight: l.weight ?? 800, fontSize: l.size ?? 100,
            lineHeight: 1.06, letterSpacing: l.mono ? 4 : '-0.022em', color: l.color ?? K.white,
            marginTop: i ? l.gap ?? 18 : 0, opacity: o,
            transform: `translateY(${(1 - a) * 34 - b * 16}px)`, filter: `blur(${(1 - a) * 14 + b * 8}px)`,
          }}>{l.pill ? <span style={{ display: 'inline-block', padding: '16px 34px', borderRadius: 99, background: 'rgba(18,18,20,0.88)', boxShadow: '0 16px 40px rgba(0,0,0,0.45), inset 0 0 0 1.5px rgba(255,255,255,0.08)' }}>{l.t}</span> : l.t}</div>
        );
      })}
    </div>
  );
};

/* ---------- Fond : noir profond, halo bordeaux qui respire ---------- */
const Backdrop: React.FC = () => {
  const f = useCurrentFrame();
  const x = 50 + Math.sin(f / 90) * 12;
  const y = -8 + Math.cos(f / 120) * 6;
  return (
    <AbsoluteFill style={{ background: K.bg }}>
      <AbsoluteFill style={{ background: `radial-gradient(1100px 900px at ${x}% ${y}%, rgba(94,20,32,0.55), rgba(94,20,32,0) 70%)` }} />
      <AbsoluteFill style={{ background: 'radial-gradient(900px 700px at 50% 112%, rgba(179,42,59,0.16), rgba(0,0,0,0) 70%)' }} />
    </AbsoluteFill>
  );
};

/* ---------- Téléphone : grand, net, cadré par le bas ---------- */
type Screen = { src: string; from: number; zoom?: { from: number; to: number; z: number; fx: number; fy: number } };
const PH_W = 720; // largeur écran
const PH_H = PH_W * (2532 / 1170);
const Phone: React.FC<{ screens: Screen[]; top: number; enter: number; dimFrom?: number[][]; exit: number }> = ({ screens, top, enter, dimFrom = [], exit }) => {
  const f = useCurrentFrame();
  if (f < enter || f >= exit + 14) return null;
  const e = ramp(f, enter, enter + 34, EASE.enter);
  const out = ramp(f, exit, exit + 14, EASE.inOut);
  let dim = 0;
  for (const [a, b] of dimFrom) dim = Math.max(dim, ramp(f, a, a + 14, EASE.inOut) * (1 - ramp(f, b - 4, b + 10, EASE.inOut)));
  const bez = 22;
  return (
    <div style={{
      position: 'absolute', left: (W - PH_W) / 2 - bez, top, width: PH_W + bez * 2, height: PH_H + bez * 2,
      transform: `perspective(2200px) translateY(${(1 - e) * 700 + out * 300}px) rotateX(${(1 - e) * 28}deg) scale(${1 - dim * 0.06})`,
      opacity: (0.2 + 0.8 * e) * (1 - out) * (1 - dim * 0.72), filter: dim > 0.01 ? `blur(${dim * 7}px)` : undefined,
      transformOrigin: '50% 0%',
    }}>
      <div style={{ position: 'absolute', inset: 0, borderRadius: 112, background: '#050505', boxShadow: '0 0 0 2px #2C2C2E, 0 60px 160px rgba(0,0,0,0.7)' }} />
      <div style={{ position: 'absolute', left: bez, top: bez, width: PH_W, height: PH_H, borderRadius: 92, overflow: 'hidden', background: '#F4F0E7' }}>
        {screens.map((s, i) => {
          const next = screens[i + 1];
          if (f < s.from - 12 && i > 0) return null;
          if (next && f >= next.from + 12) return null;
          const o = i === 0 ? 1 : ramp(f, s.from - 12, s.from + 4, EASE.inOut);
          let z = 1, fx = 0.5, fy = 0.4;
          if (s.zoom) { const k = ramp(f, s.zoom.from, s.zoom.to, EASE.inOut); z = lerp(1, s.zoom.z, k); fx = s.zoom.fx; fy = s.zoom.fy; }
          return (
            <div key={i} style={{ position: 'absolute', inset: 0, opacity: o }}>
              <Img src={tex(s.src)} style={{ width: '100%', display: 'block', transform: `scale(${z})`, transformOrigin: `${fx * 100}% ${fy * 100}%` }} />
            </div>
          );
        })}
      </div>
      {/* île dynamique */}
      <div style={{ position: 'absolute', left: '50%', top: bez + 24, width: 190, height: 54, marginLeft: -95, borderRadius: 30, background: '#000' }} />
    </div>
  );
};

/* ---------- Carte détachée (détail de l'écran, en très grand) ---------- */
type Tap = { at: number; fx: number; fy: number };
const Card: React.FC<{ src: string; from: number; to: number; y: number; w?: number; swap?: { src: string; at: number }; taps?: Tap[]; glowAt?: number }> = ({ src, from, to, y, w = 940, swap, taps = [], glowAt }) => {
  const f = useCurrentFrame();
  if (f < from || f >= to) return null;
  const { a, b } = inOut(f, from, to, 22, 12);
  const sw = swap ? ramp(f, swap.at, swap.at + 8, EASE.inOut) : 0;
  const glow = glowAt !== undefined ? ramp(f, glowAt, glowAt + 10) * (1 - 0.55 * ramp(f, glowAt + 10, glowAt + 40)) : 0;
  const pulse = glowAt !== undefined ? ramp(f, glowAt, glowAt + 6, EASE.out) * (1 - ramp(f, glowAt + 6, glowAt + 20, EASE.inOut)) : 0;
  return (
    <div style={{
      position: 'absolute', left: (W - w) / 2, top: y, width: w, opacity: a * (1 - b),
      transform: `translateY(${(1 - a) * 90 - b * 30}px) scale(${(0.9 + 0.1 * a) * (1 + pulse * 0.025)})`,
    }}>
      <div style={{
        position: 'relative', borderRadius: 40, overflow: 'hidden', background: '#F4F0E7',
        boxShadow: `0 50px 140px rgba(0,0,0,0.65), 0 0 0 ${glow * 6}px rgba(61,190,122,${0.9 * glow}), 0 0 ${glow * 90}px rgba(61,190,122,${0.55 * glow})`,
      }}>
        <Img src={v4(src)} style={{ width: '100%', display: 'block', opacity: 1 - sw }} />
        {swap ? <Img src={v4(swap.src)} style={{ position: 'absolute', left: 0, top: '50%', width: '100%', transform: 'translateY(-50%)', opacity: sw }} /> : null}
      </div>
      {taps.map((t, i) => {
        const k = f - t.at;
        if (k < -8 || k > 18) return null;
        const press = k < 0 ? ramp(f, t.at - 8, t.at, EASE.out) : 1 - ramp(f, t.at + 4, t.at + 18);
        const ring = ramp(f, t.at, t.at + 16, EASE.out);
        return (
          <div key={i} style={{ position: 'absolute', left: `${t.fx * 100}%`, top: `${t.fy * 100}%` }}>
            <div style={{ position: 'absolute', width: 84, height: 84, left: -42, top: -42, borderRadius: 99, background: 'rgba(255,255,255,0.55)', border: '3px solid rgba(255,255,255,0.95)', opacity: press, transform: `scale(${k < 0 ? 1.15 : 0.85})`, boxShadow: '0 8px 30px rgba(0,0,0,0.35)' }} />
            {k >= 0 ? <div style={{ position: 'absolute', width: 84, height: 84, left: -42, top: -42, borderRadius: 99, border: '4px solid rgba(255,255,255,0.9)', opacity: 1 - ring, transform: `scale(${1 + ring * 1.4})` }} /> : null}
          </div>
        );
      })}
    </div>
  );
};

/* ---------- 1. Présentation : le mot qui défile ---------- */
const WORDS = [
  { t: 'ton tournoi.', b: 0.6 },
  { t: 'ton camp.', b: 2.4 },
  { t: 'ta détection.', b: 3.9 },
  { t: 'ton stage.', b: 5.4 },
];
const Rolling: React.FC = () => {
  const f = useCurrentFrame();
  const end = bf(8);
  if (f >= end) return null;
  const head = inOut(f, bf(0.2), end, 18, 10);
  return (
    <div style={{ position: 'absolute', left: 0, width: W, top: 700, textAlign: 'center' }}>
      <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 104, letterSpacing: '-0.022em', color: K.gray, opacity: head.o, filter: `blur(${(1 - head.a) * 12 + head.b * 8}px)`, transform: `translateY(${(1 - head.a) * 30}px)` }}>Organise</div>
      <div style={{ position: 'relative', height: 150, marginTop: 6, overflow: 'hidden' }}>
        {WORDS.map((w, i) => {
          const from = bf(w.b);
          const to = i < WORDS.length - 1 ? bf(WORDS[i + 1].b) : end;
          if (f < from || f >= to + 12) return null;
          const a = ramp(f, from, from + 14, EASE.enter);
          const b = i < WORDS.length - 1 ? ramp(f, to, to + 12, EASE.inOut) : ramp(f, end - 10, end, EASE.inOut);
          return (
            <div key={i} style={{
              position: 'absolute', left: 0, width: W, top: 0, fontFamily: FONT, fontWeight: 800, fontSize: 128, letterSpacing: '-0.025em',
              color: K.white, opacity: a * (1 - b), transform: `translateY(${(1 - a) * 110 - b * 110}px)`, filter: `blur(${(1 - a) * 10 + b * 10}px)`,
            }}>{w.t}</div>
          );
        })}
      </div>
      <div style={{ marginTop: 60, fontFamily: MONO, fontWeight: 700, fontSize: 30, letterSpacing: 6, color: K.gray, opacity: inOut(f, bf(6), end).o }}>TOURNOIS · CAMPS · DÉTECTIONS · STAGES · 3X3</div>
    </div>
  );
};

/* ---------- 1 bis. Fini le bricolage ---------- */
const BRICO = ['Le tableur des inscrits.', 'Le formulaire à part.', 'Les paiements notés à la main.', 'Les messages éparpillés.'];
const Bricolage: React.FC = () => {
  const f = useCurrentFrame();
  const from = bf(8), to = bf(14);
  if (f < from || f >= to) return null;
  const all = inOut(f, from, to, 16, 10);
  return (
    <div style={{ position: 'absolute', left: 90, width: W - 180, top: 560 }}>
      <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 112, letterSpacing: '-0.025em', color: K.white, opacity: all.o, filter: `blur(${(1 - all.a) * 14 + all.b * 8}px)`, transform: `translateY(${(1 - all.a) * 34}px)` }}>Fini le bricolage.</div>
      <div style={{ marginTop: 70 }}>
        {BRICO.map((t, i) => {
          const at = bf(9 + i * 0.75);
          const a = ramp(f, at, at + 14, EASE.enter);
          const strike = ramp(f, bf(12) + i * 3, bf(12) + i * 3 + 12, EASE.inOut);
          return (
            <div key={i} style={{ position: 'relative', display: 'inline-block', marginBottom: 26, fontFamily: FONT, fontWeight: 600, fontSize: 56, letterSpacing: '-0.02em', color: strike > 0.5 ? K.dim : K.gray, opacity: a * (1 - all.b), transform: `translateY(${(1 - a) * 24}px)`, filter: `blur(${(1 - a) * 8}px)` }}>
              {t}
              <div style={{ position: 'absolute', left: -6, top: '54%', height: 5, borderRadius: 3, background: K.accent, width: `calc(${strike * 100}% + 12px)` }} />
            </div>
          );
        }).map((el, i) => <div key={i}>{el}</div>)}
      </div>
    </div>
  );
};

/* ---------- Chapitre (petit repère en haut) ---------- */
const Chapter: React.FC<{ n: string; t: string; from: number; to: number }> = ({ n, t, from, to }) => {
  const f = useCurrentFrame();
  if (f < from || f >= to) return null;
  const { o, a } = inOut(f, from, to, 16, 10);
  return (
    <div style={{ position: 'absolute', left: 0, width: W, top: 150, textAlign: 'center', fontFamily: MONO, fontWeight: 700, fontSize: 30, letterSpacing: 6, opacity: o, transform: `translateY(${(1 - a) * 14}px)` }}>
      <span style={{ color: K.accent }}>{n}</span><span style={{ color: K.gray }}>  ·  {t}</span>
    </div>
  );
};

/* ---------- 3 ter. « Et tout le reste » : 4 rangées ---------- */
const TILES = [
  { t: 'Repas & chambres', d: 'Groupes, dortoirs, régimes', img: v4('t-groupe'), h: 272 },
  { t: 'Pointage le jour J', d: 'Qui est là, en direct', img: v4('t-jourj'), w: 540 },
  { t: 'QR code d’entrée', d: 'Scanné à l’accueil', img: tex('qr-el'), h: 226 },
  { t: 'Export', d: 'Excel, PDF, CSV', img: tex('export-menu'), h: 220, shadow: true },
];
const Tiles: React.FC<{ from: number; to: number }> = ({ from, to }) => {
  const f = useCurrentFrame();
  if (f < from || f >= to) return null;
  const rw = 940, rh = 320, gap = 22, y0 = 480;
  return (
    <>
      {TILES.map((t, i) => {
        const at = from + bf(0.5) + i * Math.round(bf(1) * 0.75);
        const { a, b } = inOut(f, at, to, 20, 10);
        return (
          <div key={i} style={{ position: 'absolute', left: (W - rw) / 2, top: y0 + i * (rh + gap), width: rw, height: rh, borderRadius: 40, background: K.tile, overflow: 'hidden', opacity: a * (1 - b), transform: `translateX(${(1 - a) * 80}px)`, filter: `blur(${(1 - a) * 8}px)`, boxShadow: '0 30px 80px rgba(0,0,0,0.5), inset 0 0 0 1.5px rgba(255,255,255,0.06)' }}>
            <div style={{ position: 'absolute', left: 40, top: 0, bottom: 0, width: 300, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
              <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 44, lineHeight: 1.05, letterSpacing: '-0.02em', color: K.white }}>{t.t}</div>
              <div style={{ marginTop: 12, fontFamily: FONT, fontWeight: 600, fontSize: 30, lineHeight: 1.2, color: K.gray }}>{t.d}</div>
            </div>
            <div style={{ position: 'absolute', left: 360, right: 24, top: 24, bottom: 24, borderRadius: 26, overflow: 'hidden', background: '#F4F0E7', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Img src={t.img} style={{ ...(t.h ? { height: t.h } : { width: t.w }), display: 'block', borderRadius: t.shadow ? 14 : 0, boxShadow: t.shadow ? '0 12px 30px rgba(0,0,0,0.18)' : undefined }} />
            </div>
          </div>
        );
      })}
    </>
  );
};

/* ---------- 4. Clôture ---------- */
const Outro: React.FC = () => {
  const f = useCurrentFrame();
  const from = bf(70);
  if (f < from) return null;
  const words = ['Crée.', 'Diffuse.', 'Gère.'];
  const wordsOut = ramp(f, bf(74) - 10, bf(74), EASE.inOut);
  const logo = ramp(f, bf(74), bf(74) + 26, EASE.enter);
  const free = inOut(f, bf(76), 99999, 20, 10);
  const url = inOut(f, bf(77), 99999, 20, 10);
  const fade = ramp(f, DURATION_V4 - 20, DURATION_V4, EASE.inOut);
  return (
    <AbsoluteFill style={{ opacity: 1 - fade }}>
      {f < bf(74) ? (
        <div style={{ position: 'absolute', left: 0, width: W, top: 620, textAlign: 'center' }}>
          {words.map((w, i) => {
            const at = from + bf(i);
            const a = ramp(f, at, at + 16, EASE.enter);
            return <div key={i} style={{ fontFamily: FONT, fontWeight: 800, fontSize: 150, lineHeight: 1.08, letterSpacing: '-0.028em', color: i === 2 ? K.white : K.gray, opacity: a * (1 - wordsOut), transform: `translateY(${(1 - a) * 40}px)`, filter: `blur(${(1 - a) * 14 + wordsOut * 10}px)` }}>{w}</div>;
          })}
        </div>
      ) : (
        <>
          <div style={{ position: 'absolute', left: 0, width: W, top: 640, display: 'flex', justifyContent: 'center', opacity: logo, transform: `scale(${0.92 + 0.08 * logo})`, filter: `blur(${(1 - logo) * 16}px)` }}>
            <div style={{ padding: '30px 46px', borderRadius: 34, background: '#F4F0E7', boxShadow: '0 40px 140px rgba(179,42,59,0.35)' }}>
              <Img src={tex('logo')} style={{ width: 600, display: 'block' }} />
            </div>
          </div>
          <div style={{ position: 'absolute', left: 0, width: W, top: 1010, textAlign: 'center', fontFamily: FONT, fontWeight: 600, fontSize: 52, letterSpacing: '-0.02em', color: K.gray, opacity: logo }}>Crée. Diffuse. Gère.</div>
          <div style={{ position: 'absolute', left: 0, width: W, top: 1230, textAlign: 'center', opacity: free.o, transform: `translateY(${(1 - free.a) * 30}px)`, filter: `blur(${(1 - free.a) * 10}px)` }}>
            <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 92, letterSpacing: '-0.025em', color: K.white }}>C’est gratuit.</div>
            <div style={{ marginTop: 14, fontFamily: FONT, fontWeight: 600, fontSize: 50, letterSpacing: '-0.02em', color: K.gray }}>Lance ton premier événement</div>
          </div>
          <div style={{ position: 'absolute', left: 0, width: W, top: 1480, display: 'flex', justifyContent: 'center', opacity: url.o, transform: `translateY(${(1 - url.a) * 30}px)` }}>
            <div style={{ padding: '22px 60px', borderRadius: 99, background: K.white, fontFamily: FONT, fontWeight: 800, fontSize: 62, letterSpacing: '-0.03em', color: '#0A0A0B' }}>ebok.fr</div>
          </div>
        </>
      )}
    </AbsoluteFill>
  );
};

/* ---------- Son : discret, sur les gestes ---------- */
type Sfx = { from: number; src: string; volume: number; dur?: number };
const SFX4: Sfx[] = [
  ...WORDS.map((w) => ({ from: bf(w.b), src: 'switch-tap', volume: 0.16 })),
  { from: bf(8), src: 'bass-hit-short', volume: 0.3 },
  ...[0, 1, 2, 3].map((i) => ({ from: bf(12) + i * 3, src: 'swoosh-quick', volume: 0.1 })),
  { from: bf(14), src: 'whoosh-big', volume: 0.26 },
  { from: bf(20), src: 'air-woosh-quick', volume: 0.2 },
  { from: bf(28), src: 'air-woosh-quick', volume: 0.2 },
  { from: bf(29), src: 'impact-zoom-quick', volume: 0.26 },
  { from: bf(34), src: 'air-woosh-quick', volume: 0.2 },
  { from: bf(35.5), src: 'paper-slide', volume: 0.28 },
  { from: bf(40), src: 'air-woosh-quick', volume: 0.2 },
  { from: bf(46), src: 'paper-slide', volume: 0.28 },
  { from: bf(49), src: 'switch-click-quick', volume: 0.4 },
  { from: bf(49.75), src: 'switch-click-quick', volume: 0.36 },
  { from: bf(50.25), src: 'sparkle', volume: 0.26, dur: 40 },
  { from: bf(54), src: 'paper-slide', volume: 0.28 },
  { from: bf(57), src: 'switch-click-quick', volume: 0.42 },
  { from: bf(57.5), src: 'sparkle', volume: 0.28, dur: 40 },
  ...[0, 1, 2, 3].map((i) => ({ from: bf(62.5) + i * Math.round(bf(1) * 0.75), src: 'switch-tap', volume: 0.18 })),
  ...[0, 1, 2].map((i) => ({ from: bf(70 + i), src: 'bass-hit-short', volume: 0.24 })),
  { from: bf(74), src: 'impact-deep-whoosh', volume: 0.42, dur: 69 },
  { from: bf(76), src: 'shimmer-sparkle-sweep', volume: 0.18, dur: 30 },
];

export const PromoV4: React.FC<{ bgm: boolean }> = ({ bgm }) => {
  return (
    <AbsoluteFill style={{ background: K.bg, overflow: 'hidden' }}>
      <style>{`
        @font-face { font-family: Archivo; font-weight: 500; src: url(${staticFile('fonts/archivo-500.woff2')}); }
        @font-face { font-family: Archivo; font-weight: 600 700; src: url(${staticFile('fonts/archivo-700.woff2')}); }
        @font-face { font-family: Archivo; font-weight: 800; src: url(${staticFile('fonts/archivo-800.woff2')}); }
        @font-face { font-family: JetBrainsMono; font-weight: 700; src: url(${staticFile('fonts/jbm-700.woff2')}); }
      `}</style>
      <Backdrop />

      {/* 1. Présentation */}
      <Rolling />
      <Bricolage />
      <Block from={bf(14)} to={bf(20)} y={250} lines={[{ t: 'Tout au même endroit.', size: 96 }, { t: 'Créer · diffuser · gérer', size: 46, weight: 600, color: K.gray, gap: 22 }]} />

      {/* Le téléphone (de la présentation à la gestion) */}
      <Phone
        top={640}
        enter={bf(14)}
        exit={bf(62)}
        dimFrom={[[bf(35.5), bf(40)], [bf(46), bf(62)]]}
        screens={[
          { src: 'home', from: bf(14) },
          { src: 'fiche', from: bf(20), zoom: { from: bf(21), to: bf(27), z: 1.08, fx: 0.5, fy: 0.42 } },
          { src: 'map', from: bf(28), zoom: { from: bf(29), to: bf(32), z: 2.3, fx: 0.62, fy: 0.45 } },
          { src: 'form-vue', from: bf(34) },
          { src: 'liste', from: bf(40), zoom: { from: bf(41), to: bf(45), z: 1.12, fx: 0.5, fy: 0.2 } },
        ]}
      />

      {/* 2. Créer et diffuser */}
      <Chapter n="01" t="CRÉER ET DIFFUSER" from={bf(20)} to={bf(40)} />
      <Block from={bf(20)} to={bf(24)} y={250} lines={[{ t: 'Exemple :', size: 52, weight: 600, color: K.gray }, { t: 'ton camp d’été.', size: 96, gap: 8 }]} />
      <Block from={bf(24)} to={bf(28)} y={250} lines={[{ t: 'Ta fiche en ligne', size: 96 }, { t: 'en quelques clics.', size: 96, color: K.gray, gap: 0 }]} />
      <Block from={bf(28)} to={bf(34)} y={250} lines={[{ t: 'Visible sur la carte', size: 96 }, { t: 'et dans l’agenda.', size: 96, color: K.gray, gap: 0 }]} />
      <Block from={bf(30)} to={bf(34)} y={1700} lines={[{ t: 'Alertes e-mail · Partage en un lien', size: 40, weight: 600, color: K.white, pill: true }]} />
      <Block from={bf(34)} to={bf(40)} y={250} lines={[{ t: 'Les inscriptions', size: 96 }, { t: 'se font en ligne.', size: 96, color: K.gray, gap: 0 }]} />
      <Card src="tarif" from={bf(35.5)} to={bf(40)} y={880} />
      <Block from={bf(36.5)} to={bf(40)} y={1330} lines={[{ t: 'Tarifs, options, repas, hébergement.', size: 44, weight: 600, color: K.white }]} />

      {/* 3. Gérer */}
      <Chapter n="02" t="GÉRER" from={bf(40)} to={bf(70)} />
      <Block from={bf(40)} to={bf(46)} y={250} lines={[{ t: 'Tous tes inscrits,', size: 96 }, { t: 'en un coup d’œil.', size: 96, color: K.gray, gap: 0 }]} />
      <Block from={bf(46)} to={bf(50)} y={250} lines={[{ t: 'Les documents légaux', size: 92 }, { t: 'arrivent ici.', size: 92, color: K.gray, gap: 0 }]} />
      <Block from={bf(46.5)} to={bf(50)} y={1360} lines={[{ t: 'Autorisation parentale, droit à l’image…', size: 42, weight: 600, color: K.white }]} />
      <Block from={bf(50)} to={bf(54)} y={250} lines={[{ t: 'Un clic :', size: 96, color: K.gray }, { t: <span>c’est <span style={{ color: K.green }}>validé.</span></span>, size: 96, gap: 0 }]} />
      <Card src="docs-avant" from={bf(46)} to={bf(54)} y={760} swap={{ src: 'docs-apres', at: bf(50) }} taps={[{ at: bf(49), fx: 0.6, fy: 0.425 }, { at: bf(49.75), fx: 0.6, fy: 0.805 }]} glowAt={bf(50)} />
      <Block from={bf(54)} to={bf(57.5)} y={250} lines={[{ t: 'Le paiement', size: 96 }, { t: 'est arrivé ?', size: 96, color: K.gray, gap: 0 }]} />
      <Block from={bf(57.5)} to={bf(62)} y={250} lines={[{ t: 'Un clic,', size: 96, color: K.gray }, { t: <span>c’est <span style={{ color: K.green }}>payé.</span></span>, size: 96, gap: 0 }]} />
      <Card src="paie-avant" from={bf(54)} to={bf(62)} y={900} swap={{ src: 'paie-apres', at: bf(57.5) }} taps={[{ at: bf(57), fx: 0.82, fy: 0.5 }]} glowAt={bf(57.5)} />
      <Block from={bf(58.5)} to={bf(62)} y={1240} lines={[{ t: 'Le statut passe au vert, pour toute l’équipe.', size: 42, weight: 600, color: K.white }]} />
      <Block from={bf(62)} to={bf(70)} y={250} lines={[{ t: 'Et tout le reste.', size: 96 }]} />
      <Tiles from={bf(62)} to={bf(70)} />

      {/* 4. Clôture */}
      <Outro />

      {bgm ? <Audio src={staticFile('audio/bgm.mp3')} startFrom={BGM_START_V4} volume={(fr) => 0.4 * interpolate(fr, [0, 8, DURATION_V4 - 40, DURATION_V4], [0, 1, 1, 0], clamp)} /> : null}
      {SFX4.map((s, i) => (
        <Sequence key={i} from={Math.max(0, s.from - (LAG[s.src] ?? 0) - 1)} durationInFrames={(s.dur ?? 45) + (LAG[s.src] ?? 0)}>
          <Audio src={staticFile(`audio/${s.src}.mp3`)} volume={s.volume} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
