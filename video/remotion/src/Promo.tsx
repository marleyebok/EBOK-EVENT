import React from 'react';
import { AbsoluteFill, Audio, Img, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { AppKind, AppWindow, Backdrop, Caption, FileChip, Glyph, Odometer, Phone, Pill, Pop, Stomp } from './parts';
import { BGM_START_FRAME, C, DURATION, EASE, F, Geo, LAYOUT, bf, clamp, geoFor, lerp, ramp, shakeAt } from './lib';

/* ====================================================================
   SHOTS : seule source de vérité du minutage (en temps musicaux).
   Grands chocs plein cadre (R4, ≤ 3, ≥ 16 temps d'écart) : b5, b23, b40.
   ==================================================================== */
export const SHOTS = {
  chaos: { from: bf(0), to: bf(5) },
  stop: { from: bf(5), to: bf(8) },
  merge: { from: bf(8), to: bf(12) },
  cree: { from: bf(12), to: bf(16) },
  diffuse: { from: bf(16), to: bf(19) },
  inscris: { from: bf(19), to: bf(23) },
  gere: { from: bf(23), to: bf(27) },
  jourj: { from: bf(27), to: bf(31) },
  exporte: { from: bf(31), to: bf(34) },
  outro: { from: bf(34), to: DURATION },
};
export const SLAMS = [bf(5), bf(23), bf(40)];

const inShot = (f: number, s: { from: number; to: number }) => f >= s.from && f < s.to;

/* ---------------- 1. Le bricolage ---------------- */
const KINDS: AppKind[] = ['tableur', 'formulaire', 'discussion', 'mails'];
const WORDS = [
  { t: 'Organiser\nun tournoi ?', b: 0 },
  { t: 'Un tableur.', b: 1 },
  { t: 'Un formulaire.', b: 2 },
  { t: '3 groupes\nde discussion.', b: 3 },
  { t: '200 mails.', b: 4 },
];
const winPos = (g: Geo) => g.vertical
  ? [{ x: 300, y: 800, r: -6 }, { x: 770, y: 1060, r: 5 }, { x: 330, y: 1360, r: 4 }, { x: 740, y: 1610, r: -5 }]
  : [{ x: 420, y: 360, r: -6 }, { x: 1500, y: 380, r: 5 }, { x: 560, y: 790, r: 4 }, { x: 1390, y: 800, r: -4 }];

const Chaos: React.FC<{ g: Geo }> = ({ g }) => {
  const f = useCurrentFrame();
  // fond qui flashe à chaque mot tamponné (cel-flash-stomp : seul le fond bouge)
  let bg = C.asphalt;
  for (const w of WORDS) {
    const ft = f - (bf(w.b) + 6);
    if (ft >= 0 && ft < 6 && Math.floor(ft / 2) % 2 === 0) bg = C.bordeauxDeep;
  }
  const blast = ramp(f, SHOTS.stop.from, SHOTS.stop.from + 16, EASE.push);
  const ww = g.vertical ? 600 : 560;
  return (
    <AbsoluteFill style={{ background: bg }}>
      {KINDS.map((k, i) => {
        const at = bf(i + 1);
        if (f < at) return null;
        const p = winPos(g)[i];
        const t = ramp(f, at, at + 6, EASE.out);
        const s = lerp(1.15, 1, t);
        // explosion vers l'extérieur au choc
        const dx = (p.x - g.W / 2) * 2.2 * blast, dy = (p.y - g.H / 2) * 2.2 * blast;
        return (
          <div key={k} style={{ position: 'absolute', left: p.x - ww / 2 + dx, top: p.y - 170 + dy, transform: `scale(${s * (1 + blast * 0.3)}) rotate(${p.r * (1 + blast * 4)}deg)`, opacity: 1 - blast, filter: `blur(${blast * 10}px)` }}>
            <AppWindow kind={k} w={ww} />
          </div>
        );
      })}
      {f < SHOTS.stop.from ? <AbsoluteFill style={{ background: 'radial-gradient(closest-side, rgba(22,21,19,0.6), rgba(22,21,19,0))', opacity: 0.9 }} /> : null}
      {WORDS.map((w, i) => (
        <Stomp key={i} text={w.t} at={bf(w.b)} until={i < WORDS.length - 1 ? bf(WORDS[i + 1].b) : SHOTS.stop.from} rot={i % 2 ? -2.5 : 2.5} size={g.vertical ? (w.t.includes('\n') ? 132 : 150) : 170} y={g.vertical ? 300 : g.H / 2 - (w.t.includes('\n') ? 170 : 90)} W={g.W} />
      ))}
    </AbsoluteFill>
  );
};

/* ---------------- 2. ARRÊTE DE BRICOLER ---------------- */
const Stop: React.FC<{ g: Geo }> = ({ g }) => {
  const f = useCurrentFrame();
  const t = f - SHOTS.stop.from;
  const s = t < 5 ? interpolate(t, [0, 5], [1.35, 0.97], { ...clamp, easing: EASE.out }) : interpolate(t, [5, 8], [0.97, 1], clamp);
  const sub = ramp(f, bf(6.5), bf(6.5) + 12);
  return (
    <AbsoluteFill style={{ background: C.bordeaux, alignItems: 'center', justifyContent: 'center', flexDirection: 'column' }}>
      <div style={{ fontFamily: F.display, fontSize: g.vertical ? 210 : 230, lineHeight: 0.92, color: C.chalk, textAlign: 'center', textTransform: 'uppercase', transform: `scale(${s}) rotate(-2deg)` }}>Arrête de<br />bricoler.</div>
      <div style={{ marginTop: 50, fontFamily: F.body, fontWeight: 500, fontSize: g.vertical ? 52 : 50, color: C.chalk, opacity: sub * 0.85, transform: `translateY(${(1 - sub) * 20}px)` }}>Une seule appli pour tout faire.</div>
    </AbsoluteFill>
  );
};

/* ---------------- 3. Convergence vers EBOK (bezier-source-converge-merge) ---------------- */
const LABELS: Record<AppKind, string> = { tableur: 'Tableur', formulaire: 'Formulaire', discussion: 'Discussions', mails: 'Mails' };
const cubic = (p0: number[], p1: number[], p2: number[], p3: number[], u: number) => {
  const v = 1 - u;
  return [0, 1].map((k) => v * v * v * p0[k] + 3 * v * v * u * p1[k] + 3 * v * u * u * p2[k] + u * u * u * p3[k]);
};
const Merge: React.FC<{ g: Geo }> = ({ g }) => {
  const f = useCurrentFrame();
  const s0 = SHOTS.merge.from;
  const M = g.vertical ? [540, 1080] : [1240, 430];
  const srcs = KINDS.map((k, i) => (g.vertical ? [150 + i * 260, 640] : [300, 190 + i * 200]));
  const ctrl = (p: number[]) => (g.vertical ? [[p[0], p[1] + 260], [M[0], M[1] - 300]] : [[p[0] + 380, p[1]], [M[0] - 420, M[1]]]);
  const conv = interpolate(f, [s0 + 22, bf(11) - 2], [0, 1], { ...clamp, easing: EASE.inOut });
  const erase = ramp(f, bf(11), bf(11) + 10);
  const badgeIn = ramp(f, s0 + 8, s0 + 18);
  const bump = interpolate(f, [bf(11) - 2, bf(11) + 4, bf(11) + 10], [0, 1, 0], clamp);
  const node = g.vertical ? 150 : 132;
  const words = ['Tout.', 'Au même', 'endroit.'];
  return (
    <AbsoluteFill>
      <Backdrop g={g} glow={0.7} />
      <svg width={g.W} height={g.H} style={{ position: 'absolute', inset: 0 }}>
        {srcs.map((p, i) => {
          const [c1, c2] = ctrl(p);
          const d = `M ${p[0]} ${p[1]} C ${c1[0]} ${c1[1]} ${c2[0]} ${c2[1]} ${M[0]} ${M[1]}`;
          const draw = ramp(f, s0 + i * 3, s0 + i * 3 + 16);
          return <path key={i} d={d} fill="none" stroke={C.chalk} strokeOpacity={0.55} strokeWidth={3} pathLength={1} strokeDasharray={1} strokeDashoffset={erase > 0 ? -erase : 1 - draw} />;
        })}
        {/* paquets de données qui glissent vers EBOK */}
        {srcs.map((p, i) => {
          const [c1, c2] = ctrl(p);
          const u = ((f - s0) / 26 + i * 0.23) % 1;
          const q = cubic(p, c1, c2, M, u);
          const on = ramp(f, s0 + 10, s0 + 16) * (1 - ramp(f, bf(11) - 6, bf(11)));
          return <circle key={`d${i}`} cx={q[0]} cy={q[1]} r={9} fill={C.accent} opacity={on} />;
        })}
      </svg>
      {KINDS.map((k, i) => {
        const p = srcs[i];
        const [c1, c2] = ctrl(p);
        const q = cubic(p, c1, c2, M, conv);
        const size = conv < 0.75 ? lerp(node, node * 0.35, conv / 0.75) : lerp(node * 0.35, 0, (conv - 0.75) / 0.25);
        const appear = ramp(f, s0 + i * 3, s0 + i * 3 + 10, EASE.pop);
        if (size < 1) return null;
        return (
          <div key={k} style={{ position: 'absolute', left: q[0] - size / 2, top: q[1] - size / 2, width: size, height: size, transform: `scale(${appear})` }}>
            <div style={{ width: '100%', height: '100%', borderRadius: '50%', background: C.asphalt3, border: '2px solid rgba(239,233,222,0.25)', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 16px 40px rgba(0,0,0,0.5)' }}>
              <Glyph kind={k} size={size * 0.5} color={C.chalk} />
            </div>
            <div style={{ position: 'absolute', top: g.vertical ? -54 : size / 2 - 20, left: g.vertical ? '50%' : -230, width: g.vertical ? 260 : 210, marginLeft: g.vertical ? -130 : 0, textAlign: g.vertical ? 'center' : 'right', fontFamily: F.body, fontWeight: 600, fontSize: 34, color: C.chalkDim, opacity: 1 - conv * 2 }}>{LABELS[k]}</div>
          </div>
        );
      })}
      <div style={{ position: 'absolute', left: M[0] - (g.vertical ? 330 : 300), top: M[1] - (g.vertical ? 100 : 92), width: g.vertical ? 660 : 600, height: g.vertical ? 200 : 184, borderRadius: 28, background: C.paper, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: badgeIn, transform: `scale(${lerp(0.7, 1, badgeIn) * (1 + bump * 0.1)})`, boxShadow: `0 30px 90px rgba(0,0,0,0.5), 0 0 ${80 * bump}px rgba(179,42,59,${0.6 * bump})` }}>
        <Img src={staticFile('tex/logo.png')} style={{ width: g.vertical ? 560 : 510 }} />
      </div>
      <div style={{ position: 'absolute', left: g.vertical ? 0 : M[0] - 600, width: g.vertical ? g.W : 1200, top: g.vertical ? 1300 : 640, textAlign: 'center', fontFamily: F.display, fontSize: g.vertical ? 150 : 140, lineHeight: 1, color: C.chalk, textTransform: 'uppercase' }}>
        {words.map((w, i) => {
          const t = ramp(f, bf(10) + i * 6, bf(10) + i * 6 + 10, EASE.enter);
          return <span key={i} style={{ display: 'inline-block', margin: '0 18px', opacity: t, transform: `translateY(${(1 - t) * 40}px)`, color: i === 2 ? C.accent : C.chalk }}>{w}</span>;
        })}
      </div>
    </AbsoluteFill>
  );
};

/* ---------------- 4–9. Les outils, écran par écran ---------------- */
const Tools: React.FC<{ g: Geo }> = ({ g }) => {
  const f = useCurrentFrame();
  const L = LAYOUT;
  const V = g.vertical;
  const S = SHOTS;
  const screens = [
    { src: 'fiche', from: S.cree.from },
    { src: 'map', from: S.diffuse.from },
    { src: 'form-vue', from: S.inscris.from },
    { src: 'liste-attente', from: S.gere.from },
    { src: 'liste-validee', from: bf(26) + 8 },
    { src: 'qr', from: S.jourj.from },
    { src: 'jourj', from: bf(30) },
    { src: 'export', from: S.exporte.from },
  ];
  const showPhone = f >= S.cree.from && f < S.outro.from && !(f >= S.gere.from && f < bf(25));
  const pin = L.map.pin;
  const pills = ['Carte', 'Agenda', 'Alertes e-mail', 'Partage'];
  const pillPos = V ? [[90, 990], [700, 1120], [120, 1430], [700, 1560]] : [[140, 690], [380, 690], [140, 790], [530, 790]];
  const files = [{ e: 'XLSX', c: '#2E7D4F' }, { e: 'PDF', c: C.accent }, { e: 'CSV', c: '#5A5248' }];
  const fileTo = V ? [[290, 1560, -12], [540, 1620, 0], [790, 1560, 12]] : [[1240, 860, -12], [1508, 900, 0], [1776, 860, 12]];
  const em = L.export.menu;
  const emC = { x: g.px + (em.x + em.w / 2) * g.k, y: g.py + (em.y + em.h / 2) * g.k };
  const qrTo = V ? { x: 540, y: 1180, s: 5 } : { x: 1508, y: 520, s: 4.4 };
  const qrSize = 132 * qrTo.s;
  return (
    <AbsoluteFill>
      <Backdrop g={g} />
      {showPhone ? (
        <Phone g={g} screens={screens} enter={f < S.gere.from ? S.cree.from : bf(25)} zoom={inShot(f, S.diffuse) ? { at: bf(17), fx: pin.x + pin.w / 2, fy: pin.y + pin.h / 2, to: 2.6 } : undefined} />
      ) : null}

      {/* 01 Crée : l'affiche décolle */}
      {inShot(f, S.cree) ? <>
        <Caption g={g} at={S.cree.from + 4} num="01" title="Crée ta fiche" sub="Affiche, dates, lieu, tarifs. Publiée après validation." />
        <Pop g={g} img="poster-el" r={L.fiche.poster} at={bf(13)} back={bf(15) + 4} beam radius={12}
          to={V ? { x: 540, y: 1210, s: 1.95, rot: 8 } : { x: 1508, y: 540, s: 1.85, rot: 8 }} />
      </> : null}

      {/* 02 Diffuse : zoom éclair sur Montpellier + canaux */}
      {inShot(f, S.diffuse) ? <>
        <Caption g={g} at={S.diffuse.from + 2} num="02" title="Diffuse-la" sub="Sur la carte, l'agenda et les alertes e-mail." />
        {pills.map((p, i) => {
          const at = bf(17) + 12 + i * 3;
          const t = ramp(f, at, at + 10, EASE.pop);
          if (f < at) return null;
          return <div key={p} style={{ position: 'absolute', left: pillPos[i][0], top: pillPos[i][1], transform: `scale(${t})`, transformOrigin: '0 50%' }}><Pill text={p} size={V ? 40 : 30} strong={i === 0} /></div>;
        })}
      </> : null}

      {/* 03 Inscriptions : les blocs du formulaire sortent de l'écran */}
      {inShot(f, S.inscris) ? <>
        <Caption g={g} at={S.inscris.from + 2} num="03" title="Ils s'inscrivent" sub="Ton formulaire : équipes, tarifs, tes questions." />
        <Pop g={g} img="form-equipe" r={L['form-vue'].equipe} at={bf(20)} to={V ? { x: 350, y: 1230, s: 2.0, rot: -6 } : { x: 1460, y: 470, s: 1.6, rot: -6 }} radius={10} />
        <Pop g={g} img="form-total" r={L['form-vue'].total} at={bf(21)} fadeIn={4} to={V ? { x: 800, y: 1740, s: 7, rot: -4 } : { x: 1720, y: 930, s: 5.5, rot: -4 }} radius={6} />
      </> : null}

      {/* 04 Gère : compteur puis une équipe validée */}
      {f >= S.gere.from && f < bf(25) ? (
        <AbsoluteFill style={{ background: C.asphalt, alignItems: 'center', justifyContent: 'center', flexDirection: 'column' }}>
          <Backdrop g={g} glow={1.2} />
          <div style={{ position: 'relative', transform: `scale(${interpolate(f - S.gere.from, [0, 5, 8], [1.3, 0.97, 1], clamp)})` }}>
            <Odometer digits={[1, 3]} at={S.gere.from} size={V ? 400 : 360} color={C.chalk} />
          </div>
          <div style={{ position: 'relative', fontFamily: F.display, fontSize: V ? 120 : 110, color: C.chalk, textTransform: 'uppercase', marginTop: 10, opacity: ramp(f, S.gere.from + 18, S.gere.from + 26) }}>équipes inscrites</div>
          <div style={{ position: 'relative', fontFamily: F.body, fontWeight: 500, fontSize: V ? 46 : 42, color: C.chalkDim, marginTop: 10, opacity: ramp(f, S.gere.from + 24, S.gere.from + 32) }}>Chaque demande arrive dans ton tableau de bord.</div>
        </AbsoluteFill>
      ) : null}
      {f >= bf(25) && f < S.gere.to ? <>
        <Caption g={g} at={bf(25)} num="04" title="Tu valides" sub="Classe, suis les paiements, écris aux équipes." />
        <Pop g={g} img="row-attente" img2="row-validee" swapAt={bf(26)} r={L['liste-attente'].row} at={bf(25) + 8} back={bf(26) + 6} radius={0}
          to={V ? { x: 540, y: 1180, s: 2.7, rot: -3 } : { x: 1508, y: 480, s: 2.2, rot: -3 }}>
          <div style={{ position: 'absolute', inset: -6, border: `6px solid ${C.green}`, borderRadius: 10, opacity: interpolate(f, [bf(26), bf(26) + 3, bf(26) + 10], [0, 1, 0], clamp) }} />
        </Pop>
      </> : null}

      {/* 05 Jour J : le QR sort, scan, PRÉSENT */}
      {inShot(f, S.jourj) ? <>
        <Caption g={g} at={S.jourj.from + 2} num="05" title="Jour J" sub="Un QR code par équipe. Tu scannes, c'est pointé." />
        <Pop g={g} img="qr-el" r={L.qr.qr} at={bf(28)} to={{ ...qrTo, rot: 0 }} radius={4}>
          {f >= bf(29) ? (() => {
            const sweep = ramp(f, bf(29), bf(29) + 14, EASE.inOut);
            return <>
              {[[0, 0], [1, 0], [0, 1], [1, 1]].map(([cx, cy], i) => (
                <div key={i} style={{ position: 'absolute', left: cx ? undefined : -22, right: cx ? -22 : undefined, top: cy ? undefined : -22, bottom: cy ? -22 : undefined, width: 70, height: 70, borderColor: C.accent, borderStyle: 'solid', borderWidth: `${cy ? 0 : 9}px ${cx ? 9 : 0}px ${cy ? 9 : 0}px ${cx ? 0 : 9}px`, opacity: ramp(f, bf(29), bf(29) + 4) }} />
              ))}
              {sweep < 1 ? <div style={{ position: 'absolute', left: -10, right: -10, top: `${sweep * 100}%`, height: 6, background: C.accent, boxShadow: `0 0 30px 8px rgba(179,42,59,0.6)` }} /> : null}
            </>;
          })() : null}
        </Pop>
        {f >= bf(30) ? (() => {
          const t = f - bf(30);
          const s = t < 4 ? interpolate(t, [0, 4], [1.4, 0.96], { ...clamp, easing: EASE.out }) : interpolate(t, [4, 7], [0.96, 1], clamp);
          return (
            <div style={{ position: 'absolute', left: qrTo.x - 380, width: 760, top: qrTo.y + qrSize / 2 - 40, textAlign: 'center' }}>
              <span style={{ display: 'inline-block', background: C.green, color: '#fff', fontFamily: F.display, fontSize: V ? 120 : 100, padding: '6px 34px', borderRadius: 16, transform: `scale(${s}) rotate(-6deg)`, boxShadow: '0 20px 60px rgba(0,0,0,0.5)', textTransform: 'uppercase' }}>Présent ✓</span>
            </div>
          );
        })() : null}
      </> : null}

      {/* 06 Exporte : le menu sort, trois fichiers s'envolent */}
      {inShot(f, S.exporte) ? <>
        <Caption g={g} at={S.exporte.from + 2} num="06" title="Exporte" sub="Excel, PDF ou CSV, en un clic." />
        <Pop g={g} img="export-menu" r={em} at={bf(32)} to={V ? { x: 540, y: 1120, s: 3.2, rot: -4 } : { x: 1508, y: 470, s: 2.7, rot: -4 }} radius={8} />
        {files.map((fl, i) => {
          const at = bf(32) + 8 + [0, 4, 7][i];
          if (f < at) return null;
          const t = ramp(f, at, at + 10, EASE.fly);
          const src = V ? { x: 540, y: 1120 } : { x: 1508, y: 470 };
          const [tx, ty, tr] = fileTo[i];
          const size = V ? 210 : 170;
          return (
            <div key={fl.e} style={{ position: 'absolute', left: lerp(src.x, tx, t) - size / 2, top: lerp(src.y, ty, t) - size * 0.62, transform: `rotate(${tr * t}deg) scale(${lerp(0.3, 1, Math.min(1, t))})` }}>
              <FileChip ext={fl.e} color={fl.c} size={size} />
            </div>
          );
        })}
      </> : null}
      {/* repère pour l'œil : point d'origine du menu */}
      {inShot(f, S.exporte) && f < bf(32) ? <div style={{ position: 'absolute', left: emC.x - 4, top: emC.y - 4, width: 8, height: 8, opacity: 0 }} /> : null}
    </AbsoluteFill>
  );
};

/* ---------------- 10. Tout est là → photo de groupe → logo ---------------- */
const FEATURES = ['Formulaire sur mesure', 'Équipes', 'Tarifs & paiements', 'Repas & chambres', 'QR code', 'Messages', 'Exports', 'Co-organisateurs'];
const featPos = (g: Geo) => g.vertical
  ? [[80, 760], [600, 800], [140, 960], [560, 1010], [90, 1170], [520, 1220], [170, 1380], [560, 1420]]
  : [[180, 430], [760, 400], [1240, 440], [300, 600], [880, 580], [1360, 620], [460, 760], [1040, 760]];
type GroupEl = { img: string; w: number; h: number; x: number; y: number; rot: number; dx: number; dy: number };
const groupEls = (g: Geo): GroupEl[] => g.vertical
  ? [
    { img: 'poster-el', w: 300, h: 401, x: 240, y: 500, rot: -6, dx: -600, dy: -200 },
    { img: 'form-equipe', w: 290, h: 419, x: 850, y: 500, rot: 5, dx: 600, dy: -250 },
    { img: 'row-validee', w: 640, h: 277, x: 540, y: 1420, rot: -2, dx: 0, dy: 700 },
    { img: 'qr-el', w: 220, h: 222, x: 230, y: 1720, rot: 6, dx: -500, dy: 400 },
    { img: 'export-menu', w: 300, h: 189, x: 840, y: 1720, rot: -5, dx: 500, dy: 400 },
  ]
  : [
    { img: 'poster-el', w: 290, h: 388, x: 270, y: 560, rot: -6, dx: -600, dy: 0 },
    { img: 'form-equipe', w: 280, h: 404, x: 1650, y: 560, rot: 5, dx: 600, dy: 0 },
    { img: 'row-validee', w: 520, h: 225, x: 960, y: 930, rot: -2, dx: 0, dy: 500 },
    { img: 'qr-el', w: 190, h: 191, x: 560, y: 930, rot: 6, dx: -400, dy: 400 },
    { img: 'export-menu', w: 260, h: 164, x: 1370, y: 930, rot: -5, dx: 400, dy: 400 },
  ];

const Outro: React.FC<{ g: Geo }> = ({ g }) => {
  const f = useCurrentFrame();
  const s0 = SHOTS.outro.from;
  const G0 = bf(37);
  const LOGO = bf(40);
  const pillsOut = ramp(f, G0, G0 + 10, EASE.push);
  const craneT = ramp(f, G0, G0 + 40, EASE.inOut);
  const recede = ramp(f, LOGO, LOGO + 8);
  const lt = f - LOGO;
  const logoS = lt < 0 ? 0 : lt < 5 ? interpolate(lt, [0, 5], [1.3, 0.97], { ...clamp, easing: EASE.out }) : interpolate(lt, [5, 8], [0.97, 1], clamp);
  const stage = interpolate(f, [LOGO, LOGO + 8, LOGO + 16], [0, 0.6, 0.35], clamp);
  const tag = ramp(f, bf(41), bf(41) + 10, EASE.enter);
  const url = ramp(f, bf(41) + 8, bf(41) + 18, EASE.enter);
  const logoY = g.vertical ? 860 : 440;
  return (
    <AbsoluteFill>
      <Backdrop g={g} glow={0.9} />
      {/* Tout est là : les fonctions en pastilles */}
      {f < G0 + 10 ? <>
        <div style={{ position: 'absolute', left: 0, width: g.W, top: g.vertical ? 420 : 190, textAlign: 'center', fontFamily: F.display, fontSize: g.vertical ? 170 : 160, color: C.chalk, textTransform: 'uppercase', opacity: 1 - pillsOut, transform: `scale(${interpolate(f - s0, [0, 5, 8], [1.25, 0.98, 1], clamp)})` }}>Tout est là.</div>
        {FEATURES.map((t, i) => {
          const at = s0 + 6 + i * 3;
          if (f < at) return null;
          const p = featPos(g)[i];
          const k = ramp(f, at, at + 10, EASE.pop);
          const drift = (f - at) * -0.4;
          return <div key={t} style={{ position: 'absolute', left: p[0], top: p[1] + drift, transform: `scale(${k * (1 - pillsOut)})`, transformOrigin: '50% 50%', opacity: 1 - pillsOut }}><Pill text={t} size={g.vertical ? 42 : 34} strong={i === 0} /></div>;
        })}
      </> : null}
      {/* photo de groupe : chaque outil montré revient autour du logo */}
      {f >= G0 ? (
        <AbsoluteFill style={{ transform: `perspective(1400px) rotateX(${4 * (1 - craneT)}deg) scale(${1.06 - 0.06 * craneT + 0.03 * ramp(f, G0 + 40, DURATION, EASE.inOut)})`, transformOrigin: '50% 45%' }}>
          <AbsoluteFill style={{ background: `radial-gradient(${g.vertical ? '700px 500px' : '900px 420px'} at 50% ${logoY / g.H * 100}%, rgba(179,42,59,${stage}), transparent 70%)` }} />
          {groupEls(g).map((el, i) => {
            const cue = G0 + i * 3;
            if (f < cue) return null;
            const t = ramp(f, cue, cue + 12, EASE.fly);
            const x = el.x + el.dx * (1 - t), y = el.y + el.dy * (1 - t);
            const rot = el.rot * (2 - t);
            const sc = 1.12 - 0.12 * t;
            return (
              <div key={el.img} style={{ position: 'absolute', left: x - el.w / 2, top: y - el.h / 2, width: el.w, height: el.h, transform: `rotate(${rot}deg) scale(${sc})`, opacity: (1 - 0.18 * recede) * ramp(f, cue, cue + 3), filter: `saturate(${1 - 0.1 * recede})` }}>
                <div style={{ position: 'absolute', inset: 0, borderRadius: 12, overflow: 'hidden', boxShadow: '0 24px 60px rgba(0,0,0,0.55)' }}>
                  <Img src={staticFile(`tex/${el.img}.png`)} style={{ width: '100%', height: '100%' }} />
                </div>
              </div>
            );
          })}
          {f >= LOGO ? (
            <div style={{ position: 'absolute', left: 0, width: g.W, top: logoY - (g.vertical ? 105 : 95), display: 'flex', justifyContent: 'center' }}>
              <div style={{ padding: g.vertical ? '26px 40px' : '22px 36px', borderRadius: 30, background: C.paper, transform: `scale(${logoS}) rotate(-1.5deg)`, boxShadow: '0 40px 120px rgba(0,0,0,0.6)' }}>
                <Img src={staticFile('tex/logo.png')} style={{ width: g.vertical ? 640 : 600, display: 'block' }} />
              </div>
            </div>
          ) : null}
          <div style={{ position: 'absolute', left: 0, width: g.W, top: logoY + (g.vertical ? 150 : 135), textAlign: 'center', fontFamily: F.display, fontSize: g.vertical ? 96 : 84, color: C.chalk, textTransform: 'uppercase', letterSpacing: 2, opacity: tag, transform: `translateY(${(1 - tag) * 24}px)` }}>Créer · Diffuser · Gérer</div>
          <div style={{ position: 'absolute', left: 0, width: g.W, top: logoY + (g.vertical ? 270 : 240), textAlign: 'center', fontFamily: F.body, fontWeight: 600, fontSize: g.vertical ? 52 : 46, color: C.chalk, opacity: url, transform: `translateY(${(1 - url) * 20}px)` }}>
            ebok.fr
          </div>
        </AbsoluteFill>
      ) : null}
    </AbsoluteFill>
  );
};

/* ====================================================================
   SFX : chaque son est accroché à une action, en frames relatives aux temps.
   Batterie déjà forte dans la musique → effets sobres, 3 gros impacts seulement.
   ==================================================================== */
type Sfx = { from: number; src: string; volume: number; dur?: number; note: string };
/* Montée interne de chaque fichier (analysis/lag.py, en frames) : l'attaque d'un impact,
   le sommet d'un souffle. Le son démarre d'autant plus tôt pour frapper sur l'image visée,
   moins 1 f de décalage d'encodage AAC mesuré (aesthetic-rules S5). `from` = image visée. */
const LAG: Record<string, number> = {
  'air-woosh-quick': 7, 'bass-hit-short': 2, 'camera-shutter-hard': 3, 'hit-blow': 4, 'impact-cine-big': 65,
  'impact-deep-whoosh': 13, 'impact-zoom-quick': 7, 'lock-quick': 2, 'paper-move-quick': 4, 'paper-slide': 4,
  'shimmer-sparkle-sweep': 27, 'sparkle': 43, 'switch-click-quick': 1, 'switch-tap': 3, 'swoosh-quick': 9,
  'transition-snap': 3, 'whoosh-big': 15, 'whoosh-fast': 12, 'riser-cine': 0,
};
const OUT_OFFSET = 1;
export const SFX: Sfx[] = [
  { from: bf(0) + 6, src: 'hit-blow', volume: 0.32, note: 'mot tamponné 1' },
  { from: bf(1) + 6, src: 'bass-hit-short', volume: 0.3, note: 'mot 2 (alterné)' },
  { from: bf(2) + 6, src: 'hit-blow', volume: 0.27, note: 'mot 3' },
  { from: bf(3) + 6, src: 'bass-hit-short', volume: 0.24, note: 'mot 4' },
  { from: bf(4) + 6, src: 'hit-blow', volume: 0.22, note: 'mot 5' },
  { from: SLAMS[0], src: 'impact-cine-big', volume: 0.55, dur: 60, note: 'CHOC 1 : ARRÊTE DE BRICOLER' },
  { from: SLAMS[0] + 1, src: 'whoosh-big', volume: 0.35, note: 'les fenêtres explosent' },
  { from: bf(8), src: 'swoosh-quick', volume: 0.3, note: 'courbes qui se tracent' },
  { from: bf(11) - 2, src: 'sparkle', volume: 0.32, dur: 40, note: 'absorption dans EBOK' },
  { from: bf(12), src: 'air-woosh-quick', volume: 0.32, note: 'le téléphone entre' },
  { from: bf(13), src: 'whoosh-fast', volume: 0.32, note: "l'affiche décolle" },
  { from: bf(13) + 9, src: 'shimmer-sparkle-sweep', volume: 0.22, dur: 24, note: 'liseré lumineux' },
  { from: bf(15) + 13, src: 'transition-snap', volume: 0.38, note: "l'affiche se repose" },
  { from: bf(17), src: 'impact-zoom-quick', volume: 0.45, note: 'zoom éclair Montpellier' },
  { from: bf(17) + 12, src: 'switch-click-quick', volume: 0.26, note: 'pastille 1' },
  { from: bf(17) + 18, src: 'switch-tap', volume: 0.2, note: 'pastille 3' },
  { from: bf(20), src: 'paper-move-quick', volume: 0.4, note: 'bloc équipe sort' },
  { from: bf(21), src: 'paper-slide', volume: 0.34, note: 'total sort' },
  { from: SLAMS[1], src: 'impact-deep-whoosh', volume: 0.5, dur: 50, note: 'CHOC 2 : compteur' },
  { from: SLAMS[1] + 6 + 17, src: 'lock-quick', volume: 0.3, dur: 18, note: 'chiffre 1 verrouillé' },
  { from: SLAMS[1] + 13 + 17, src: 'lock-quick', volume: 0.26, dur: 18, note: 'chiffre 2 verrouillé' },
  { from: bf(25) + 8, src: 'whoosh-fast', volume: 0.28, note: 'la ligne se soulève' },
  { from: bf(26), src: 'switch-click-quick', volume: 0.45, note: 'Valider' },
  { from: bf(28), src: 'whoosh-big', volume: 0.3, note: 'le QR sort' },
  { from: bf(29), src: 'shimmer-sparkle-sweep', volume: 0.25, dur: 16, note: 'balayage du scan' },
  { from: bf(30), src: 'camera-shutter-hard', volume: 0.45, note: 'PRÉSENT' },
  { from: bf(32), src: 'switch-tap', volume: 0.3, note: 'menu export' },
  { from: bf(32) + 8, src: 'paper-slide', volume: 0.3, note: 'fichier 1' },
  { from: bf(32) + 12, src: 'paper-slide', volume: 0.24, note: 'fichier 2' },
  { from: bf(32) + 15, src: 'paper-move-quick', volume: 0.2, note: 'fichier 3' },
  { from: bf(34), src: 'air-woosh-quick', volume: 0.3, note: 'Tout est là' },
  { from: bf(37) - 20, src: 'riser-cine', volume: 0.32, dur: bf(40) - bf(37) + 20, note: 'montée vers le logo' },
  { from: bf(37), src: 'whoosh-big', volume: 0.3, note: 'photo de groupe' },
  { from: SLAMS[2], src: 'impact-deep-whoosh', volume: 0.6, dur: 69, note: 'CHOC 3 : logo (pic)' },
  { from: bf(41), src: 'sparkle', volume: 0.3, dur: 40, note: 'slogan' },
];

export const Promo: React.FC<{ bgm: boolean }> = ({ bgm }) => {
  const f = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const g = geoFor(width, height);
  const sh = shakeAt(f, SLAMS);
  const S = SHOTS;
  return (
    <AbsoluteFill style={{ background: C.asphalt, overflow: 'hidden' }}>
      <style>{`
        @font-face { font-family: EbokImpact; src: url(${staticFile('fonts/Impact.ttf')}); }
        @font-face { font-family: Archivo; font-weight: 500; src: url(${staticFile('fonts/archivo-500.woff2')}); }
        @font-face { font-family: Archivo; font-weight: 600 700; src: url(${staticFile('fonts/archivo-700.woff2')}); }
        @font-face { font-family: JetBrainsMono; font-weight: 700; src: url(${staticFile('fonts/jbm-700.woff2')}); }
      `}</style>
      <AbsoluteFill style={{ transform: `translate(${sh.x}px, ${sh.y}px)` }}>
        {f < S.merge.from ? <Chaos g={g} /> : null}
        {inShot(f, S.stop) ? <Stop g={g} /> : null}
        {inShot(f, S.merge) ? <Merge g={g} /> : null}
        {f >= S.cree.from && f < S.outro.from ? <Tools g={g} /> : null}
        {f >= S.outro.from ? <Outro g={g} /> : null}
      </AbsoluteFill>
      {bgm ? (
        <Audio src={staticFile('audio/bgm.mp3')} startFrom={BGM_START_FRAME}
          volume={(fr) => 0.42 * interpolate(fr, [0, 6, DURATION - 24, DURATION], [0, 1, 1, 0], clamp)} />
      ) : null}
      {SFX.map((s, i) => (
        <Sequence key={i} from={s.from - (LAG[s.src] ?? 0) - OUT_OFFSET} durationInFrames={(s.dur ?? 45) + (LAG[s.src] ?? 0)}>
          <Audio src={staticFile(`audio/${s.src}.mp3`)} volume={s.volume} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
