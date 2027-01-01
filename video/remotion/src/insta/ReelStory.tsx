import React from 'react';
import { AbsoluteFill, Audio, Freeze, Img, OffthreadVideo, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { EASE, FPS, Fonts, clamp, lerp, ramp } from './kit';
import { SousTitres } from './SousTitres';
import { GROUPES } from './sous-titres-v3';

/* ====================================================================
   Version story (9:16, ~26 s), tirée du réel V4 : moins détaillée.
   Accroche → EBOK.fr → la carte → « Tu organises ? » (l'IA) → fin.
   La voix (voix-ledy-v3.mp3) est reprise par phrases entières, posées
   bout à bout (SEGMENTS). Le contenu est réduit à 86 % pour rester hors
   des zones couvertes par l'interface des stories (haut et bas).
   ==================================================================== */
const s = (sec: number) => Math.round(sec * FPS);
const BG = '#F3EFE6';
const BX = '#9B1C2B';
const TAG = "'Sedgwick Ave Display', cursive";

/* Découpage (secondes de la vidéo finale) */
/* Phrases de la voix : [début, fin] dans la prise, posée à `at` dans la vidéo */
const SEGMENTS = [
  { a: 0.1, b: 6.56, at: 0.4 },     // Tu ne veux rater… comment le diffuser ?
  { a: 6.6, b: 12.53, at: 6.95 },   // Notre équipe a créé EBOK.fr. L'agenda gratuit…
  { a: 12.55, b: 16.32, at: 12.95 },// Tournois, camps, détections, 3x3… tout est sur la carte.
  { a: 27.5, b: 31.44, at: 16.9 },  // Tu organises ? Glisse ton affiche… l'IA remplit ta fiche, toute seule.
  { a: 37.4, b: 40.33, at: 21.7 },  // EBOK. C'est en ligne. Partout où ça game !
];
const T = {
  intro: 8.6, cherche: 12.9, orga: 16.8, fin: 21.2, total: 26.4,
  // (inutilisés ici, gardés pour le code repris du réel)
  filtre: 99, gel: 99, regel: 99, infos: 99, gere: 99, gereGel: 99,
};
export const STORY_DURATION = s(T.total);

/* --- Morceau du réel d'origine --- */
const Src: React.FC<{ from: number; to: number; src: number; rate?: number; freeze?: boolean }> = ({ from, to, src, rate = 1, freeze }) => {
  const v = <OffthreadVideo src={staticFile('reel2/source.mp4')} muted startFrom={s(src)} playbackRate={rate} />;
  return (
    <Sequence from={s(from)} durationInFrames={s(to) - s(from)}>
      {freeze ? <Freeze frame={0}>{v}</Freeze> : v}
    </Sequence>
  );
};

/* --- 1. Intro du site, accélérée --- */
const tempsIntro = (sec: number) => {
  if (sec < 2.4) return (sec / 2.4) * 4.108;            // joueurs, tir, panier : x1,7
  if (sec < 5.2) return 4.108 + ((sec - 2.4) / 2.8) * 3.75; // montée et carte : x1,34
  return 7.858 + (sec - 5.2);                          // carte : les villes vibrent
};
const Intro: React.FC = () => {
  const f = useCurrentFrame();
  if (f >= s(T.intro + 0.05)) return null;
  const n = Math.min(355, Math.round(tempsIntro(f / FPS) * 30));
  const carton = ramp(f, s(5.35), s(5.95), EASE.enter);
  const sortie = ramp(f, s(T.intro - 0.35), s(T.intro));
  return (
    <AbsoluteFill>
      <Img src={staticFile(`reel2/intro-v4/f${String(n).padStart(4, '0')}.jpg`)} style={{ width: 1080, height: 1920 }} />
      <Img src={staticFile('reel2/intro/carton.png')} style={{ position: 'absolute', left: 0, top: 0, width: 1080, height: 1920, opacity: carton, transform: `translateY(${(1 - carton) * 40}px)` }} />
      <AbsoluteFill style={{ background: BG, opacity: sortie }} />
    </AbsoluteFill>
  );
};

/* --- 2. Filtres mis en lumière --- */
const FILTRES = [
  { at: 17.15, t: 'Type d’événement', r: [540, 1010, 273, 92] },
  { at: 17.75, t: 'Région', r: [267, 1010, 273, 92] },
  { at: 18.62, t: 'Date', r: [267, 1104, 273, 96] },
  { at: 19.0, t: 'Âge', r: [267, 1200, 273, 94] },
];
const Projecteur: React.FC = () => {
  const f = useCurrentFrame();
  if (f < s(T.gel) - 4 || f > s(T.regel) + 8) return null;
  const o = ramp(f, s(T.gel) - 4, s(T.gel) + 4) * (1 - ramp(f, s(T.regel) - 2, s(T.regel) + 8));
  let i = 0;
  FILTRES.forEach((x, k) => { if (f >= s(x.at)) i = k; });
  const prev = FILTRES[Math.max(0, i - 1)], cur = FILTRES[i];
  const m = i === 0 ? 1 : ramp(f, s(cur.at), s(cur.at) + 6, EASE.inOut);
  const r = cur.r.map((v, k) => lerp(prev.r[k], v, m));
  const pop = ramp(f, s(cur.at), s(cur.at) + 8, EASE.pop);
  return (
    <AbsoluteFill style={{ opacity: o }}>
      <div style={{ position: 'absolute', left: 236, top: 656, width: 608, height: 1208, borderRadius: 60, overflow: 'hidden' }}>
        <div style={{ position: 'absolute', left: r[0] - 236 - 8, top: r[1] - 656 - 8, width: r[2] + 16, height: r[3] + 16, borderRadius: 20, boxShadow: '0 0 0 3000px rgba(28,24,20,0.55)' }} />
      </div>
      <div style={{ position: 'absolute', left: r[0] - 8, top: r[1] - 8, width: r[2] + 16, height: r[3] + 16, borderRadius: 20, border: `6px solid ${BX}`, transform: `scale(${1.06 - 0.06 * pop})` }} />
      <div style={{ position: 'absolute', left: r[0] + r[2] / 2 - 300, width: 600, top: r[1] - 78, textAlign: 'center' }}>
        <span style={{ display: 'inline-block', fontFamily: 'Impact, sans-serif', fontSize: 40, letterSpacing: 1, color: '#fff', background: BX, padding: '6px 20px 8px', borderRadius: 12, transform: `scale(${0.7 + 0.3 * pop})`, opacity: pop, textTransform: 'uppercase' }}>{cur.t}</span>
      </div>
    </AbsoluteFill>
  );
};

/* --- Rubrique sans numéro (la story saute des parties) --- */
const Rubrique: React.FC<{ from: number; to: number; texte: string }> = ({ from, to, texte }) => {
  const f = useCurrentFrame();
  if (f < s(from) || f >= s(to)) return null;
  return (
    <>
      <div style={{ position: 'absolute', left: 80, top: 160, width: 560, height: 96, background: BG }} />
      <div style={{ position: 'absolute', left: 90, top: 172, fontFamily: 'Impact, sans-serif', fontSize: 62, lineHeight: 1.1, color: BX, textTransform: 'uppercase', letterSpacing: 1 }}>{texte}</div>
    </>
  );
};

/* --- Doigt qui touche (coordonnées vidéo) --- */
const Touche: React.FC<{ x: number; y: number; at: number }> = ({ x, y, at }) => {
  const f = useCurrentFrame();
  const t = f - s(at);
  if (t < -10 || t > 22) return null;
  const come = ramp(f, s(at) - 10, s(at), EASE.enter);
  const ring = ramp(f, s(at), s(at) + 16);
  const leave = ramp(f, s(at) + 10, s(at) + 22);
  return (
    <>
      <div style={{ position: 'absolute', left: x - 60 * ring, top: y - 60 * ring, width: 120 * ring, height: 120 * ring, borderRadius: '50%', border: `4px solid rgba(155,28,43,${0.8 * (1 - ring)})` }} />
      <div style={{ position: 'absolute', left: x - 27, top: y - 27 + (1 - come) * 90, width: 54, height: 54, borderRadius: '50%', background: 'rgba(28,26,23,0.4)', border: '4px solid rgba(255,255,255,0.95)', boxShadow: '0 8px 22px rgba(0,0,0,0.3)', opacity: come * (1 - leave), transform: `scale(${t >= 0 && t < 5 ? 0.85 : 1})` }} />
    </>
  );
};
const Cadre: React.FC<{ r: number[]; at: number; until: number; radius?: number }> = ({ r, at, until, radius = 22 }) => {
  const f = useCurrentFrame();
  if (f < s(at) || f > s(until) + 8) return null;
  const a = ramp(f, s(at), s(at) + 10, EASE.pop) * (1 - ramp(f, s(until), s(until) + 8));
  return <div style={{ position: 'absolute', left: r[0] - 8, top: r[1] - 8, width: r[2] + 16, height: r[3] + 16, borderRadius: radius, border: `6px solid ${BX}`, boxShadow: '0 0 0 10px rgba(155,28,43,0.16)', opacity: a, transform: `scale(${1.06 - 0.06 * a})` }} />;
};

const Etiquette: React.FC<{ at: number; until: number; y: number; texte: string }> = ({ at, until, y, texte }) => {
  const f = useCurrentFrame();
  if (f < s(at) || f > s(until) + 8) return null;
  const a = ramp(f, s(at), s(at) + 9, EASE.pop) * (1 - ramp(f, s(until), s(until) + 8));
  return (
    <div style={{ position: 'absolute', left: 0, right: 0, top: y, textAlign: 'center' }}>
      <span style={{ display: 'inline-block', fontFamily: 'Impact, sans-serif', fontSize: 44, letterSpacing: 1, color: '#fff', background: BX, padding: '8px 24px 10px', borderRadius: 14, textTransform: 'uppercase', boxShadow: '0 10px 26px rgba(155,28,43,0.3)', opacity: a, transform: `scale(${0.7 + 0.3 * a}) rotate(-2deg)` }}>{texte}</span>
    </div>
  );
};

/* --- 5. Nouveau titre : des outils en option (pas un listing parallèle) --- */
const TitreGere: React.FC = () => {
  const f = useCurrentFrame();
  if (f < s(T.gere) || f >= s(T.fin)) return null;
  const a = ramp(f, s(T.gere), s(T.gere) + 10);
  return (
    <AbsoluteFill>
      <div style={{ position: 'absolute', left: 60, top: 252, width: 990, height: 232, background: BG }} />
      <div style={{ position: 'absolute', left: 90, top: 250, fontFamily: TAG, fontSize: 132, color: '#1C1A17', lineHeight: 1.2, opacity: a }}>Gère ton event</div>
      <div style={{ position: 'absolute', left: 90, top: 424, fontFamily: 'Archivo, sans-serif', fontWeight: 500, fontSize: 40, color: '#6E685E', opacity: a }}>En option : des outils pour t’aider</div>
    </AbsoluteFill>
  );
};

/* --- 3. La fiche, nouvelle capture, dans le téléphone du réel --- */
const K3 = 608 / 390; // px vidéo par px CSS
const Fiche: React.FC = () => {
  const f = useCurrentFrame();
  const a = s(T.infos), b = s(T.orga);
  if (f < a || f >= b) return null;
  const o = ramp(f, a, a + 9) * (1 - ramp(f, b - 6, b));
  const scroll = lerp(62, 470, ramp(f, s(T.infos + 1.0), s(T.infos + 2.0), EASE.inOut));
  const page = f < s(T.infos + 2.65) ? 'fiche-lapcamp' : f < s(T.infos + 3.25) ? 'fiche-lapcamp-description' : 'fiche-lapcamp-contact';
  return (
    <AbsoluteFill style={{ opacity: o, transform: `translateY(${(1 - ramp(f, a, a + 12, EASE.enter)) * 30}px)` }}>
      <Img src={staticFile('reel2/fond-telephone.png')} style={{ width: 1080, height: 1920 }} />
      <div style={{ position: 'absolute', left: 236, top: 656, width: 608, height: 1208, borderRadius: 60, overflow: 'hidden', background: '#F4F0E7' }}>
        <Img src={staticFile(`reel2/${page}.png`)} style={{ position: 'absolute', left: 0, top: -scroll * K3, width: 608 }} />
        <Img src={staticFile('reel2/fiche-barre.png')} style={{ position: 'absolute', left: 0, bottom: 0, width: 608 }} />
      </div>
      <div style={{ position: 'absolute', left: 470, top: 678, width: 140, height: 40, borderRadius: 20, background: '#141210' }} />
      <Touche x={540} y={1150} at={T.infos + 2.6} />
      <Touche x={725} y={1150} at={T.infos + 3.2} />
      <Cadre r={[362, 1756, 358, 92]} at={T.infos + 4.1} until={T.orga - 0.3} radius={24} />
      <Etiquette at={T.infos + 4.5} until={T.orga - 0.3} y={1660} texte="→ Direct chez l’organisateur" />
    </AbsoluteFill>
  );
};

/* --- 4. Tu organises ? L'affiche glisse, l'IA remplit --- */
const LIGNES = [693, 790, 887, 984, 1081];
const Organise: React.FC = () => {
  const f = useCurrentFrame();
  const a = s(T.orga), b = s(T.fin);
  if (f < a || f >= b) return null;
  const o = ramp(f, a, a + 9) * (1 - ramp(f, b - 8, b));
  const vol = ramp(f, s(T.orga + 0.8), s(T.orga + 1.65), EASE.enter);
  const pose = ramp(f, s(T.orga + 1.65), s(T.orga + 1.9), EASE.pop);
  const px = lerp(-460, 62, vol), py = lerp(1560, 688, vol), rot = lerp(-16, 0, vol);
  const scan = ramp(f, s(T.orga + 1.75), s(T.orga + 2.15), EASE.inOut);
  const ia = ramp(f, s(T.orga + 1.7), s(T.orga + 1.9), EASE.pop) * (1 - ramp(f, s(T.orga + 3.7), s(T.orga + 4.1)));
  const publie = ramp(f, s(T.orga + 3.65), s(T.orga + 3.9), EASE.pop);
  const main = ramp(f, s(T.orga + 4.05), s(T.orga + 4.4), EASE.pop);
  const ligne2 = ramp(f, s(T.orga + 4.0), s(T.orga + 4.4), EASE.enter);
  const choisi = ramp(f, s(T.orga + 4.8), s(T.orga + 5.0));
  return (
    <AbsoluteFill style={{ opacity: o, background: BG }}>
      <Img src={staticFile('reel2/entete-4.png')} style={{ position: 'absolute', left: 0, top: 140, width: 1080 }} />
      <div style={{ position: 'absolute', left: 90, top: 488, fontFamily: 'Archivo, sans-serif', fontWeight: 500, fontSize: 38, color: '#6E685E', opacity: ligne2, transform: `translateY(${(1 - ligne2) * 14}px)` }}>
        … ou remplis-la à la main
      </div>
      {/* zone de dépôt */}
      <div style={{ position: 'absolute', left: 62, top: 688, width: 338, height: 480, borderRadius: 30, border: `4px dashed rgba(155,28,43,0.55)`, background: 'rgba(155,28,43,0.045)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 18, opacity: 1 - ramp(f, s(T.orga + 1.5), s(T.orga + 1.7)) }}>
        <svg width="84" height="84" viewBox="0 0 24 24" fill="none" stroke={BX} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="18" height="18" rx="3" /><circle cx="9" cy="9" r="2" /><path d="M21 15l-5-5L5 21" /></svg>
        <div style={{ fontFamily: 'Archivo, sans-serif', fontWeight: 700, fontSize: 34, color: BX, textAlign: 'center', lineHeight: 1.15 }}>Glisse ton<br />affiche ici</div>
      </div>
      {/* fiche : vide, puis remplie ligne par ligne */}
      <Img src={staticFile('reel2/fiche-champs-vide.png')} style={{ position: 'absolute', left: 530, top: 650, width: 500 }} />
      {LIGNES.map((y0, i) => {
        const t = ramp(f, s(T.orga + 2.15 + i * 0.3), s(T.orga + 2.15 + i * 0.3) + 7, EASE.inOut);
        if (t <= 0) return null;
        const top = y0 - 650, bas = 522 - (y0 - 650 + 82);
        return <Img key={y0} src={staticFile('reel2/fiche-champs.png')} style={{ position: 'absolute', left: 530, top: 650, width: 500, clipPath: `inset(${top}px ${(1 - t) * 455}px ${bas}px 40px)` }} />;
      })}
      {/* étincelle IA + balayage de l'affiche */}
      <Img src={staticFile('reel2/etincelle-ia.png')} style={{ position: 'absolute', left: 436, top: 868, width: 76, transform: `scale(${1 + 0.35 * ia * Math.abs(Math.sin(f / 4))})` }} />
      {vol > 0 ? (
        <div style={{ position: 'absolute', left: px, top: py, width: 338, height: 480, transform: `rotate(${rot}deg) scale(${1.05 - 0.05 * pose})`, filter: `drop-shadow(0 ${30 * (1 - vol) + 8}px ${40 * (1 - vol) + 14}px rgba(0,0,0,${0.35 - 0.2 * vol}))` }}>
          <Img src={staticFile('reel2/affiche-camp.png')} style={{ width: 338, height: 480 }} />
          {scan > 0 && scan < 1 ? <div style={{ position: 'absolute', left: 0, right: 0, top: scan * 480 - 60, height: 90, background: 'linear-gradient(transparent, rgba(255,255,255,0.55), transparent)', borderRadius: 30 }} /> : null}
        </div>
      ) : null}
      {/* publié */}
      {publie > 0 ? <Img src={staticFile('reel2/pastille-publie.png')} style={{ position: 'absolute', left: 270, top: 1245, width: 540, opacity: publie, transform: `scale(${0.6 + 0.4 * publie}) rotate(${(1 - publie) * -8}deg)` }} /> : null}
      {/* ou à la main */}
      {main > 0 ? (
        <div style={{ position: 'absolute', left: 150, top: 1450, width: 780, padding: '30px 36px', borderRadius: 26, background: '#FAF8F3', border: `3px solid ${choisi > 0 ? BX : '#E2D9C8'}`, boxShadow: '0 14px 34px rgba(60,40,20,0.10)', display: 'flex', gap: 28, alignItems: 'center', opacity: main, transform: `translateY(${(1 - main) * 40}px) scale(${1 - 0.02 * (choisi > 0 && choisi < 1 ? 1 : 0)})` }}>
          <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke={BX} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M12 20h9" /><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z" /></svg>
          <div>
            <div style={{ fontFamily: 'Archivo, sans-serif', fontWeight: 700, fontSize: 40, color: '#1C1A17' }}>Je remplis moi-même</div>
            <div style={{ fontFamily: 'Archivo, sans-serif', fontWeight: 500, fontSize: 30, color: '#6E685E', marginTop: 6 }}>Quelques questions simples, étape par étape.</div>
          </div>
        </div>
      ) : null}
      <Touche x={540} y={1530} at={T.orga + 4.8} />
    </AbsoluteFill>
  );
};

type Fx = { at: number; src: string; v: number; dur?: number };
const SFX: Fx[] = [
  { at: 0.05, src: 'dribble1', v: 0.5 }, { at: 0.35, src: 'dribble2', v: 0.45 }, { at: 0.5, src: 'squeak-a', v: 0.45 },
  { at: 1.0, src: 'squeak-b', v: 0.3 }, { at: 2.11, src: 'swish', v: 0.85 }, { at: 2.15, src: 'foule', v: 0.45 },
  { at: 2.5, src: 'whoosh-big', v: 0.3 }, { at: 5.1, src: 'impact-deep-whoosh', v: 0.3, dur: 50 },
  { at: T.intro, src: 'whoosh-big', v: 0.25 }, { at: T.intro + 1.2, src: 'dribble-serie', v: 0.18, dur: s(2.2) },
  { at: T.cherche, src: 'squeak-a', v: 0.35 },
  { at: T.orga, src: 'squeak-b', v: 0.35 }, { at: T.orga + 0.8, src: 'air-woosh-quick', v: 0.45 }, { at: T.orga + 1.65, src: 'attrape', v: 0.6 },
  { at: T.orga + 1.75, src: 'shimmer-sparkle-sweep', v: 0.25 },
  ...LIGNES.map((_, i) => ({ at: T.orga + 2.15 + i * 0.3, src: 'switch-tap', v: 0.25 })),
  { at: T.orga + 3.65, src: 'swish', v: 0.75 }, { at: T.orga + 3.7, src: 'foule', v: 0.3 },
  { at: T.fin - 0.15, src: 'whoosh-big', v: 0.3 }, { at: T.fin + 0.7, src: 'swish', v: 0.85 }, { at: T.fin + 0.75, src: 'foule', v: 0.55 },
  { at: T.fin + 2.9, src: 'rebond-fin', v: 0.45, dur: s(2.2) },
];

export const ReelStory: React.FC<{ bgm: boolean; voix: boolean; foule?: boolean }> = ({ bgm, voix, foule = true }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: BG }}>
      <Fonts />
      <style>{`@font-face { font-family: 'Sedgwick Ave Display'; src: url(${staticFile('fonts/sedgwick.woff2')}); } @font-face { font-family: Impact; src: url(${staticFile('fonts/Impact.ttf')}); }`}</style>

      <AbsoluteFill style={{ background: f >= s(T.fin + 0.3) ? '#991B2B' : f < s(T.intro) ? '#F1EDE4' : BG }}>
        <AbsoluteFill style={{ transform: 'scale(0.86)' }}>
          <Intro />
          <Src from={T.intro - 0.05} to={T.intro + 3.44} src={10.0} rate={0.8} />
          <Src from={T.intro + 3.44} to={T.cherche} src={12.7} freeze />
          <Src from={T.cherche} to={T.orga} src={12.75} />
          <Organise />
          <Rubrique from={T.cherche} to={T.orga} texte="Cherche" />
          <Rubrique from={T.orga} to={T.fin} texte="Tu organises ?" />
          <Src from={T.fin} to={T.total} src={27.9} />
        </AbsoluteFill>
      </AbsoluteFill>
      <SousTitres
        groupes={GROUPES.flatMap((mots) => {
          const sg = SEGMENTS.find((x) => mots[0][1] >= x.a && mots[0][1] < x.b);
          return sg ? [{ mots, dt: sg.at - sg.a }] : [];
        })}
        y={(t) => (t < T.intro ? 1080 : t < T.cherche ? 1500 : t < T.orga ? 1380 : t < T.fin ? 600 : null)}
      />

      {/* Son */}
      {bgm ? <Audio src={staticFile('reel2/audio/musique-v3.mp3')} volume={(fr) => interpolate(fr, [0, 4, s(0.4), s(0.4) + 8, s(24.2), s(24.6), s(T.total - 0.8), s(T.total)], [0, 0.62, 0.62, voix ? 0.4 : 0.62, voix ? 0.4 : 0.62, 0.62, 0.62, 0], clamp)} /> : null}
      {foule ? <Audio src={staticFile('reel2/audio/foule-gymnase.mp3')} loop volume={(fr) => 0.2 * interpolate(fr, [0, s(1), s(T.total - 1.2), s(T.total)], [0, 1, 1, 0], clamp)} /> : null}
      {voix ? SEGMENTS.map((x, i) => (
        <Sequence key={i} from={s(x.at)} durationInFrames={s(x.b - x.a) + 2}>
          <Audio src={staticFile('reel2/audio/voix-ledy-v3.mp3')} startFrom={Math.round(x.a * FPS)} endAt={Math.round(x.b * FPS)} volume={(fr) => interpolate(fr, [0, 2, s(x.b - x.a) - 2, s(x.b - x.a)], [0, 1, 1, 0], clamp)} />
        </Sequence>
      )) : null}
      {SFX.map((x, i) => (
        <Sequence key={`fx${i}`} from={s(x.at)} durationInFrames={x.dur ?? 60}>
          <Audio src={staticFile(`audio/${x.src}.mp3`)} volume={x.v} />
        </Sequence>
      ))}
      {f < 0 ? <div style={{ fontFamily: TAG }} /> : null}
    </AbsoluteFill>
  );
};
