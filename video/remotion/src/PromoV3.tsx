import React from 'react';
import { AbsoluteFill, Audio, Img, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { AppKind, AppWindow, Backdrop, Caption, FileChip, Glyph, Odometer, Phone, Pill, Pop, Stomp } from './parts';
import { BEAT_SEC, C, EASE, F, FPS, Geo, Rect, SOURCE_BEAT0, bf, clamp, geoFor, lerp, ramp, shakeAt } from './lib';
import layoutC3 from './layout-c3.json';

/* ====================================================================
   v3 — rythme ralenti (≈ 4 s par écran), exemple : un camp d'été.
   Minutage en temps musicaux ; la musique démarre au temps 19 du morceau
   pour que les 3 chocs (v8, v42, v69) tombent sur les grosses caisses
   les plus fortes (temps 27, 61, 88 : 1.90 / 2.48 / 3.50).
   ==================================================================== */
const SONG_OFFSET_BEATS = 19;
export const BGM_START_V3 = Math.round((SOURCE_BEAT0 + SONG_OFFSET_BEATS * BEAT_SEC) * FPS);
export const DURATION_V3 = bf(74);
const L = layoutC3 as unknown as Record<string, Record<string, Rect>>;
const T = (n: string) => `c3/${n}`;

export const SHOTS3 = {
  types: { from: bf(0), to: bf(4) },
  juggle: { from: bf(4), to: bf(8) },
  stop: { from: bf(8), to: bf(11) },
  merge: { from: bf(11), to: bf(16) },
  exemple: { from: bf(16), to: bf(19) },
  cree: { from: bf(19), to: bf(25) },
  diffuse: { from: bf(25), to: bf(30) },
  inscris: { from: bf(30), to: bf(36) },
  docs: { from: bf(36), to: bf(42) },
  paie: { from: bf(42), to: bf(48) },
  camp: { from: bf(48), to: bf(53) },
  jourj: { from: bf(53), to: bf(59) },
  exporte: { from: bf(59), to: bf(63) },
  outro: { from: bf(63), to: DURATION_V3 },
};
export const SLAMS3 = [bf(8), bf(42), bf(69)];
const S = SHOTS3;
const inS = (f: number, s: { from: number; to: number }) => f >= s.from && f < s.to;

/* ---------- 1. Tous les types d'événements ---------- */
const TYPES = [{ t: 'Un tournoi ?', b: 0 }, { t: 'Un camp ?', b: 1 }, { t: 'Une détection ?', b: 2 }, { t: 'Un stage ?', b: 3 }];
const Types: React.FC<{ g: Geo }> = ({ g }) => {
  const f = useCurrentFrame();
  let bg = C.asphalt;
  for (const w of TYPES) { const ft = f - (bf(w.b) + 6); if (ft >= 0 && ft < 6 && Math.floor(ft / 2) % 2 === 0) bg = C.bordeauxDeep; }
  const head = ramp(f, 0, 10);
  const chips = ['Tournoi', 'Camp', 'Détection', 'Stage'];
  return (
    <AbsoluteFill style={{ background: bg }}>
      <Backdrop g={g} glow={0.5} tint="transparent" />
      <div style={{ position: 'absolute', left: 0, width: g.W, top: 560, textAlign: 'center', fontFamily: F.mono, fontWeight: 700, fontSize: 44, letterSpacing: 10, color: C.chalkDim, opacity: head }}>ORGANISER…</div>
      {TYPES.map((w, i) => <Stomp key={i} text={w.t} at={bf(w.b)} until={i < 3 ? bf(TYPES[i + 1].b) : S.types.to} rot={i % 2 ? -2.5 : 2.5} size={170} y={660} W={g.W} />)}
      <div style={{ position: 'absolute', left: 0, width: g.W, top: 1120, display: 'flex', justifyContent: 'center', flexWrap: 'wrap', gap: 20, padding: '0 80px', boxSizing: 'border-box' }}>
        {chips.map((c, i) => { const at = bf(i) + 4; const k = ramp(f, at, at + 10, EASE.pop); return f < at ? null : <div key={c} style={{ transform: `scale(${k})` }}><Pill text={c} size={44} strong={i === 1} /></div>; })}
      </div>
    </AbsoluteFill>
  );
};

/* ---------- 2. Le bricolage ---------- */
const KINDS: AppKind[] = ['tableur', 'formulaire', 'discussion', 'mails'];
const JWORDS = ['Un tableur.', 'Un formulaire.', '3 groupes\nde discussion.', '200 mails.'];
const WIN = [{ x: 300, y: 820, r: -6 }, { x: 770, y: 1080, r: 5 }, { x: 330, y: 1380, r: 4 }, { x: 740, y: 1630, r: -5 }];
const Juggle: React.FC<{ g: Geo }> = ({ g }) => {
  const f = useCurrentFrame();
  let bg = C.asphalt;
  for (let i = 0; i < 4; i++) { const ft = f - (bf(4 + i) + 6); if (ft >= 0 && ft < 6 && Math.floor(ft / 2) % 2 === 0) bg = C.bordeauxDeep; }
  const blast = ramp(f, S.stop.from, S.stop.from + 16, EASE.push);
  return (
    <AbsoluteFill style={{ background: bg }}>
      <div style={{ position: 'absolute', left: 0, width: g.W, top: 150, textAlign: 'center', fontFamily: F.body, fontWeight: 600, fontSize: 50, color: C.chalkDim, opacity: ramp(f, S.juggle.from, S.juggle.from + 8) * (1 - blast) }}>Et pour tout gérer, tu jongles entre…</div>
      {KINDS.map((k, i) => {
        const at = bf(4 + i); if (f < at) return null;
        const p = WIN[i]; const t = ramp(f, at, at + 6, EASE.out);
        const dx = (p.x - g.W / 2) * 2.2 * blast, dy = (p.y - g.H / 2) * 2.2 * blast;
        return (
          <div key={k} style={{ position: 'absolute', left: p.x - 300 + dx, top: p.y - 170 + dy, transform: `scale(${lerp(1.15, 1, t) * (1 + blast * 0.3)}) rotate(${p.r * (1 + blast * 4)}deg)`, opacity: 1 - blast, filter: `blur(${blast * 10}px)` }}>
            <AppWindow kind={k} w={600} />
          </div>
        );
      })}
      {f < S.stop.from ? JWORDS.map((w, i) => <Stomp key={i} text={w} at={bf(4 + i)} until={i < 3 ? bf(5 + i) : S.stop.from} rot={i % 2 ? -2.5 : 2.5} size={w.includes('\n') ? 132 : 150} y={290} W={g.W} />) : null}
    </AbsoluteFill>
  );
};

/* ---------- 3. ARRÊTE DE BRICOLER ---------- */
const Stop: React.FC<{ g: Geo }> = ({ g }) => {
  const f = useCurrentFrame();
  const t = f - S.stop.from;
  const s = t < 5 ? interpolate(t, [0, 5], [1.35, 0.97], { ...clamp, easing: EASE.out }) : interpolate(t, [5, 8], [0.97, 1], clamp);
  const sub = ramp(f, bf(9.5), bf(9.5) + 12);
  return (
    <AbsoluteFill style={{ background: C.bordeaux, alignItems: 'center', justifyContent: 'center', flexDirection: 'column' }}>
      <div style={{ fontFamily: F.display, fontSize: 210, lineHeight: 0.92, color: C.chalk, textAlign: 'center', textTransform: 'uppercase', transform: `scale(${s}) rotate(-2deg)` }}>Arrête de<br />bricoler.</div>
      <div style={{ marginTop: 50, fontFamily: F.body, fontWeight: 500, fontSize: 52, color: C.chalk, opacity: sub * 0.85, transform: `translateY(${(1 - sub) * 20}px)` }}>Une seule appli pour tout faire.</div>
    </AbsoluteFill>
  );
};

/* ---------- 4. Convergence vers EBOK ---------- */
const LABELS: Record<AppKind, string> = { tableur: 'Tableur', formulaire: 'Formulaire', discussion: 'Discussions', mails: 'Mails' };
const cubic = (p0: number[], p1: number[], p2: number[], p3: number[], u: number) => { const v = 1 - u; return [0, 1].map((k) => v * v * v * p0[k] + 3 * v * v * u * p1[k] + 3 * v * u * u * p2[k] + u * u * u * p3[k]); };
const Merge: React.FC<{ g: Geo }> = ({ g }) => {
  const f = useCurrentFrame();
  const s0 = S.merge.from;
  const M = [540, 1020];
  const srcs = KINDS.map((_, i) => [150 + i * 260, 560]);
  const ctrl = (p: number[]) => [[p[0], p[1] + 260], [M[0], M[1] - 300]];
  const conv = interpolate(f, [s0 + 24, bf(14)], [0, 1], { ...clamp, easing: EASE.inOut });
  const erase = ramp(f, bf(14), bf(14) + 12);
  const badgeIn = ramp(f, s0 + 8, s0 + 18);
  const bump = interpolate(f, [bf(14) - 2, bf(14) + 4, bf(14) + 10], [0, 1, 0], clamp);
  const node = 150;
  const words = ['Tout.', 'Au même', 'endroit.'];
  const sub = ramp(f, bf(15), bf(15) + 12, EASE.enter);
  return (
    <AbsoluteFill>
      <Backdrop g={g} glow={0.7} />
      <svg width={g.W} height={g.H} style={{ position: 'absolute', inset: 0 }}>
        {srcs.map((p, i) => { const [c1, c2] = ctrl(p); const draw = ramp(f, s0 + i * 3, s0 + i * 3 + 16); return <path key={i} d={`M ${p[0]} ${p[1]} C ${c1[0]} ${c1[1]} ${c2[0]} ${c2[1]} ${M[0]} ${M[1]}`} fill="none" stroke={C.chalk} strokeOpacity={0.55} strokeWidth={3} pathLength={1} strokeDasharray={1} strokeDashoffset={erase > 0 ? -erase : 1 - draw} />; })}
        {srcs.map((p, i) => { const [c1, c2] = ctrl(p); const u = ((f - s0) / 30 + i * 0.23) % 1; const q = cubic(p, c1, c2, M, u); const on = ramp(f, s0 + 10, s0 + 16) * (1 - ramp(f, bf(14) - 6, bf(14))); return <circle key={`d${i}`} cx={q[0]} cy={q[1]} r={9} fill={C.accent} opacity={on} />; })}
      </svg>
      {KINDS.map((k, i) => {
        const p = srcs[i]; const [c1, c2] = ctrl(p); const q = cubic(p, c1, c2, M, conv);
        const size = conv < 0.75 ? lerp(node, node * 0.35, conv / 0.75) : lerp(node * 0.35, 0, (conv - 0.75) / 0.25);
        const appear = ramp(f, s0 + i * 3, s0 + i * 3 + 10, EASE.pop);
        if (size < 1) return null;
        return (
          <div key={k} style={{ position: 'absolute', left: q[0] - size / 2, top: q[1] - size / 2, width: size, height: size, transform: `scale(${appear})` }}>
            <div style={{ width: '100%', height: '100%', borderRadius: '50%', background: C.asphalt3, border: '2px solid rgba(239,233,222,0.25)', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 16px 40px rgba(0,0,0,0.5)' }}><Glyph kind={k} size={size * 0.5} color={C.chalk} /></div>
            <div style={{ position: 'absolute', top: -58, left: '50%', width: 260, marginLeft: -130, textAlign: 'center', fontFamily: F.body, fontWeight: 600, fontSize: 36, color: C.chalkDim, opacity: Math.max(0, 1 - conv * 5) }}>{LABELS[k]}</div>
          </div>
        );
      })}
      <div style={{ position: 'absolute', left: M[0] - 330, top: M[1] - 100, width: 660, height: 200, borderRadius: 28, background: C.paper, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: badgeIn, transform: `scale(${lerp(0.7, 1, badgeIn) * (1 + bump * 0.1)})`, boxShadow: `0 30px 90px rgba(0,0,0,0.5), 0 0 ${80 * bump}px rgba(179,42,59,${0.6 * bump})` }}>
        <Img src={staticFile('tex/logo.png')} style={{ width: 560 }} />
      </div>
      <div style={{ position: 'absolute', left: 0, width: g.W, top: 1230, textAlign: 'center', fontFamily: F.display, fontSize: 150, lineHeight: 1, color: C.chalk, textTransform: 'uppercase' }}>
        {words.map((w, i) => { const t = ramp(f, bf(14) + i * 6, bf(14) + i * 6 + 10, EASE.enter); return <span key={i} style={{ display: 'inline-block', margin: '0 18px', opacity: t, transform: `translateY(${(1 - t) * 40}px)`, color: i === 2 ? C.accent : C.chalk }}>{w}</span>; })}
      </div>
      <div style={{ position: 'absolute', left: 0, width: g.W, top: 1580, textAlign: 'center', fontFamily: F.body, fontWeight: 600, fontSize: 48, color: C.chalkDim, opacity: sub, transform: `translateY(${(1 - sub) * 16}px)` }}>Tournois · Camps · Détections · Stages</div>
    </AbsoluteFill>
  );
};

/* ---------- 5. Exemple : le camp d'été ---------- */
const Exemple: React.FC<{ g: Geo }> = ({ g }) => {
  const f = useCurrentFrame();
  const s0 = S.exemple.from;
  const a = ramp(f, s0, s0 + 10, EASE.enter);
  const p = ramp(f, s0 + 6, s0 + 20, EASE.pop);
  return (
    <AbsoluteFill style={{ background: C.bordeaux }}>
      <div style={{ position: 'absolute', left: 84, top: 300, fontFamily: F.mono, fontWeight: 700, fontSize: 40, letterSpacing: 8, color: C.chalk, opacity: a * 0.8 }}>EXEMPLE</div>
      <div style={{ position: 'absolute', left: 80, top: 360, fontFamily: F.display, fontSize: 160, lineHeight: 0.95, color: C.chalk, textTransform: 'uppercase', opacity: a, transform: `translateX(${(1 - a) * -60}px)` }}>Ton camp<br />d'été</div>
      <div style={{ position: 'absolute', left: 540 - 270, top: 760, width: 540, height: 720, transform: `translateY(${(1 - p) * 500}px) rotate(${lerp(14, 5, p)}deg)`, borderRadius: 16, overflow: 'hidden', boxShadow: '0 40px 120px rgba(0,0,0,0.6)' }}>
        <Img src={staticFile(`tex/${T('poster-el')}.png`)} style={{ width: '100%', height: '100%' }} />
      </div>
      <div style={{ position: 'absolute', left: 0, width: g.W, top: 1580, textAlign: 'center', fontFamily: F.body, fontWeight: 500, fontSize: 46, color: C.chalk, opacity: ramp(f, s0 + 16, s0 + 28) * 0.85 }}>Lyon · 5 jours · U11 à U17 · pension ou externe</div>
    </AbsoluteFill>
  );
};

/* ---------- 6. Les outils ---------- */
const Tag: React.FC<{ text: string; x: number; y: number; at: number; color?: string }> = ({ text, x, y, at, color = C.accent }) => {
  const f = useCurrentFrame(); if (f < at) return null;
  const k = ramp(f, at, at + 8, EASE.pop);
  return <div style={{ position: 'absolute', left: x, top: y, transform: `scale(${k})`, transformOrigin: '0 100%', background: color, color: '#fff', fontFamily: F.mono, fontWeight: 700, fontSize: 30, letterSpacing: 2, padding: '6px 14px', borderRadius: 8 }}>{text}</div>;
};
const Tap: React.FC<{ x: number; y: number; at: number }> = ({ x, y, at }) => {
  const f = useCurrentFrame(); const t = f - at; if (t < -10 || t > 14) return null;
  const come = ramp(f, at - 10, at, EASE.out);
  const k = Math.max(0, t) / 14;
  return <>
    <div style={{ position: 'absolute', left: x - 34 + (1 - come) * 120, top: y - 34 + (1 - come) * 160, width: 68, height: 68, borderRadius: 99, background: 'rgba(255,255,255,0.85)', boxShadow: '0 8px 24px rgba(0,0,0,0.4)', opacity: t > 6 ? 1 - (t - 6) / 8 : 1, transform: `scale(${t >= 0 && t < 4 ? 0.85 : 1})` }} />
    {t >= 0 ? <div style={{ position: 'absolute', left: x - 30 - 70 * k, top: y - 30 - 70 * k, width: 60 + 140 * k, height: 60 + 140 * k, borderRadius: 999, border: `6px solid rgba(255,255,255,${1 - k})` }} /> : null}
  </>;
};

const Tools: React.FC<{ g: Geo }> = ({ g }) => {
  const f = useCurrentFrame();
  const screens = [
    { src: T('fiche'), from: S.cree.from },
    { src: T('map'), from: S.diffuse.from },
    { src: T('form-vue'), from: S.inscris.from },
    { src: T('pdocs-avant'), from: S.docs.from },
    { src: T('pdocs-apres'), from: bf(38) },
    { src: T('odocs-avant'), from: bf(39) },
    { src: T('odocs-apres'), from: bf(40.5) + 3 },
    { src: T('paie-avant'), from: bf(44) },
    { src: T('paie-apres'), from: bf(46) + 4 },
    { src: T('gestion'), from: S.camp.from },
    { src: T('qr'), from: S.jourj.from },
    { src: T('jourj'), from: bf(56) },
    { src: T('export'), from: S.exporte.from },
  ];
  const odo = f >= S.paie.from && f < bf(44);
  const enter = f < S.paie.from ? S.cree.from : bf(44);
  const pills = ['Carte', 'Agenda', 'Alertes e-mail', 'Partage'];
  const pillPos = [[90, 990], [700, 1120], [120, 1430], [700, 1560]];
  const campPills = ['Pension complète', 'Pensionnaire', 'Groupe U13', 'Dortoir A'];
  const campPos = [[70, 900], [600, 1060], [80, 1460], [640, 1600]];
  const files = [{ e: 'XLSX', c: '#2E7D4F' }, { e: 'PDF', c: C.accent }, { e: 'CSV', c: '#5A5248' }];
  const fileTo = [[290, 1560, -12], [540, 1620, 0], [790, 1560, 12]];
  const qrTo = { x: 540, y: 1180, s: 5 };
  return (
    <AbsoluteFill>
      <Backdrop g={g} />
      {!odo ? <Phone g={g} screens={screens} enter={enter} zoom={inS(f, S.diffuse) ? { at: bf(26), fx: 255, fy: 388, to: 2.6 } : undefined} /> : null}

      {inS(f, S.cree) ? <>
        <Caption g={g} at={S.cree.from + 4} num="01" title="Crée ta fiche" sub="Affiche, dates, lieu, tarifs. En ligne après validation." />
        <Pop g={g} img={T('poster-el')} r={L.fiche.poster} at={bf(20)} back={bf(23) + 8} beam radius={12} to={{ x: 540, y: 1210, s: 1.95, rot: 8 }} />
      </> : null}

      {inS(f, S.diffuse) ? <>
        <Caption g={g} at={S.diffuse.from + 2} num="02" title="Diffuse-le" sub="Sur la carte, l'agenda et les alertes e-mail." />
        {pills.map((p, i) => { const at = bf(27) + i * 6; if (f < at) return null; const t = ramp(f, at, at + 10, EASE.pop); return <div key={p} style={{ position: 'absolute', left: pillPos[i][0], top: pillPos[i][1], transform: `scale(${t})`, transformOrigin: '0 50%' }}><Pill text={p} size={42} strong={i === 0} /></div>; })}
      </> : null}

      {inS(f, S.inscris) ? <>
        <Caption g={g} at={S.inscris.from + 2} num="03" title="Ils s'inscrivent" sub="Tarifs, repas, hébergement et tes questions." />
        <Pop g={g} img={T('form-tarif')} r={L['form-vue'].tarif} at={bf(31)} to={{ x: 470, y: 1120, s: 2.3, rot: -5 }} radius={10} />
        <Pop g={g} img={T('form-heb')} r={L['form-vue'].heb} at={bf(32)} to={{ x: 600, y: 1450, s: 2.3, rot: 4 }} radius={10} />
        <Pop g={g} img={T('form-total')} r={L['form-vue'].total} at={bf(33)} to={{ x: 760, y: 1730, s: 7, rot: -4 }} radius={6} />
      </> : null}

      {inS(f, S.docs) ? <>
        <Caption g={g} at={S.docs.from + 2} num="04" title="Documents" sub="Autorisation parentale, droit à l'image : déposés en ligne, validés en un clic." />
        <Pop g={g} img={T('pdocs-avant-el')} img2={T('pdocs-apres-el')} swapAt={bf(38)} r={L['pdocs-avant'].docs} at={bf(36) + 10} back={bf(39) - 6} radius={10} to={{ x: 540, y: 1200, s: 2.7, rot: -3 }} />
        {f >= bf(36) + 18 && f < bf(39) - 6 ? <Tag text="CÔTÉ FAMILLE" x={130} y={920} at={bf(36) + 18} /> : null}
        <Pop g={g} img={T('odocs-avant-el')} img2={T('odocs-apres-el')} swapAt={bf(40.5)} r={L['odocs-avant'].docs} at={bf(39) + 8} radius={10} to={{ x: 540, y: 1200, s: 2.9, rot: 3 }}>
          <div style={{ position: 'absolute', inset: -8, border: `8px solid ${C.green}`, borderRadius: 14, opacity: interpolate(f, [bf(40.5), bf(40.5) + 3, bf(40.5) + 14], [0, 1, 0], clamp) }} />
        </Pop>
        {f >= bf(39) + 16 ? <Tag text="CÔTÉ ORGANISATEUR" x={110} y={940} at={bf(39) + 16} color={C.asphalt3} /> : null}
        <Tap x={390} y={1085} at={bf(40.5)} />
      </> : null}

      {odo ? (
        <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center', flexDirection: 'column' }}>
          <Backdrop g={g} glow={1.2} />
          <div style={{ position: 'relative', transform: `scale(${interpolate(f - S.paie.from, [0, 5, 8], [1.3, 0.97, 1], clamp)})` }}>
            <Odometer digits={[3, 8]} at={S.paie.from} size={400} color={C.chalk} />
          </div>
          <div style={{ position: 'relative', fontFamily: F.display, fontSize: 120, color: C.chalk, textTransform: 'uppercase', marginTop: 10, opacity: ramp(f, S.paie.from + 16, S.paie.from + 24) }}>Inscrits</div>
          <div style={{ position: 'relative', fontFamily: F.body, fontWeight: 500, fontSize: 46, color: C.chalkDim, marginTop: 10, opacity: ramp(f, S.paie.from + 22, S.paie.from + 30) }}>sur 48 places · tout dans ton tableau de bord</div>
        </AbsoluteFill>
      ) : null}
      {f >= bf(44) && f < S.paie.to ? <>
        <Caption g={g} at={bf(44)} num="05" title="Paiements" sub="Qui a payé, qui doit encore : un clic sur « Paiement reçu »." />
        <Pop g={g} img={T('paie-avant-el')} img2={T('paie-apres-el')} swapAt={bf(46)} r={L['paie-avant'].paie} at={bf(44) + 14} radius={10} to={{ x: 540, y: 1250, s: 3.2, rot: -2 }}>
          <div style={{ position: 'absolute', inset: -8, border: `8px solid ${C.green}`, borderRadius: 14, opacity: interpolate(f, [bf(46), bf(46) + 3, bf(46) + 16], [0, 1, 0], clamp) }} />
        </Pop>
        <Tap x={832} y={1250} at={bf(46)} />
      </> : null}

      {inS(f, S.camp) ? <>
        <Caption g={g} at={S.camp.from + 2} num="06" title="Repas & chambres" size={104} sub="Formules, dortoirs, groupes : chaque enfant à sa place." />
        {campPills.map((p, i) => { const at = bf(49) + i * 8; if (f < at) return null; const t = ramp(f, at, at + 10, EASE.pop); return <div key={p} style={{ position: 'absolute', left: campPos[i][0], top: campPos[i][1], transform: `scale(${t})`, transformOrigin: '0 50%' }}><Pill text={p} size={46} strong={i === 3} /></div>; })}
      </> : null}

      {inS(f, S.jourj) ? <>
        <Caption g={g} at={S.jourj.from + 2} num="07" title="Jour J" sub="Un QR code par enfant. Tu scannes, c'est pointé." />
        <Pop g={g} img={T('qr-el')} r={L.qr.qr} at={bf(54)} to={{ ...qrTo, rot: 0 }} radius={4}>
          {f >= bf(55) ? (() => { const sweep = ramp(f, bf(55), bf(55) + 18, EASE.inOut); return <>
            {[[0, 0], [1, 0], [0, 1], [1, 1]].map(([cx, cy], i) => <div key={i} style={{ position: 'absolute', left: cx ? undefined : -22, right: cx ? -22 : undefined, top: cy ? undefined : -22, bottom: cy ? -22 : undefined, width: 70, height: 70, borderColor: C.accent, borderStyle: 'solid', borderWidth: `${cy ? 0 : 9}px ${cx ? 9 : 0}px ${cy ? 9 : 0}px ${cx ? 0 : 9}px`, opacity: ramp(f, bf(55), bf(55) + 4) }} />)}
            {sweep < 1 ? <div style={{ position: 'absolute', left: -10, right: -10, top: `${sweep * 100}%`, height: 6, background: C.accent, boxShadow: '0 0 30px 8px rgba(179,42,59,0.6)' }} /> : null}
          </>; })() : null}
        </Pop>
        {f >= bf(56) ? (() => { const t = f - bf(56); const s = t < 4 ? interpolate(t, [0, 4], [1.4, 0.96], { ...clamp, easing: EASE.out }) : interpolate(t, [4, 7], [0.96, 1], clamp);
          return <div style={{ position: 'absolute', left: qrTo.x - 380, width: 760, top: qrTo.y + 330 - 40, textAlign: 'center' }}><span style={{ display: 'inline-block', background: C.green, color: '#fff', fontFamily: F.display, fontSize: 120, padding: '6px 34px', borderRadius: 16, transform: `scale(${s}) rotate(-6deg)`, boxShadow: '0 20px 60px rgba(0,0,0,0.5)', textTransform: 'uppercase' }}>Présent ✓</span></div>; })() : null}
      </> : null}

      {inS(f, S.exporte) ? <>
        <Caption g={g} at={S.exporte.from + 2} num="08" title="Exporte" sub="Listes en Excel, PDF ou CSV, en un clic." />
        <Pop g={g} img={T('export-menu')} r={L.export.menu} at={bf(60)} to={{ x: 540, y: 1120, s: 3.2, rot: -4 }} radius={8} />
        {files.map((fl, i) => { const at = bf(60) + 10 + [0, 5, 9][i]; if (f < at) return null; const t = ramp(f, at, at + 12, EASE.fly); const [tx, ty, tr] = fileTo[i];
          return <div key={fl.e} style={{ position: 'absolute', left: lerp(540, tx, t) - 105, top: lerp(1120, ty, t) - 130, transform: `rotate(${tr * t}deg) scale(${lerp(0.3, 1, Math.min(1, t))})` }}><FileChip ext={fl.e} color={fl.c} size={210} /></div>; })}
      </> : null}
    </AbsoluteFill>
  );
};

/* ---------- 7. Fin ---------- */
const FEATURES = ['Tous types d\'événements', 'Formulaire sur mesure', 'Documents légaux', 'Paiements', 'Repas & chambres', 'QR code', 'Messages', 'Exports'];
const FEAT_POS = [[80, 700], [440, 820], [110, 940], [520, 1060], [90, 1180], [560, 1300], [150, 1420], [560, 1540]];
const GROUP = [
  { img: 'poster-el', w: 300, h: 400, x: 240, y: 500, rot: -6, dx: -600, dy: -200 },
  { img: 'odocs-apres-el', w: 400, h: 174, x: 800, y: 470, rot: 5, dx: 600, dy: -250 },
  { img: 'paie-apres-el', w: 520, h: 65, x: 800, y: 640, rot: -3, dx: 700, dy: 0 },
  { img: 'form-heb', w: 480, h: 150, x: 540, y: 1420, rot: -2, dx: 0, dy: 700 },
  { img: 'qr-el', w: 220, h: 222, x: 230, y: 1700, rot: 6, dx: -500, dy: 400 },
  { img: 'export-menu', w: 300, h: 189, x: 840, y: 1700, rot: -5, dx: 500, dy: 400 },
];
const Outro: React.FC<{ g: Geo }> = ({ g }) => {
  const f = useCurrentFrame();
  const s0 = S.outro.from, G0 = bf(66), LOGO = bf(69);
  const pillsOut = ramp(f, G0, G0 + 10, EASE.push);
  const craneT = ramp(f, G0, G0 + 40, EASE.inOut);
  const recede = ramp(f, LOGO, LOGO + 8);
  const lt = f - LOGO;
  const logoS = lt < 0 ? 0 : lt < 5 ? interpolate(lt, [0, 5], [1.3, 0.97], { ...clamp, easing: EASE.out }) : interpolate(lt, [5, 8], [0.97, 1], clamp);
  const stage = interpolate(f, [LOGO, LOGO + 8, LOGO + 16], [0, 0.6, 0.35], clamp);
  const tag = ramp(f, bf(70), bf(70) + 10, EASE.enter);
  const url = ramp(f, bf(70) + 10, bf(70) + 20, EASE.enter);
  const logoY = 900;
  return (
    <AbsoluteFill>
      <Backdrop g={g} glow={0.9} />
      {f < G0 + 10 ? <>
        <div style={{ position: 'absolute', left: 0, width: g.W, top: 420, textAlign: 'center', fontFamily: F.display, fontSize: 170, color: C.chalk, textTransform: 'uppercase', opacity: 1 - pillsOut, transform: `scale(${interpolate(f - s0, [0, 5, 8], [1.25, 0.98, 1], clamp)})` }}>Tout est là.</div>
        {FEATURES.map((t, i) => { const at = s0 + 6 + i * 4; if (f < at) return null; const k = ramp(f, at, at + 10, EASE.pop); return <div key={t} style={{ position: 'absolute', left: FEAT_POS[i][0], top: FEAT_POS[i][1] + (f - at) * -0.3, transform: `scale(${k * (1 - pillsOut)})`, opacity: 1 - pillsOut }}><Pill text={t} size={40} strong={i === 0} /></div>; })}
      </> : null}
      {f >= G0 ? (
        <AbsoluteFill style={{ transform: `perspective(1400px) rotateX(${4 * (1 - craneT)}deg) scale(${1.06 - 0.06 * craneT + 0.03 * ramp(f, G0 + 40, DURATION_V3, EASE.inOut)})`, transformOrigin: '50% 45%' }}>
          <AbsoluteFill style={{ background: `radial-gradient(700px 500px at 50% ${logoY / g.H * 100}%, rgba(179,42,59,${stage}), transparent 70%)` }} />
          {GROUP.map((el, i) => { const cue = G0 + i * 3; if (f < cue) return null; const t = ramp(f, cue, cue + 12, EASE.fly);
            return <div key={el.img} style={{ position: 'absolute', left: el.x + el.dx * (1 - t) - el.w / 2, top: el.y + el.dy * (1 - t) - el.h / 2, width: el.w, height: el.h, transform: `rotate(${el.rot * (2 - t)}deg) scale(${1.12 - 0.12 * t})`, opacity: (1 - 0.18 * recede) * ramp(f, cue, cue + 3) }}>
              <div style={{ position: 'absolute', inset: 0, borderRadius: 12, overflow: 'hidden', boxShadow: '0 24px 60px rgba(0,0,0,0.55)' }}><Img src={staticFile(`tex/${T(el.img)}.png`)} style={{ width: '100%', height: '100%' }} /></div>
            </div>; })}
          {f >= LOGO ? <div style={{ position: 'absolute', left: 0, width: g.W, top: logoY - 105, display: 'flex', justifyContent: 'center' }}>
            <div style={{ padding: '26px 40px', borderRadius: 30, background: C.paper, transform: `scale(${logoS}) rotate(-1.5deg)`, boxShadow: '0 40px 120px rgba(0,0,0,0.6)' }}><Img src={staticFile('tex/logo.png')} style={{ width: 640, display: 'block' }} /></div>
          </div> : null}
          <div style={{ position: 'absolute', left: 0, width: g.W, top: logoY + 150, textAlign: 'center', fontFamily: F.display, fontSize: 96, color: C.chalk, textTransform: 'uppercase', letterSpacing: 2, opacity: tag, transform: `translateY(${(1 - tag) * 24}px)` }}>Créer · Diffuser · Gérer</div>
          <div style={{ position: 'absolute', left: 0, width: g.W, top: logoY + 270, textAlign: 'center', fontFamily: F.body, fontWeight: 600, fontSize: 52, color: C.chalk, opacity: url, transform: `translateY(${(1 - url) * 20}px)` }}>ebok.fr</div>
        </AbsoluteFill>
      ) : null}
    </AbsoluteFill>
  );
};

/* ====================================================================
   SFX — `from` = image visée ; la montée de chaque fichier est compensée.
   ==================================================================== */
type Sfx = { from: number; src: string; volume: number; dur?: number; note: string };
export const LAG: Record<string, number> = {
  'air-woosh-quick': 7, 'bass-hit-short': 2, 'camera-shutter-hard': 3, 'hit-blow': 4, 'impact-cine-big': 65,
  'impact-deep-whoosh': 13, 'impact-zoom-quick': 7, 'lock-quick': 2, 'paper-move-quick': 4, 'paper-slide': 4,
  'shimmer-sparkle-sweep': 27, 'sparkle': 43, 'switch-click-quick': 1, 'switch-tap': 3, 'swoosh-quick': 9,
  'transition-snap': 3, 'whoosh-big': 15, 'whoosh-fast': 12, 'riser-cine': 0,
};
const OUT_OFFSET = 1;
export const SFX3: Sfx[] = [
  ...[0, 1, 2, 3].map((b, i) => ({ from: bf(b) + 6, src: i % 2 ? 'bass-hit-short' : 'hit-blow', volume: 0.32 - i * 0.02, note: `type ${i + 1}` })),
  ...[4, 5, 6, 7].map((b, i) => ({ from: bf(b) + 6, src: i % 2 ? 'bass-hit-short' : 'hit-blow', volume: 0.28 - i * 0.02, note: `fenêtre ${i + 1}` })),
  { from: SLAMS3[0], src: 'impact-cine-big', volume: 0.55, dur: 60, note: 'CHOC 1' },
  { from: SLAMS3[0] + 1, src: 'whoosh-big', volume: 0.35, note: 'fenêtres soufflées' },
  { from: bf(11), src: 'swoosh-quick', volume: 0.3, note: 'courbes' },
  { from: bf(14), src: 'sparkle', volume: 0.32, dur: 40, note: 'absorption EBOK' },
  { from: bf(16) + 8, src: 'whoosh-fast', volume: 0.32, note: "l'affiche du camp monte" },
  { from: bf(19), src: 'air-woosh-quick', volume: 0.32, note: 'téléphone' },
  { from: bf(20), src: 'whoosh-fast', volume: 0.3, note: 'affiche décolle' },
  { from: bf(20) + 10, src: 'shimmer-sparkle-sweep', volume: 0.2, dur: 24, note: 'liseré' },
  { from: bf(23) + 21, src: 'transition-snap', volume: 0.36, note: 'affiche reposée' },
  { from: bf(26), src: 'impact-zoom-quick', volume: 0.45, note: 'zoom Lyon' },
  { from: bf(27), src: 'switch-click-quick', volume: 0.24, note: 'pastille 1' },
  { from: bf(27) + 12, src: 'switch-tap', volume: 0.18, note: 'pastille 3' },
  { from: bf(31), src: 'paper-move-quick', volume: 0.38, note: 'tarif sort' },
  { from: bf(32), src: 'paper-slide', volume: 0.32, note: 'hébergement sort' },
  { from: bf(33), src: 'paper-move-quick', volume: 0.28, note: 'total sort' },
  { from: bf(36) + 10, src: 'paper-slide', volume: 0.34, note: 'documents (famille)' },
  { from: bf(38), src: 'switch-tap', volume: 0.3, note: 'déposé' },
  { from: bf(39) + 8, src: 'paper-move-quick', volume: 0.32, note: 'documents (orga)' },
  { from: bf(40.5), src: 'switch-click-quick', volume: 0.45, note: 'Valider' },
  { from: SLAMS3[1], src: 'impact-deep-whoosh', volume: 0.5, dur: 50, note: 'CHOC 2 : compteur' },
  { from: SLAMS3[1] + 6 + 17, src: 'lock-quick', volume: 0.3, dur: 18, note: 'chiffre 1' },
  { from: SLAMS3[1] + 13 + 17, src: 'lock-quick', volume: 0.26, dur: 18, note: 'chiffre 2' },
  { from: bf(44) + 14, src: 'whoosh-fast', volume: 0.28, note: 'bloc paiement sort' },
  { from: bf(46), src: 'switch-click-quick', volume: 0.5, note: 'Paiement reçu' },
  ...[0, 1, 2, 3].map((i) => ({ from: bf(49) + i * 8, src: i % 2 ? 'switch-tap' : 'switch-click-quick', volume: 0.26 - i * 0.03, note: `pastille camp ${i + 1}` })),
  { from: bf(54), src: 'whoosh-big', volume: 0.3, note: 'QR sort' },
  { from: bf(55), src: 'shimmer-sparkle-sweep', volume: 0.24, dur: 20, note: 'scan' },
  { from: bf(56), src: 'camera-shutter-hard', volume: 0.45, note: 'PRÉSENT' },
  { from: bf(60), src: 'switch-tap', volume: 0.3, note: 'menu export' },
  { from: bf(60) + 10, src: 'paper-slide', volume: 0.3, note: 'fichier 1' },
  { from: bf(60) + 15, src: 'paper-slide', volume: 0.24, note: 'fichier 2' },
  { from: bf(60) + 19, src: 'paper-move-quick', volume: 0.2, note: 'fichier 3' },
  { from: bf(63), src: 'air-woosh-quick', volume: 0.3, note: 'Tout est là' },
  { from: bf(66) - 20, src: 'riser-cine', volume: 0.32, dur: bf(69) - bf(66) + 20, note: 'montée vers le logo' },
  { from: bf(66), src: 'whoosh-big', volume: 0.3, note: 'photo de groupe' },
  { from: SLAMS3[2], src: 'impact-deep-whoosh', volume: 0.6, dur: 69, note: 'CHOC 3 : logo' },
  { from: bf(70), src: 'sparkle', volume: 0.3, dur: 40, note: 'slogan' },
];

export const PromoV3: React.FC<{ bgm: boolean }> = ({ bgm }) => {
  const f = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const g = geoFor(width, height);
  const sh = shakeAt(f, SLAMS3);
  return (
    <AbsoluteFill style={{ background: C.asphalt, overflow: 'hidden' }}>
      <style>{`
        @font-face { font-family: EbokImpact; src: url(${staticFile('fonts/Impact.ttf')}); }
        @font-face { font-family: Archivo; font-weight: 500; src: url(${staticFile('fonts/archivo-500.woff2')}); }
        @font-face { font-family: Archivo; font-weight: 600 700; src: url(${staticFile('fonts/archivo-700.woff2')}); }
        @font-face { font-family: JetBrainsMono; font-weight: 700; src: url(${staticFile('fonts/jbm-700.woff2')}); }
      `}</style>
      <AbsoluteFill style={{ transform: `translate(${sh.x}px, ${sh.y}px)` }}>
        {inS(f, S.types) ? <Types g={g} /> : null}
        {f >= S.juggle.from && f < S.merge.from ? <Juggle g={g} /> : null}
        {inS(f, S.stop) ? <Stop g={g} /> : null}
        {inS(f, S.merge) ? <Merge g={g} /> : null}
        {inS(f, S.exemple) ? <Exemple g={g} /> : null}
        {f >= S.cree.from && f < S.outro.from ? <Tools g={g} /> : null}
        {f >= S.outro.from ? <Outro g={g} /> : null}
      </AbsoluteFill>
      {bgm ? <Audio src={staticFile('audio/bgm.mp3')} startFrom={BGM_START_V3} volume={(fr) => 0.42 * interpolate(fr, [0, 6, DURATION_V3 - 30, DURATION_V3], [0, 1, 1, 0], clamp)} /> : null}
      {SFX3.map((s, i) => (
        <Sequence key={i} from={Math.max(0, s.from - (LAG[s.src] ?? 0) - OUT_OFFSET)} durationInFrames={(s.dur ?? 45) + (LAG[s.src] ?? 0)}>
          <Audio src={staticFile(`audio/${s.src}.mp3`)} volume={s.volume} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
