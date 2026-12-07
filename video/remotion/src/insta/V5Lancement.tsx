import React from 'react';
import { AbsoluteFill, Audio, Img, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { EASE, FPS, FT, Fonts, K, LogoSlam, Phone, PosterDeal, Ring, Sfx, Sound, Stomp, Subs, Tap, Title, VoLine, W, clamp, forme, lerp, ramp, scr } from './kit';
import type { Card } from './kit';

/* ====================================================================
   Vidéo de lancement EBOK (Reel 9:16, 42 s), voix off « Hugo » (ElevenLabs).
   1. Accroche : affiches + types d'events tamponnés sur la voix.
   2. Le site dans le téléphone : carte, recherche, fiche COURCUTS (affiche,
      infos, bouton Inscription, formulaire pré-rempli), alertes, publication
      par affiche, gestion (inscriptions, documents, messages).
   3. Fin : l'intro animée du site (playground, tir, filet + foule, dézoom
      jusqu'à la carte de France dont les villes vibrent), puis
      « Partout où ça game ! » et « Disponible dès maintenant sur ebok.fr ».
   La voix est en une prise (voix/v6-hugo.mp3), coupée en trois morceaux
   (A, B, C) d'après le minutage des mots, pour laisser respirer l'intro.
   ==================================================================== */
const s = (sec: number) => Math.round(sec * FPS);
export const V5_DURATION = s(42);
const MUSIC_T0 = 23.38;
const TAG = "'Sedgwick Ave Display', cursive";
const BX = '#9B1C2C';

/* Voix : morceaux [début, fin] dans le fichier, et où ils tombent dans la vidéo. */
const VA = { a: 0, b: 26.88, at: 0.4 };
const VB = { a: 26.88, b: 30.14, at: 32.0 };
const VC = { a: 30.14, b: 34.35, at: 35.6 };
const v = (t: number) => t + VA.at; // temps d'un mot du morceau A dans la vidéo
const INTRO = 27.4; // début de l'intro du site
const INTRO_N = 446; // images capturées (30 i/s)

const CARDS: Card[] = [
  { src: '1', x: 290, y: 430, w: 400, rot: -7, at: s(0.3) },
  { src: '3', x: 790, y: 470, w: 390, rot: 6, at: s(0.42) },
  { src: '5', x: 250, y: 1000, w: 380, rot: 5, at: s(0.54) },
  { src: '6', x: 820, y: 1040, w: 400, rot: -5, at: s(0.66) },
  { src: '7', x: 540, y: 760, w: 430, rot: -2, at: s(0.78) },
  { src: '10', x: 260, y: 1560, w: 390, rot: -6, at: s(0.9) },
  { src: '11', x: 810, y: 1590, w: 380, rot: 7, at: s(1.02) },
  { src: '8', x: 545, y: 1300, w: 420, rot: 3, at: s(1.14) },
  { src: 'quanrise', x: 540, y: 980, w: 450, rot: 4, at: s(1.26) },
];
const MOTS = [
  { t: 'DÉTECTIONS', at: v(0.08), rot: -2 },
  { t: 'TOURNOIS', at: v(0.96), rot: 2 },
  { t: 'CAMPS', at: v(1.68), rot: -2 },
  { t: '3X3', at: v(2.08), rot: 2 },
];

/* Moments clés (secondes vidéo) */
const T = {
  titre: v(3.3), logo: v(5.72), phoneIn: v(6.5), tape: v(7.7),
  fiche: v(9.4), affiche: v(10.5), infos: v(11.15), btn: v(13.4), insc: v(14.3), ok: v(15.95),
  alerte: v(16.7), orga: v(19.6), vol: v(20.55), analyse: v(21.5), rempli: v(22.45),
  gestion: v(23.0), docs: v(23.95), msg: v(24.6), phoneOut: v(26.75),
};
const I = (t: number) => INTRO + t; // repères de l'intro (EbokIntro.reperes)

const SFX: Sfx[] = [
  // accroche : un dribble par mot
  { from: s(MOTS[0].at), src: 'dribble1', volume: 0.9 },
  { from: s(MOTS[1].at), src: 'dribble2', volume: 0.85 },
  { from: s(MOTS[2].at), src: 'dribble3', volume: 0.9 },
  { from: s(MOTS[3].at), src: 'dribble1', volume: 0.95 },
  { from: s(v(2.9)), src: 'squeak-b', volume: 0.5 },
  { from: s(T.logo), src: 'swish', volume: 0.9 },
  { from: s(T.logo), src: 'foule', volume: 0.45, dur: s(2.1) },
  { from: s(T.logo), src: 'impact-deep-whoosh', volume: 0.3, dur: 50 },
  // le site
  { from: s(T.phoneIn), src: 'squeak-a', volume: 0.4 },
  { from: s(T.tape), src: 'switch-tap', volume: 0.45 },
  { from: s(T.fiche), src: 'swoosh-quick', volume: 0.3 },
  { from: s(T.infos), src: 'paper-slide', volume: 0.3 },
  { from: s(T.btn + 0.5), src: 'switch-tap', volume: 0.5 },
  { from: s(T.insc), src: 'swoosh-quick', volume: 0.3 },
  { from: s(T.ok), src: 'swish', volume: 0.7 },
  { from: s(T.alerte), src: 'squeak-b', volume: 0.35 },
  { from: s(T.orga), src: 'squeak-a', volume: 0.4 },
  { from: s(T.vol), src: 'air-woosh-quick', volume: 0.45 },
  { from: s(T.vol + 0.95), src: 'attrape', volume: 0.8 },
  { from: s(T.analyse + 0.2), src: 'shimmer-sparkle-sweep', volume: 0.25 },
  { from: s(T.rempli), src: 'paper-slide', volume: 0.35 },
  { from: s(T.gestion), src: 'squeak-b', volume: 0.3 },
  { from: s(T.docs), src: 'switch-tap', volume: 0.35 },
  { from: s(T.msg), src: 'switch-tap', volume: 0.35 },
  { from: s(T.phoneOut - 0.3), src: 'whoosh-big', volume: 0.3 },
  // l'intro du site : dribbles, arrêt (crissement), tir, filet, la salle explose
  { from: s(I(0.05)), src: 'dribble1', volume: 0.8 },
  { from: s(I(0.45)), src: 'dribble2', volume: 0.8 },
  { from: s(I(0.86)), src: 'squeak-a', volume: 0.65 },
  { from: s(I(1.5)), src: 'air-woosh-quick', volume: 0.35 },
  { from: s(I(3.6)), src: 'swish', volume: 1 },
  { from: s(I(3.62)), src: 'foule', volume: 0.9, dur: s(2.1) },
  { from: s(I(4.4)), src: 'foule', volume: 0.45, dur: s(2.1) },
  { from: s(I(4.1)), src: 'riser-cine', volume: 0.25, dur: s(3.4) },
  { from: s(I(7.6)), src: 'impact-deep-whoosh', volume: 0.35, dur: 50 },
  { from: s(VC.at), src: 'bass-hit-short', volume: 0.5 },
  { from: s(39.9), src: 'rebond-fin', volume: 0.5, dur: s(2.1) },
];

/* Sous-titres (minutage des mots de la voix) */
const SUBS: VoLine[] = [
  [0.08, 3.12, 'Détections, tournois, camps, 3x3…'],
  [3.36, 6.53, 'Tout le basket, enfin au même endroit : EBOK !'],
  [6.59, 9.28, 'Tu cherches sur la carte… ou tu tapes direct ce que tu veux.'],
  [9.32, 13.04, 'Tu ouvres la fiche : l’affiche, les dates, le lieu, le prix.'],
  [13.08, 16.72, 'Un clic sur « Inscription », ta fiche joueur remplit tout… et c’est envoyé.'],
  [16.76, 19.68, 'Et avec les alertes, t’es prévenu dès qu’un nouvel event sort.'],
  [19.72, 23.04, 'Tu organises ? Envoie ton affiche, l’IA remplit ta fiche.'],
  [23.08, 26.8, 'Inscriptions, documents, messages : tu gères tout au même endroit.'],
].map(([a, b, text]) => ({ at: s(v(a as number)), to: s(v(b as number) + 0.2), text: text as string }));

const VOIX_FRAMES: [number, number][] = [[VA.at, VA.b - VA.a], [VB.at, VB.b - VB.a], [VC.at, VC.b - VC.a]];

/* Étiquette qui change avec l'écran (partie gestion). */
const Etiquette: React.FC<{ items: { t: string; at: number }[]; until: number; y?: number }> = ({ items, until, y = 392 }) => {
  const f = useCurrentFrame();
  const cur = [...items].reverse().find((i) => f >= i.at);
  if (!cur || f >= until) return null;
  const a = ramp(f, cur.at, cur.at + 10, EASE.pop);
  const out = ramp(f, until - 8, until, EASE.inOut);
  return (
    <div style={{ position: 'absolute', left: 0, width: W, top: y, textAlign: 'center', opacity: 1 - out }}>
      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 14, fontFamily: FT.mono, fontWeight: 700, fontSize: 34, letterSpacing: 2, color: K.paper, background: K.acc, padding: '10px 24px', borderRadius: forme(16), transform: `scale(${0.8 + 0.2 * a})`, opacity: a }}>
        <span style={{ width: 14, height: 14, borderRadius: 4, background: K.paper, display: 'inline-block' }} />
        {cur.t}
      </span>
    </div>
  );
};

/* L'affiche COURCUTS qui vole jusque dans la zone de dépôt du téléphone. */
const AfficheVol: React.FC<{ at: number; land: number }> = ({ at, land }) => {
  const f = useCurrentFrame();
  if (f < at || f > land + 8) return null;
  const drop = scr(50 + 145, 424 + 34);
  const t = ramp(f, at + 10, land, EASE.inOut);
  const appear = ramp(f, at, at + 10, EASE.pop);
  const x = lerp(W / 2 + 150, drop.x, t), y = lerp(1180, drop.y, t);
  const w = lerp(470, 120, t);
  const o = 1 - ramp(f, land, land + 8);
  const rot = lerp(6, 0, t) + Math.sin((f - at) / 9) * 2 * (1 - t);
  return (
    <div style={{ position: 'absolute', left: x - w / 2, top: y - w / 2, width: w, height: w, opacity: o * appear, transform: `rotate(${rot}deg) scale(${0.85 + 0.15 * appear})`, borderRadius: forme(26 * (w / 470)), overflow: 'hidden', boxShadow: `0 ${30 * (1 - t) + 6}px ${80 * (1 - t) + 14}px rgba(0,0,0,0.55)` }}>
      <Img src={staticFile('v5/p-courcuts.jpg')} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
    </div>
  );
};

/* L'intro du site, image par image (capturée sur ebok.fr/?intro=1). */
const IntroSite: React.FC<{ at: number }> = ({ at }) => {
  const f = useCurrentFrame();
  if (f < at - 10) return null;
  const i = Math.max(0, Math.min(INTRO_N - 1, f - at));
  const o = ramp(f, at - 10, at + 2, EASE.inOut);
  return (
    <AbsoluteFill style={{ opacity: o, background: '#F4F0E7' }}>
      <Img src={staticFile(`v6/intro/f${String(i).padStart(4, '0')}.jpg`)} style={{ width: W, height: 1920 }} />
    </AbsoluteFill>
  );
};

/* Texte posé sous la carte, à l'encre, mot par mot. */
const Sous: React.FC<{ at: number; until?: number; y: number; l1: string; l2: string }> = ({ at, until, y, l1, l2 }) => {
  const f = useCurrentFrame();
  if (f < at) return null;
  const out = until === undefined ? 0 : ramp(f, until - 8, until, EASE.inOut);
  const a = ramp(f, at, at + 14, EASE.enter), b = ramp(f, at + 8, at + 22, EASE.enter);
  return (
    <div style={{ position: 'absolute', left: 70, width: W - 140, top: y, textAlign: 'center', opacity: 1 - out, fontFamily: FT.title, letterSpacing: '-0.025em', lineHeight: 1.12 }}>
      <div style={{ fontWeight: 300, fontSize: 76, color: '#211F1B', opacity: a, transform: `translateY(${(1 - a) * 30}px)` }}>{l1}</div>
      <div style={{ fontWeight: 700, fontSize: 76, color: BX, opacity: b, transform: `translateY(${(1 - b) * 30}px)` }}>{l2}</div>
    </div>
  );
};

const Fin: React.FC<{ at: number }> = ({ at }) => {
  const f = useCurrentFrame();
  if (f < at) return null;
  const tag1 = ramp(f, at, at + 9, EASE.pop), tag2 = ramp(f, at + 7, at + 16, EASE.pop);
  const dispo = ramp(f, s(VC.at + 2.0), s(VC.at + 2.0) + 14, EASE.enter);
  const pill = ramp(f, s(VC.at + 2.9), s(VC.at + 2.9) + 14, EASE.pop);
  return (
    <>
      <div style={{ position: 'absolute', left: 0, width: W, top: 1215, textAlign: 'center', fontFamily: TAG, fontSize: 108, lineHeight: 1.1, color: '#211F1B', transform: 'rotate(-3deg)', whiteSpace: 'nowrap' }}>
        <span style={{ display: 'inline-block', opacity: tag1, transform: `scale(${1.25 - 0.25 * tag1})` }}>Partout où</span>{' '}
        <span style={{ display: 'inline-block', color: BX, opacity: tag2, transform: `scale(${1.3 - 0.3 * tag2})` }}>ça game&nbsp;!</span>
      </div>
      <div style={{ position: 'absolute', left: 0, width: W, top: 1450, textAlign: 'center' }}>
        <div style={{ fontFamily: FT.title, fontWeight: 300, fontSize: 52, letterSpacing: '-0.02em', color: '#211F1B', opacity: dispo, transform: `translateY(${(1 - dispo) * 20}px)`, marginBottom: 34 }}>Disponible dès maintenant</div>
        <span style={{ display: 'inline-block', fontFamily: FT.title, fontWeight: 600, fontSize: 80, letterSpacing: '-0.02em', color: '#F4F0E7', background: BX, padding: '20px 56px 28px', borderRadius: forme(46), transform: `scale(${0.7 + 0.3 * pill})`, opacity: pill }}>ebok.fr</span>
      </div>
    </>
  );
};

export const V5Lancement: React.FC<{ bgm: boolean; voix: boolean }> = ({ bgm, voix }) => {
  const f = useCurrentFrame();
  // la musique baisse sous la voix
  const enVoix = (fr: number) => VOIX_FRAMES.some(([at, d]) => fr >= s(at) - 8 && fr <= s(at + d) + 8);
  const duck = (fr: number) => (voix && enVoix(fr) ? 0.4 : 1);
  return (
    <AbsoluteFill style={{ background: K.ink }}>
      <Fonts />
      <style>{`@font-face { font-family: 'Sedgwick Ave Display'; src: url(${staticFile('fonts/sedgwick.woff2')}); }`}</style>
      {/* Accroche : fond bordeaux */}
      {f < s(T.phoneIn) + 8 ? (
        <AbsoluteFill style={{ background: '#5E141F', opacity: 1 - ramp(f, s(T.phoneIn) - 6, s(T.phoneIn) + 8) }} />
      ) : null}
      {f < s(T.titre) + 4 ? <PosterDeal cards={CARDS} out={s(T.titre)} blur={f >= s(v(0.05)) ? Math.min(10, (f - s(v(0.05))) * 0.8) : 0} /> : null}
      {f >= s(v(0.05)) && f < s(T.titre) ? <AbsoluteFill style={{ background: `rgba(51,9,15,${0.55 * ramp(f, s(v(0.05)), s(v(0.05)) + 10)})` }} /> : null}
      {MOTS.map((m, i) => (
        <Stomp key={m.t} text={m.t} at={s(m.at)} until={i < MOTS.length - 1 ? s(MOTS[i + 1].at) : s(T.titre)} size={112} rot={m.rot} bg={K.acc} />
      ))}
      <Title at={s(T.titre)} until={s(T.logo)} y={720} size={88} lines={[[{ t: 'Tout le basket,' }], [{ t: 'enfin' }], [{ t: 'au même endroit.', b: true, acc: true }]]} />
      <LogoSlam at={s(T.logo)} until={s(T.phoneIn) + 4} y={700} w={660} />

      {/* Le site dans le téléphone */}
      {f >= s(T.phoneIn) && f < s(T.phoneOut) + 2 ? (
        <Phone
          enter={s(T.phoneIn)}
          exit={s(T.phoneOut)}
          screens={[
            { src: 'p-home', from: 0 }, { src: 'p-recherche-tape', from: s(T.tape) },
            { src: 'p-fiche-haut', from: s(T.fiche) }, { src: 'p-fiche-infos', from: s(T.infos) },
            { src: 'insc-1', from: s(T.insc) }, { src: 'insc-ok', from: s(T.ok) },
            { src: 'p-alerte', from: s(T.alerte) },
            { src: 'p-publier-drop', from: s(T.orga) }, { src: 'p-publier-analyse', from: s(T.analyse) },
            { src: 'p-publier-rempli', from: s(T.rempli) },
            { src: 'p-orga-dash', from: s(T.gestion) }, { src: 'p-orga-docs', from: s(T.docs) }, { src: 'p-orga-message', from: s(T.msg) },
          ]}
        >
          <Ring x={21} y={280} w={340} h={260} at={s(v(7.0))} until={s(T.tape)} />
          <Tap x={160} y={167} at={s(T.tape)} />
          <Ring x={31} y={146} w={328} h={42} at={s(T.tape + 0.3)} until={s(T.fiche)} r={14} />
          <Ring x={14} y={68} w={362} h={362} at={s(T.affiche)} until={s(T.infos)} />
          <Ring x={14} y={198} w={362} h={56} at={s(v(11.36))} until={s(v(11.95))} />
          <Ring x={14} y={268} w={362} h={92} at={s(v(12.0))} until={s(v(12.5))} />
          <Ring x={14} y={376} w={362} h={50} at={s(v(12.56))} until={s(T.btn)} />
          <Ring x={82} y={780} w={226} h={52} at={s(T.btn)} until={s(T.insc)} r={14} />
          <Tap x={195} y={806} at={s(T.btn + 0.45)} />
          <Ring x={40} y={168} w={310} h={60} at={s(v(14.8))} until={s(T.ok)} />
          <Ring x={50} y={424} w={290} h={69} at={s(T.orga + 0.4)} until={s(T.vol + 0.95)} />
          <Ring x={50} y={500} w={290} h={28} at={s(T.analyse + 0.1)} until={s(T.rempli)} r={10} />
        </Phone>
      ) : null}
      <AfficheVol at={s(T.vol)} land={s(T.vol + 0.95)} />

      <Title at={s(T.phoneIn + 0.1)} until={s(T.tape)} y={150} lines={[[{ t: 'Cherche' }], [{ t: 'sur la carte.', b: true, acc: true }]]} />
      <Title at={s(T.tape)} until={s(T.fiche)} y={150} lines={[[{ t: 'Ou tape' }], [{ t: 'ta recherche.', b: true, acc: true }]]} />
      <Title at={s(T.fiche)} until={s(T.btn)} y={150} lines={[[{ t: 'Toutes les infos' }], [{ t: 'sur la fiche.', b: true, acc: true }]]} />
      <Title at={s(T.btn)} until={s(T.alerte)} y={150} lines={[[{ t: 'Inscris-toi' }], [{ t: 'en un clic.', b: true, acc: true }]]} />
      <Title at={s(T.alerte)} until={s(T.orga)} y={150} size={80} lines={[[{ t: 'Les alertes :' }], [{ t: 'prévenu direct.', b: true, acc: true }]]} />
      <Title at={s(T.orga)} until={s(T.gestion)} y={110} kicker="ORGANISATEURS" lines={[[{ t: 'Envoie' }], [{ t: 'ton affiche.', b: true, acc: true }]]} />
      <Title at={s(T.gestion)} until={s(T.phoneOut)} y={130} size={80} lines={[[{ t: 'Tout se gère' }], [{ t: 'au même endroit.', b: true, acc: true }]]} />
      <Etiquette until={s(T.phoneOut)} items={[{ t: 'Inscriptions', at: s(T.gestion + 0.1) }, { t: 'Documents', at: s(T.docs) }, { t: 'Messages', at: s(T.msg) }]} />

      {/* Fin : l'intro du site, puis la carte de France */}
      <IntroSite at={s(INTRO)} />
      <Sous at={s(VB.at)} until={s(VC.at - 0.1)} y={1260} l1="Des dizaines d’events" l2="partout en France." />
      {f >= s(VC.at) ? <LogoSlam at={s(VC.at)} y={60} w={400} /> : null}
      <Fin at={s(VC.at + 0.55)} />
      {f > s(41.3) ? <AbsoluteFill style={{ background: '#F4F0E7', opacity: interpolate(f, [s(41.3), s(42)], [0, 1], clamp) }} /> : null}

      {voix ? <Subs lines={SUBS} /> : null}
      {voix
        ? [VA, VB, VC].map((p, i) => (
          <Sequence key={i} from={s(p.at)} durationInFrames={s(p.b - p.a) + 2}>
            <Audio src={staticFile('voix/v6-hugo.mp3')} startFrom={s(p.a)} endAt={s(p.b)} volume={1} />
          </Sequence>
        ))
        : null}
      <Sound bgm={bgm} music="m-basketball-training" startFrom={Math.round(MUSIC_T0 * FPS)} total={V5_DURATION} musicVol={voix ? 0.6 : 0.8} duck={duck} sfx={SFX} />
    </AbsoluteFill>
  );
};
