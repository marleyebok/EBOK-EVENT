import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { Backdrop, Card, Chip, Fonts, K, LogoSlam, Outro, Phone, PosterDeal, Ring, Sfx, Sound, Stomp, Subs, Tap, Title, VoLine, beats, ramp } from './kit';
import TIMING from './voix-timing.json';

/* ====================================================================
   Vidéo 1 — Lancement d'EBOK. Musique « Tonight » (105 BPM, 1 temps =
   0,571 s = 17,1 f). Temps 0 de la vidéo = premier temps du morceau.
   ==================================================================== */
const T = 0.57145;
export const b = beats(T);
const SOURCE_T0 = 0.9066;
export const V1_DURATION = b(66);

/** Voix off : texte, temps de départ et de fin (en temps musicaux). Source unique
 *  pour les sous-titres et pour la génération de la voix. */
export const V1_VO: { from: number; to: number; text: string }[] = [
  { from: 0.3, to: 7.6, text: 'Tournois, camps, détections, 3x3…' },
  { from: 8, to: 15.6, text: 'Avant, fallait chercher partout : les réseaux, les groupes, le bouche-à-oreille.' },
  { from: 16, to: 19.8, text: 'Maintenant, y’a EBOK.' },
  { from: 20, to: 27.6, text: 'Tous les events basket de France, sur une seule carte.' },
  { from: 28, to: 33.6, text: 'Tu filtres par ville, par âge, par type d’event.' },
  { from: 34, to: 43.6, text: 'T’ouvres la fiche : dates, lieu, tarif… et tu t’inscris direct.' },
  { from: 44, to: 51.6, text: 'Et si t’organises, tu publies ton event. C’est gratuit.' },
  { from: 52, to: 63, text: 'EBOK. Partout où ça joue. Rendez-vous sur ebok.fr.' },
];

const CARDS: Card[] = [
  { src: '1', x: 290, y: 430, w: 400, rot: -7, at: -12 },
  { src: '3', x: 790, y: 470, w: 390, rot: 6, at: -8 },
  { src: '5', x: 250, y: 1000, w: 380, rot: 5, at: -4 },
  { src: '6', x: 820, y: 1040, w: 400, rot: -5, at: b(0.75) },
  { src: '7', x: 540, y: 760, w: 430, rot: -2, at: b(1.25) },
  { src: '10', x: 260, y: 1560, w: 390, rot: -6, at: b(2) },
  { src: '11', x: 810, y: 1590, w: 380, rot: 7, at: b(2.5) },
  { src: '8', x: 545, y: 1300, w: 420, rot: 3, at: b(3) },
];

const SFX: Sfx[] = [
  ...CARDS.map((c, i) => ({ from: Math.max(0, c.at), src: i % 2 ? 'swoosh-quick' : 'air-woosh-quick', volume: 0.45 - i * 0.03 })),
  { from: b(8), src: 'transition-snap', volume: 0.4 },
  ...[9, 10, 11, 12].map((n, i) => ({ from: b(n), src: 'paper-move-quick', volume: 0.5 - i * 0.05 })),
  { from: b(15) + 4, src: 'whoosh-big', volume: 0.5 },
  { from: b(16), src: 'impact-cine-big', volume: 0.7, dur: 50 },
  { from: b(20), src: 'whoosh-fast', volume: 0.45 },
  { from: b(23), src: 'impact-zoom-quick', volume: 0.35 },
  { from: b(28), src: 'switch-tap', volume: 0.5 },
  { from: b(34), src: 'switch-tap', volume: 0.5 },
  { from: b(38), src: 'paper-slide', volume: 0.35 },
  { from: b(41), src: 'switch-click-quick', volume: 0.5 },
  { from: b(44), src: 'switch-tap', volume: 0.5 },
  { from: b(48), src: 'riser-cine', volume: 0.35, dur: b(4) },
  { from: b(52), src: 'impact-deep-whoosh', volume: 0.65, dur: 50 },
  { from: b(53), src: 'sparkle', volume: 0.4 },
];

export const V1Lancement: React.FC<{ bgm: boolean; voix: boolean }> = ({ bgm, voix }) => {
  const f = useCurrentFrame();
  const vo: VoLine[] = (TIMING as Record<string, { at: number; to: number }[]>)['1'].map((t, i) => ({ at: t.at, to: t.to, text: V1_VO[i].text }));
  const glow = 0.6 + 0.4 * ramp(f, b(16), b(17));
  return (
    <AbsoluteFill style={{ background: K.ink }}>
      <Fonts />
      <Backdrop glow={glow} />

      {/* 1. Accroche : les affiches tombent, les types d'events tapent sur le temps */}
      {f < b(16) ? <PosterDeal cards={CARDS} out={b(8.5)} blur={f >= b(4) ? Math.min(10, (f - b(4)) * 1.2) : 0} /> : null}
      {f >= b(4) && f < b(8.5) ? <AbsoluteFill style={{ background: `rgba(20,18,16,${0.55 * ramp(f, b(4), b(4) + 6)})` }} /> : null}
      <Stomp text="TOURNOIS" at={b(4)} until={b(5)} size={136} />
      <Stomp text="CAMPS" at={b(5)} until={b(6)} size={170} rot={2} />
      <Stomp text="DÉTECTIONS" at={b(6)} until={b(7)} size={118} />
      <Stomp text="3x3" at={b(7)} until={b(8.5)} size={220} rot={2} bg={K.acc} />

      {/* 2. Avant : chercher partout */}
      <Title at={b(8)} until={b(15.6)} y={300} lines={[[{ t: 'Avant, fallait' }], [{ t: 'chercher' }, { t: 'partout.', b: true, acc: true }]]} />
      <Chip text="Les réseaux" at={b(9)} x={330} y={820} rot={-6} strike={b(13.5)} until={b(15.6)} />
      <Chip text="Les groupes" at={b(10)} x={750} y={960} rot={5} strike={b(13.8)} until={b(15.6)} />
      <Chip text="Les flyers" at={b(11)} x={300} y={1120} rot={4} strike={b(14.1)} until={b(15.6)} />
      <Chip text="Le bouche-à-oreille" at={b(12)} x={620} y={1290} rot={-4} strike={b(14.4)} until={b(15.6)} />

      {/* 3. EBOK */}
      <LogoSlam at={b(16)} until={b(19.9)} y={700} w={660} sub="L’agenda du basket" />

      {/* 4–7. Le site dans le téléphone */}
      {f >= b(20) && f < b(52) ? (
        <Phone
          enter={b(20.1)}
          exit={b(52)}
          screens={[{ src: 'home', from: 0 }, { src: 'resultats', from: b(28) }, { src: 'fiche', from: b(34) }, { src: 'fiche-infos', from: b(38) }, { src: 'publier', from: b(44) }]}
          cams={[{ at: b(22.5), z: 1.55, fx: 195, fy: 450, dur: 22 }, { at: b(27.6), z: 1, fx: 195, fy: 422, dur: 8 }]}
        >
          <Ring x={20} y={190} w={350} h={58} at={b(29.5)} until={b(33.5)} />
          <Tap x={195} y={808} at={b(41)} />
          <Ring x={0} y={771} w={390} h={73} at={b(41)} until={b(43.6)} r={14} />
          <Ring x={31} y={287} w={328} h={90} at={b(46)} until={b(51.5)} />
        </Phone>
      ) : null}
      <Title at={b(20.5)} until={b(27.7)} lines={[[{ t: 'Tous les events' }], [{ t: 'basket,' }, { t: 'une carte.', b: true, acc: true }]]} />
      <Title at={b(28.2)} until={b(33.7)} lines={[[{ t: 'Ville, âge,' }], [{ t: 'type d’event :', b: true, acc: true }], [{ t: 'tu filtres.' }]]} size={76} />
      <Title at={b(34.2)} until={b(43.7)} lines={[[{ t: 'Toutes les infos.' }], [{ t: 'Inscription', b: true, acc: true }], [{ t: 'directe.', b: true, acc: true }]]} size={76} />
      <Title at={b(44.2)} until={b(51.7)} kicker="ORGANISATEURS" lines={[[{ t: 'Publie ton event.' }], [{ t: 'Gratuit.', b: true, acc: true }]]} y={110} />

      {/* 8. Fin */}
      <Outro at={b(52)} />

      {voix ? <Subs lines={vo} /> : null}
      <Sound bgm={bgm} music="tonight" startFrom={Math.round(SOURCE_T0 * 30)} total={V1_DURATION} musicVol={voix ? 0.2 : 0.42} sfx={SFX} voix={voix} voiceFile="voix/v1.mp3" />
    </AbsoluteFill>
  );
};
