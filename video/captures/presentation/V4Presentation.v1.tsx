import React from 'react';
import { AbsoluteFill, Img, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { Backdrop, Card, EASE, FPS, FT, Fonts, K, LogoSlam, Phone, PosterDeal, Ring, Sfx, Sound, Stomp, Subs, Tap, Title, VoLine, W, clamp, forme, lerp, ramp, scr } from './kit';
import VOIX from './pres-voix.json';

/* ====================================================================
   Vidéo de présentation EBOK (Reel 9:16, 46 s).
   Musique « Basketball Training » (Arulo, Mixkit, 89 BPM), reprise à la
   mesure 8 (22,38 s) : passage sans basse pendant l'accroche, la basse
   revient pile sur le logo (8,25 s), partie pleine jusqu'à la fin.
   Bruitages basket (Mixkit) : dribbles sur les mots tamponnés, filet sur
   les temps forts, crissement de chaussure aux changements de partie.
   ==================================================================== */
const s = (sec: number) => Math.round(sec * FPS);
export const V4_DURATION = s(46);
const MUSIC_T0 = 22.38;
const TAG = "'Sedgwick Ave Display', cursive";

const CARDS: Card[] = [
  { src: '1', x: 290, y: 430, w: 400, rot: -7, at: -12 },
  { src: '3', x: 790, y: 470, w: 390, rot: 6, at: -8 },
  { src: '5', x: 250, y: 1000, w: 380, rot: 5, at: -4 },
  { src: '6', x: 820, y: 1040, w: 400, rot: -5, at: s(0.3) },
  { src: '7', x: 540, y: 760, w: 430, rot: -2, at: s(0.6) },
  { src: '10', x: 260, y: 1560, w: 390, rot: -6, at: s(0.9) },
  { src: '11', x: 810, y: 1590, w: 380, rot: 7, at: s(1.2) },
  { src: '8', x: 545, y: 1300, w: 420, rot: 3, at: s(1.5) },
];

/* Mots de l'accroche, posés sur la voix (Détections / tournois / camps / voyages). */
const MOTS = [
  { t: 'DÉTECTIONS', at: 0.45, size: 120, rot: -2 },
  { t: 'TOURNOIS', at: 1.52, size: 138, rot: 2 },
  { t: 'CAMPS', at: 2.47, size: 176, rot: -2 },
  { t: 'VOYAGES', at: 3.09, size: 150, rot: 2, bg: K.acc },
];

/* Moments clés (secondes) */
const T = {
  logo: 8.25, phoneIn: 10.2,
  apercu: 11.4, tape: 12.4, res: 13.7, alerte: 14.6,
  orga: 19.2, vol: 20.5, analyse: 21.3, rempli: 23.4, rempli2: 25.4,
  gestion: 28.0, form: 31.7, liste: 33.1, msg: 34.2, phoneOut: 36.8,
  outro: 37.2, fin: 46,
};

const SFX: Sfx[] = [
  // accroche : un dribble par mot, puis une série qui monte vers le logo
  { from: s(0.45), src: 'dribble1', volume: 0.9 },
  { from: s(1.52), src: 'dribble2', volume: 0.85 },
  { from: s(2.47), src: 'dribble3', volume: 0.9 },
  { from: s(3.09), src: 'dribble1', volume: 0.95 },
  { from: s(4.6), src: 'dribble-serie', volume: 0.35, dur: s(3.1) },
  { from: s(7.9), src: 'whoosh-big', volume: 0.35 },
  { from: s(T.logo), src: 'swish', volume: 0.95 },
  { from: s(T.logo), src: 'impact-deep-whoosh', volume: 0.35, dur: 50 },
  // recherche
  { from: s(T.phoneIn), src: 'squeak-a', volume: 0.35 },
  { from: s(11.2), src: 'switch-tap', volume: 0.45 },
  { from: s(12.2), src: 'switch-tap', volume: 0.45 },
  { from: s(13.6), src: 'swoosh-quick', volume: 0.3 },
  { from: s(14.4), src: 'switch-tap', volume: 0.45 },
  { from: s(17.6), src: 'switch-click-quick', volume: 0.45 },
  // publication par l'IA
  { from: s(T.orga), src: 'squeak-b', volume: 0.35 },
  { from: s(T.vol), src: 'air-woosh-quick', volume: 0.45 },
  { from: s(21.2), src: 'attrape', volume: 0.8 },
  { from: s(T.analyse + 0.3), src: 'shimmer-sparkle-sweep', volume: 0.3 },
  { from: s(T.rempli), src: 'paper-slide', volume: 0.35 },
  { from: s(26.45), src: 'swish', volume: 0.8 },
  // gestion
  { from: s(T.gestion), src: 'squeak-a', volume: 0.3 },
  { from: s(30.7), src: 'switch-tap', volume: 0.35 },
  { from: s(T.form), src: 'swoosh-quick', volume: 0.3 },
  { from: s(T.liste), src: 'swoosh-quick', volume: 0.3 },
  { from: s(T.msg), src: 'swoosh-quick', volume: 0.3 },
  // fin
  { from: s(36.6), src: 'whoosh-big', volume: 0.3 },
  { from: s(T.outro), src: 'swish', volume: 0.95 },
  { from: s(T.outro), src: 'impact-deep-whoosh', volume: 0.35, dur: 50 },
  { from: s(42.6), src: 'rebond-fin', volume: 0.55, dur: s(3.4) },
];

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
        <span style={{ width: 14, height: 14, borderRadius: '50%', background: K.paper, display: 'inline-block' }} />
        {cur.t.toUpperCase()}
      </span>
    </div>
  );
};

/* L'affiche COURCUTS qui vole jusque dans la zone de dépôt du téléphone. */
const AfficheVol: React.FC<{ at: number; land: number }> = ({ at, land }) => {
  const f = useCurrentFrame();
  if (f < at || f > land + 8) return null;
  const drop = scr(50 + 145, 424 + 34); // centre de la zone « Envoie une affiche »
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

/* Signature en typo tag, comme sur l'accueil du site. */
const Tag: React.FC<{ at: number; y: number; size?: number }> = ({ at, y, size = 112 }) => {
  const f = useCurrentFrame();
  if (f < at) return null;
  const a = ramp(f, at, at + 9, EASE.pop);
  const b = ramp(f, at + 6, at + 15, EASE.pop);
  return (
    <div style={{ position: 'absolute', left: 0, width: W, top: y, textAlign: 'center', fontFamily: TAG, fontSize: size, lineHeight: 1.1, color: K.paper, transform: 'rotate(-3deg)', whiteSpace: 'nowrap' }}>
      <span style={{ display: 'inline-block', opacity: a, transform: `scale(${1.25 - 0.25 * a})` }}>Partout où</span>{' '}
      <span style={{ display: 'inline-block', color: K.accL, opacity: b, transform: `scale(${1.3 - 0.3 * b})` }}>ça game&nbsp;!</span>
    </div>
  );
};

const Fin: React.FC<{ at: number }> = ({ at }) => {
  const f = useCurrentFrame();
  if (f < at) return null;
  const pill = ramp(f, at + 30, at + 44, EASE.pop);
  const dispo = ramp(f, s(40.0), s(40.0) + 14, EASE.enter);
  return (
    <>
      <LogoSlam at={at} y={470} w={600} />
      <Tag at={at + s(0.85)} y={840} size={100} />
      <div style={{ position: 'absolute', left: 0, width: W, top: 1090, textAlign: 'center' }}>
        <div style={{ fontFamily: FT.title, fontWeight: 300, fontSize: 50, letterSpacing: '-0.02em', color: K.paper, opacity: dispo, transform: `translateY(${(1 - dispo) * 20}px)`, marginBottom: 34 }}>Dispo dès maintenant</div>
        <span style={{ display: 'inline-block', fontFamily: FT.title, fontWeight: 600, fontSize: 72, letterSpacing: '-0.02em', color: K.paper, background: K.acc, padding: '22px 52px 28px', borderRadius: forme(46), transform: `scale(${0.7 + 0.3 * pill})`, opacity: pill, boxShadow: '0 24px 60px rgba(179,42,59,0.45)' }}>ebok.fr</span>
        <div style={{ marginTop: 40, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 16, fontFamily: FT.body, fontWeight: 700, fontSize: 42, color: K.paper, opacity: ramp(f, s(41.2), s(41.2) + 12) }}>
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

export const V4Presentation: React.FC<{ bgm: boolean; voix: boolean }> = ({ bgm, voix }) => {
  const f = useCurrentFrame();
  const vo: VoLine[] = (VOIX as { a: number; b: number; at: number; text: string; cut?: [number, string, string] }[]).flatMap((l) => {
    const fin = s(l.at + (l.b - l.a) + 0.35);
    if (!l.cut) return [{ at: s(l.at), to: fin, text: l.text }];
    const m = s(l.at + (l.cut[0] - l.a));
    return [{ at: s(l.at), to: m, text: l.cut[1] }, { at: m, to: fin, text: l.cut[2] }];
  });
  const glow = 0.55 + 0.45 * ramp(f, s(T.logo), s(T.logo) + 6);
  // la musique baisse sous la voix (version voix off) ; elle reste pleine sans voix
  // distance (en frames) à la réplique la plus proche → baisse progressive sur 10 frames
  const proche = (fr: number) => Math.min(...vo.map((l) => (fr < l.at ? l.at - fr : fr > l.to ? fr - l.to : 0)));
  const duck = (fr: number) => (voix ? 1 - 0.62 * Math.max(0, 1 - proche(fr) / 10) : 1);
  return (
    <AbsoluteFill style={{ background: K.ink }}>
      <Fonts />
      <style>{`@font-face { font-family: 'Sedgwick Ave Display'; src: url(${staticFile('fonts/sedgwick.woff2')}); }`}</style>
      <Backdrop glow={glow} />

      {/* 1. Accroche : les affiches tombent, les types d'events tapent sur la voix */}
      {f < s(8.3) ? <PosterDeal cards={CARDS} out={s(4.4)} blur={f >= s(0.45) ? Math.min(10, (f - s(0.45)) * 1.2) : 0} /> : null}
      {f >= s(0.45) && f < s(4.4) ? <AbsoluteFill style={{ background: `rgba(20,18,16,${0.55 * ramp(f, s(0.45), s(0.45) + 6)})` }} /> : null}
      {MOTS.map((m, i) => (
        <Stomp key={m.t} text={m.t} at={s(m.at)} until={i < MOTS.length - 1 ? s(MOTS[i + 1].at) : s(4.3)} size={m.size} rot={m.rot} bg={m.bg} />
      ))}
      <Title at={s(4.5)} until={s(8.1)} y={720} size={88} lines={[[{ t: 'Tout l’agenda' }], [{ t: 'du basket,' }], [{ t: 'au même endroit.', b: true, acc: true }]]} />
      <LogoSlam at={s(T.logo)} until={s(10.3)} y={700} w={660} sub="L’agenda du basket" />

      {/* 2–4. Le site dans le téléphone */}
      {f >= s(T.phoneIn) && f < s(T.phoneOut) + 2 ? (
        <Phone
          enter={s(T.phoneIn)}
          exit={s(T.phoneOut)}
          screens={[
            { src: 'p-home', from: 0 }, { src: 'p-map-apercu', from: s(T.apercu) }, { src: 'p-recherche-tape', from: s(T.tape) },
            { src: 'p-recherche-res', from: s(T.res) }, { src: 'p-alerte', from: s(T.alerte) },
            { src: 'p-publier-drop', from: s(T.orga) }, { src: 'p-publier-analyse', from: s(T.analyse) },
            { src: 'p-publier-rempli', from: s(T.rempli) }, { src: 'p-publier-rempli-1', from: s(T.rempli2) },
            { src: 'p-orga-dash', from: s(T.gestion) }, { src: 'p-orga-form', from: s(T.form) },
            { src: 'p-orga-liste', from: s(T.liste) }, { src: 'p-orga-message', from: s(T.msg) },
          ]}
        >
          <Tap x={132} y={489} at={s(11.2)} />
          <Ring x={21} y={507} w={340} h={200} at={s(11.6)} until={s(12.3)} />
          <Tap x={160} y={167} at={s(12.2)} />
          <Ring x={31} y={146} w={328} h={42} at={s(12.5)} until={s(13.5)} r={14} />
          <Tap x={187} y={701} at={s(14.4)} />
          <Tap x={290} y={747} at={s(17.6)} />
          <Ring x={50} y={424} w={290} h={69} at={s(19.6)} until={s(21.2)} />
          <Ring x={50} y={500} w={290} h={28} at={s(21.6)} until={s(23.2)} r={10} />
          <Ring x={15} y={505} w={360} h={233} at={s(30.7)} until={s(31.6)} />
        </Phone>
      ) : null}
      <AfficheVol at={s(T.vol)} land={s(21.25)} />

      <Title at={s(10.4)} until={s(12.3)} y={150} lines={[[{ t: 'Cherche' }], [{ t: 'sur la carte.', b: true, acc: true }]]} />
      <Title at={s(12.4)} until={s(14.4)} y={150} lines={[[{ t: 'Ou tape' }], [{ t: 'ta recherche.', b: true, acc: true }]]} />
      <Title at={s(14.6)} until={s(18.9)} y={150} size={80} lines={[[{ t: 'Les alertes :' }], [{ t: 'prévenu par mail.', b: true, acc: true }]]} />
      <Title at={s(19.4)} until={s(22.2)} y={110} kicker="ORGANISATEURS" lines={[[{ t: 'Glisse' }], [{ t: 'ton affiche.', b: true, acc: true }]]} />
      <Title at={s(22.3)} until={s(27.8)} y={150} lines={[[{ t: 'L’IA remplit' }], [{ t: 'ta fiche.', b: true, acc: true }]]} />
      <Title at={s(28.2)} until={s(36.6)} y={130} size={80} lines={[[{ t: 'Tout se gère' }], [{ t: 'au même endroit.', b: true, acc: true }]]} />
      <Etiquette until={s(36.6)} items={[{ t: 'Inscriptions', at: s(30.6) }, { t: 'Formulaire', at: s(T.form) }, { t: 'Liste des joueurs', at: s(T.liste) }, { t: 'Messages', at: s(T.msg) }]} />

      {/* 5. Fin */}
      <Fin at={s(T.outro)} />
      {f > s(45.3) ? <AbsoluteFill style={{ background: K.ink, opacity: interpolate(f, [s(45.3), s(46)], [0, 1], clamp) }} /> : null}

      {voix ? <Subs lines={vo} /> : null}
      <Sound bgm={bgm} music="m-basketball-training" startFrom={Math.round(MUSIC_T0 * FPS)} total={V4_DURATION} musicVol={0.8} duck={duck} sfx={SFX} voix={voix} voiceFile="voix/pres.mp3" />
    </AbsoluteFill>
  );
};
