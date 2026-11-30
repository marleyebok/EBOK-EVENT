import React from 'react';
import { AbsoluteFill, Img, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { C, EASE, F, Geo, Rect, VIEW, clamp, lerp, ramp, toScreen } from './lib';

/* ------------------------------------------------------------------ */
/* Fond : bitume + une seule source de lumière bordeaux derrière le sujet */
export const Backdrop: React.FC<{ g: Geo; glow?: number; tint?: string }> = ({ g, glow = 1, tint = C.asphalt }) => {
  const cx = g.vertical ? 50 : 72;
  const cy = g.vertical ? 62 : 50;
  return (
    <AbsoluteFill style={{ background: tint }}>
      <AbsoluteFill style={{ background: `radial-gradient(${g.vertical ? '900px 1000px' : '1000px 800px'} at ${cx}% ${cy}%, rgba(94,20,32,${0.55 * glow}), rgba(94,20,32,0) 70%)` }} />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ */
/* Téléphone : capture réelle (@3x) dans un boîtier, entrée par le bas,
   zoom éclair possible dans l'écran (crash-zoom-punch). */
export type Screen = { src: string; from: number };
export const Phone: React.FC<{
  g: Geo; screens: Screen[]; enter?: number; zoom?: { at: number; fx: number; fy: number; to: number };
  dim?: number; children?: React.ReactNode;
}> = ({ g, screens, enter, zoom, dim = 0, children }) => {
  const f = useCurrentFrame();
  const cur = [...screens].reverse().find((s) => f >= s.from) || screens[0];
  const w = VIEW.w * g.k, h = VIEW.h * g.k;
  const inT = enter === undefined ? 1 : ramp(f, enter, enter + 14, EASE.enter);
  const dy = (1 - inT) * (g.H * 0.75);
  const tilt = (1 - inT) * 10;
  // zoom dans l'écran : 6 f d'accélération, dépassement puis retour 5 f ; le point visé
  // glisse vers le centre de l'écran pendant la poussée.
  let z = 1, tx = 0, ty = 0;
  if (zoom) {
    const a = interpolate(f, [zoom.at, zoom.at + 6], [0, 1], { ...clamp, easing: EASE.push });
    const back = interpolate(f, [zoom.at + 6, zoom.at + 11], [0, 1], { ...clamp, easing: EASE.out });
    z = 1 + (zoom.to * 1.05 - 1) * a - zoom.to * 0.05 * back;
    const px = lerp(zoom.fx, VIEW.w / 2, a), py = lerp(zoom.fy, VIEW.h / 2, a);
    tx = (px - zoom.fx * z) * g.k; ty = (py - zoom.fy * z) * g.k;
  }
  const bezel = 14 * g.k / 1.5;
  return (
    <div style={{ position: 'absolute', left: g.px, top: g.py, width: w, height: h, transform: `translateY(${dy}px) perspective(1600px) rotateX(${tilt}deg)`, transformOrigin: '50% 100%' }}>
      <div style={{ position: 'absolute', inset: -bezel, borderRadius: 64 * g.k / 1.5, background: '#0B0A09', boxShadow: '0 40px 120px rgba(0,0,0,0.55), inset 0 0 0 2px rgba(255,255,255,0.08)' }} />
      <div style={{ position: 'absolute', inset: 0, borderRadius: 50 * g.k / 1.5, overflow: 'hidden', background: C.paper }}>
        <Img src={staticFile(`tex/${cur.src}.png`)} style={{ position: 'absolute', left: 0, top: 0, width: w, height: h, transformOrigin: '0 0', transform: `translate(${tx}px, ${ty}px) scale(${z})` }} />
        {dim > 0 ? <AbsoluteFill style={{ background: `rgba(15,14,13,${dim})` }} /> : null}
        {children}
      </div>
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* Élément qui se détache de l'écran (spotlight-hero-card + contact-shadow-lift) :
   il décolle de sa place réelle, grandit, flotte avec une ombre qui s'allonge,
   un liseré lumineux en fait le tour une fois, puis il revient ou reste. */
export const Pop: React.FC<{
  g: Geo; img: string; r: Rect; at: number; to: { x: number; y: number; s: number; rot?: number };
  back?: number; beam?: boolean; fadeIn?: number; radius?: number; out?: number; img2?: string; swapAt?: number; children?: React.ReactNode;
}> = ({ g, img, r, at, to, back, beam = false, fadeIn = 0, radius = 14, out, img2, swapAt, children }) => {
  const f = useCurrentFrame();
  if (f < at - fadeIn) return null;
  if (out !== undefined && f >= out) return null;
  const rise = interpolate(f, [at, at + 12], [0, 1], { ...clamp, easing: EASE.pop });
  const ret = back === undefined ? 0 : interpolate(f, [back, back + 14], [0, 1], { ...clamp, easing: EASE.reseat });
  const p = rise * (1 - ret);
  const o = toScreen(g, r.x + r.w / 2, r.y + r.h / 2);
  const cx = lerp(o.x, to.x, p), cy = lerp(o.y, to.y, p);
  const s = lerp(g.k, to.s, p);
  const bob = Math.sin(((f - at) / 40) * Math.PI * 2) * 6 * p;
  const rot = (to.rot ?? 0) * p;
  const appear = fadeIn ? ramp(f, at - fadeIn, at) : 1;
  const w = r.w * s, h = r.h * s;
  const lift = p;
  const shadow = `0 ${10 * lift}px ${16 + 14 * lift}px rgba(0,0,0,${0.28 * lift}), 0 ${50 * lift}px ${110 * lift}px rgba(0,0,0,${0.4 * lift})`;
  const beamP = interpolate(f, [at + 10, at + 26], [0, 1], clamp);
  const beamOn = beam && f >= at + 9 && f <= at + 27;
  const slot = Math.min(1, rise * 2) * (1 - ret);
  const so = toScreen(g, r.x, r.y);
  return (
    <>
      {slot > 0.02 ? (
        <div style={{ position: 'absolute', left: so.x - 3, top: so.y - 3, width: r.w * g.k + 6, height: r.h * g.k + 6, borderRadius: radius * g.k, border: `2px solid ${C.accent}`, background: 'rgba(179,42,59,0.10)', opacity: slot * appear }} />
      ) : null}
      <div style={{ position: 'absolute', left: cx - w / 2, top: cy - h / 2 + bob, width: w, height: h, opacity: appear, transform: `perspective(1400px) rotateY(${-rot * 0.6}deg) rotate(${rot * 0.15}deg)`, transformOrigin: '50% 50%' }}>
        <div style={{ position: 'absolute', inset: 0, borderRadius: radius * s, overflow: 'hidden', boxShadow: shadow, background: C.paper }}>
          <Img src={staticFile(`tex/${img}.png`)} style={{ width: '100%', height: '100%', display: 'block' }} />
          {img2 && swapAt !== undefined && f >= swapAt ? <Img src={staticFile(`tex/${img2}.png`)} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', opacity: ramp(f, swapAt, swapAt + 3) }} /> : null}
          <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(160deg, rgba(255,255,255,0.35), transparent 40%)', opacity: lift * 0.8 }} />
        </div>
        {beamOn ? (
          <svg width={w + 8} height={h + 8} viewBox={`0 0 ${w + 8} ${h + 8}`} style={{ position: 'absolute', left: -4, top: -4, overflow: 'visible', filter: `drop-shadow(0 0 8px ${C.accent}) drop-shadow(0 0 20px rgba(255,220,220,0.5))` }}>
            <rect x={3} y={3} width={w + 2} height={h + 2} rx={radius * s} fill="none" stroke={C.accent} strokeWidth={6} pathLength={1} strokeDasharray="0.16 1" strokeDashoffset={-beamP} strokeLinecap="round" />
            <rect x={3} y={3} width={w + 2} height={h + 2} rx={radius * s} fill="none" stroke="#FFF4F0" strokeWidth={2.5} pathLength={1} strokeDasharray="0.16 1" strokeDashoffset={-beamP} strokeLinecap="round" />
          </svg>
        ) : null}
        {children}
      </div>
    </>
  );
};

/* ------------------------------------------------------------------ */
/* Légende de plan : numéro (mono), titre Impact par mots qui montent d'un masque, sous-titre. */
export const Caption: React.FC<{ g: Geo; at: number; num?: string; title: string; sub?: string; align?: 'left' | 'center'; y?: number; size?: number }> = ({ g, at, num, title, sub, align = 'left', y, size }) => {
  const f = useCurrentFrame();
  const words = title.split(' ');
  const ts = size ?? g.cap.title;
  const subIn = ramp(f, at + 8, at + 20);
  const top = y ?? g.cap.y;
  return (
    <div style={{ position: 'absolute', left: align === 'center' ? 60 : g.cap.x, top, width: align === 'center' ? g.W - 120 : g.cap.w, textAlign: align }}>
      {num ? (
        <div style={{ display: 'inline-block', fontFamily: F.mono, fontWeight: 700, fontSize: g.vertical ? 34 : 30, color: C.chalk, background: C.accent, padding: '6px 14px', borderRadius: 8, letterSpacing: 2, opacity: ramp(f, at, at + 6), transform: `translateX(${(1 - ramp(f, at, at + 10, EASE.enter)) * -30}px)` }}>{num}</div>
      ) : null}
      <div style={{ fontFamily: F.display, fontSize: ts, lineHeight: 0.98, color: C.chalk, textTransform: 'uppercase', marginTop: num ? 18 : 0, letterSpacing: 0.5 }}>
        {words.map((w, i) => {
          const t = ramp(f, at + 2 + i * 3, at + 14 + i * 3, EASE.enter);
          return (
            <span key={i} style={{ display: 'inline-block', overflow: 'hidden', verticalAlign: 'top', marginRight: ts * 0.22, paddingBottom: 4 }}>
              <span style={{ display: 'inline-block', transform: `translateY(${(1 - t) * 105}%)` }}>{w}</span>
            </span>
          );
        })}
      </div>
      {sub ? (
        <div style={{ fontFamily: F.body, fontWeight: 500, fontSize: g.cap.sub, lineHeight: 1.25, color: C.chalkDim, marginTop: 18, opacity: subIn, transform: `translateY(${(1 - subIn) * 16}px)` }}>{sub}</div>
      ) : null}
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* Mot tamponné (cel-flash-stomp) : 1.18 → 0.98 → 1 en 6 f, penché ±2.5°. */
export const Stomp: React.FC<{ text: string; at: number; until: number; rot: number; size: number; y: number; W: number; color?: string }> = ({ text, at, until, rot, size, y, W, color = C.chalk }) => {
  const f = useCurrentFrame();
  if (f < at || f >= until) return null;
  const t = f - at;
  const s = t < 4 ? interpolate(t, [0, 4], [1.18, 0.98], { ...clamp, easing: EASE.out }) : interpolate(t, [4, 6], [0.98, 1], clamp);
  return (
    <div style={{ position: 'absolute', left: 0, width: W, top: y, textAlign: 'center' }}>
      <span style={{ display: 'inline-block', fontFamily: F.display, fontSize: size, lineHeight: 1, color, textTransform: 'uppercase', transform: `scale(${s}) rotate(${rot}deg)`, textShadow: '0 8px 40px rgba(0,0,0,0.6)', whiteSpace: 'pre-line' }}>{text}</span>
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* Fenêtres d'applis génériques (le « bricolage ») — aucune marque réelle. */
const Bar: React.FC<{ title: string; color: string }> = ({ title, color }) => (
  <div style={{ height: 44, background: color, display: 'flex', alignItems: 'center', gap: 8, padding: '0 16px', color: '#fff', fontFamily: F.body, fontWeight: 600, fontSize: 19 }}>
    <span style={{ width: 11, height: 11, borderRadius: 6, background: 'rgba(255,255,255,0.55)' }} />
    <span style={{ width: 11, height: 11, borderRadius: 6, background: 'rgba(255,255,255,0.35)' }} />
    <span style={{ marginLeft: 10, whiteSpace: 'nowrap' }}>{title}</span>
  </div>
);
export type AppKind = 'tableur' | 'formulaire' | 'discussion' | 'mails';
export const AppWindow: React.FC<{ kind: AppKind; w: number }> = ({ kind, w }) => {
  const box: React.CSSProperties = { width: w, background: '#FBFAF7', borderRadius: 14, overflow: 'hidden', boxShadow: '0 30px 80px rgba(0,0,0,0.5)', fontFamily: F.body, color: '#222' };
  if (kind === 'tableur') {
    const rows = [['Équipe', 'Capitaine', 'Payé ?'], ['Paillade Hoops', 'Karim ?', 'oui'], ['Lions Petit Bard', '06 ??', 'NON'], ['Antigone', 'à relancer', '???'], ['Celleneuve', '', 'oui (espèces)'], ['Gambetta', 'Yanis', '']];
    return (
      <div style={box}>
        <Bar title="inscriptions_FINAL_v3 (2).xlsx" color="#3F6B4E" />
        <div style={{ display: 'grid', gridTemplateColumns: '1.3fr 1fr 1fr', fontSize: 18 }}>
          {rows.flat().map((c, i) => (
            <div key={i} style={{ padding: '9px 10px', borderRight: '1px solid #ddd', borderBottom: '1px solid #ddd', fontWeight: i < 3 ? 700 : 400, background: i < 3 ? '#EEF2EE' : c === 'NON' || c === '???' ? '#FBE3E3' : '#fff', whiteSpace: 'nowrap', overflow: 'hidden' }}>{c}</div>
          ))}
        </div>
      </div>
    );
  }
  if (kind === 'formulaire') {
    return (
      <div style={box}>
        <Bar title="Formulaire — Inscription tournoi" color="#4B5D8C" />
        <div style={{ padding: 20 }}>
          {['Nom de l’équipe', 'Nom du capitaine', 'Téléphone', 'Nombre de joueurs'].map((l) => (
            <div key={l} style={{ marginBottom: 14 }}>
              <div style={{ fontSize: 17, fontWeight: 600, marginBottom: 6 }}>{l}</div>
              <div style={{ height: 34, borderBottom: '2px solid #C9CCD6' }} />
            </div>
          ))}
          <div style={{ fontSize: 15, color: '#999' }}>37 réponses · export à faire</div>
        </div>
      </div>
    );
  }
  if (kind === 'discussion') {
    const msgs: [string, boolean][] = [['On joue à quelle heure samedi ??', false], ['C’est payé où ?', false], ['Il reste de la place ?', false], ['Lisez le message épinglé svp', true]];
    return (
      <div style={box}>
        <Bar title="Groupe « Ligue C capitaines » · 214 non lus" color="#2F6F73" />
        <div style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 10, background: '#EFECE6' }}>
          {msgs.map(([m, me], i) => (
            <div key={i} style={{ alignSelf: me ? 'flex-end' : 'flex-start', background: me ? '#DCEFE0' : '#fff', padding: '10px 14px', borderRadius: 14, fontSize: 19, maxWidth: '80%', boxShadow: '0 1px 2px rgba(0,0,0,0.08)' }}>{m}</div>
          ))}
        </div>
      </div>
    );
  }
  const mails = ['Re: Re: Re: équipe incomplète ?', 'Fwd: liste des joueurs (corrigée)', 'Virement fait ? Pas reçu…', 'Re: horaires des poules'];
  return (
    <div style={box}>
      <Bar title="Boîte de réception · 47" color="#8C4B3F" />
      {mails.map((m, i) => (
        <div key={i} style={{ padding: '13px 18px', borderBottom: '1px solid #e6e2da', fontSize: 19, fontWeight: i < 2 ? 700 : 400, display: 'flex', gap: 10, alignItems: 'center', whiteSpace: 'nowrap' }}>
          <span style={{ width: 10, height: 10, borderRadius: 5, background: i < 2 ? '#C0392B' : 'transparent', flex: 'none' }} />{m}
        </div>
      ))}
    </div>
  );
};

/* Icônes au trait pour la convergence */
export const Glyph: React.FC<{ kind: AppKind; size: number; color: string }> = ({ kind, size, color }) => {
  const p = { fill: 'none', stroke: color, strokeWidth: 1.8, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const };
  return (
    <svg width={size} height={size} viewBox="0 0 24 24">
      {kind === 'tableur' ? <><rect x="3" y="4" width="18" height="16" rx="2" {...p} /><path d="M3 9h18M3 14h18M9 4v16M15 4v16" {...p} /></> : null}
      {kind === 'formulaire' ? <><rect x="5" y="3" width="14" height="18" rx="2" {...p} /><path d="M8 8h8M8 12h8M8 16h5" {...p} /></> : null}
      {kind === 'discussion' ? <><path d="M4 5h16v10H9l-5 4z" {...p} /><path d="M8 9h8M8 12h5" {...p} /></> : null}
      {kind === 'mails' ? <><rect x="3" y="5" width="18" height="14" rx="2" {...p} /><path d="M3 7l9 6 9-6" {...p} /></> : null}
    </svg>
  );
};

/* Pastille de fonctionnalité (style des chips du site) */
export const Pill: React.FC<{ text: string; size: number; strong?: boolean }> = ({ text, size, strong }) => (
  <div style={{ display: 'inline-flex', alignItems: 'center', gap: size * 0.45, padding: `${size * 0.5}px ${size * 0.9}px`, borderRadius: 999, background: strong ? C.accent : C.asphalt3, border: `1px solid rgba(239,233,222,0.18)`, color: C.chalk, fontFamily: F.body, fontWeight: 600, fontSize: size, whiteSpace: 'nowrap', boxShadow: '0 14px 40px rgba(0,0,0,0.45)' }}>
    <span style={{ width: size * 0.42, height: size * 0.42, borderRadius: 99, background: strong ? C.chalk : C.accent }} />{text}
  </div>
);

/* Fichier exporté */
export const FileChip: React.FC<{ ext: string; color: string; size: number }> = ({ ext, color, size }) => (
  <div style={{ width: size, height: size * 1.25, borderRadius: size * 0.08, background: '#FBFAF7', boxShadow: '0 24px 60px rgba(0,0,0,0.5)', position: 'relative', overflow: 'hidden', fontFamily: F.mono }}>
    <div style={{ position: 'absolute', right: 0, top: 0, width: size * 0.28, height: size * 0.28, background: '#E4DED2', borderBottomLeftRadius: size * 0.06 }} />
    {[0.36, 0.5, 0.64].map((y) => <div key={y} style={{ position: 'absolute', left: size * 0.14, right: size * 0.14, top: size * y, height: size * 0.05, borderRadius: 4, background: '#E4DED2' }} />)}
    <div style={{ position: 'absolute', left: 0, right: 0, bottom: size * 0.1, textAlign: 'center' }}>
      <span style={{ background: color, color: '#fff', fontWeight: 700, fontSize: size * 0.2, padding: `${size * 0.03}px ${size * 0.08}px`, borderRadius: 6 }}>{ext}</span>
    </div>
  </div>
);

/* ------------------------------------------------------------------ */
/* Compteur mécanique (odometer-digit-roll) : chaque chiffre est une bande 0–9,
   arrêt de gauche à droite avec dépassement d'une demi-ligne puis verrouillage. */
export const Odometer: React.FC<{ digits: number[]; at: number; size: number; color: string }> = ({ digits, at, size, color }) => {
  const f = useCurrentFrame() - at;
  const ROW = size * 1.1, DW = size * 0.66, SPIN = 0.85;
  const posAt = (fr: number, i: number) => {
    const d = digits[i], s = 6 + i * 7, p0 = SPIN * s;
    const T = Math.ceil((p0 + 6 - d) / 10) * 10 + d;
    if (fr < s) return SPIN * Math.max(fr, 0);
    if (fr < s + 12) return interpolate(fr, [s, s + 12], [p0, T + 0.5], { ...clamp, easing: EASE.out });
    if (fr < s + 17) return interpolate(fr, [s + 12, s + 17], [T + 0.5, T], { ...clamp, easing: EASE.out });
    return T;
  };
  const strip = (pos: number, op = 1, dy = 0) => (
    <div style={{ position: 'absolute', left: 0, top: 0, width: DW, transform: `translateY(${-(pos % 10) * ROW + dy}px)`, opacity: op }}>
      {Array.from({ length: 20 }).map((_, k) => (
        <div key={k} style={{ width: DW, height: ROW, lineHeight: `${ROW}px`, textAlign: 'center', fontFamily: F.mono, fontWeight: 700, fontSize: size, color }}>{k % 10}</div>
      ))}
    </div>
  );
  return (
    <div style={{ display: 'flex' }}>
      {digits.map((_, i) => {
        const pos = posAt(f, i);
        const speed = Math.abs(pos - posAt(f - 1, i));
        const gate = interpolate(speed, [0.06, 0.5], [0, 1], clamp);
        return (
          <div key={i} style={{ position: 'relative', width: DW, height: ROW, overflow: 'hidden' }}>
            {gate > 0.001 ? <>{strip(pos, 0.25 * gate, ROW * 0.5)}{strip(pos, 0.12 * gate, -ROW * 0.5)}</> : null}
            {strip(pos)}
          </div>
        );
      })}
    </div>
  );
};
