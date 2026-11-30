import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { Backdrop, Chip, Fonts, K, Lift, LogoSlam, Outro, Phone, Ring, Sfx, Sound, Stomp, Subs, Tap, Title, VoLine, beats, ramp } from './kit';
import TIMING from './voix-timing.json';

/* ====================================================================
   Vidéo 3 — Organisateurs : tous les outils au même endroit.
   Musique « Tonight » (105 BPM), reprise au temps 64 du morceau (37,48 s)
   pour ne pas réentendre l'ouverture de la vidéo 1.
   ==================================================================== */
const T = 0.57145;
export const b3 = beats(T);
const b = b3;
const SOURCE_T0 = 0.9066 + 64 * T;
export const V3_DURATION = b(100);

export const V3_VO: { from: number; to: number; text: string }[] = [
  { from: 0.2, to: 5.8, text: 'T’organises des tournois, des camps, des détections ?' },
  { from: 6, to: 19.8, text: 'Fini le formulaire Google, le listing Excel, le flyer Canva, les groupes WhatsApp… et la gestion au bloc-notes.' },
  { from: 20, to: 27.8, text: 'Sur EBOK, tout est au même endroit. Et c’est gratuit.' },
  { from: 28, to: 39.8, text: 'Tu publies ton event en deux minutes : ta fiche orga remplit tes coordonnées et ta salle.' },
  { from: 40, to: 50.8, text: 'Tu crées ton formulaire d’inscription sur mesure : âge, poste, taille, autorisations.' },
  { from: 51, to: 57.8, text: 'Les inscriptions arrivent, tu valides en un clic.' },
  { from: 58, to: 66.8, text: 'Pour chaque joueur, t’as toutes ses infos, ses documents et son paiement.' },
  { from: 67, to: 74.8, text: 'Un message à tous tes inscrits ? C’est envoyé direct par mail.' },
  { from: 75, to: 81.8, text: 'Le jour J, tu pointes les présents au QR code.' },
  { from: 82, to: 88.8, text: 'Et t’exportes ta liste en Excel ou en PDF, quand tu veux.' },
  { from: 89, to: 98, text: 'Publie ton premier event sur ebok.fr. C’est gratuit.' },
];

const OUTILS = [
  { t: 'Formulaire Google', x: 360, y: 700, rot: -5, at: 7, s: 14.5 },
  { t: 'Listing Excel', x: 700, y: 860, rot: 4, at: 9, s: 15 },
  { t: 'Flyer Canva', x: 330, y: 1020, rot: 3, at: 11, s: 15.5 },
  { t: 'Groupe WhatsApp', x: 680, y: 1180, rot: -4, at: 13, s: 16 },
  { t: 'Gestion au bloc-notes', x: 520, y: 1340, rot: 2, at: 15.5, s: 16.5 },
];

const SFX: Sfx[] = [
  ...OUTILS.map((o, i) => ({ from: b(o.at), src: 'paper-move-quick', volume: 0.5 - i * 0.04 })),
  ...OUTILS.map((o, i) => ({ from: b(o.s + 1.2), src: i % 2 ? 'switch-click-quick' : 'switch-tap', volume: 0.4 })),
  { from: b(19.4), src: 'whoosh-big', volume: 0.5 },
  { from: b(20), src: 'impact-cine-big', volume: 0.7, dur: 50 },
  { from: b(24), src: 'hit-blow', volume: 0.4 },
  { from: b(28), src: 'whoosh-fast', volume: 0.45 },
  { from: b(30), src: 'switch-click-quick', volume: 0.5 },
  { from: b(34), src: 'swoosh-quick', volume: 0.35 },
  { from: b(40), src: 'swoosh-quick', volume: 0.35 },
  { from: b(45), src: 'paper-move-quick', volume: 0.3 },
  { from: b(51), src: 'swoosh-quick', volume: 0.35 },
  { from: b(53), src: 'switch-tap', volume: 0.5 },
  { from: b(58), src: 'paper-slide', volume: 0.35 },
  { from: b(67), src: 'swoosh-quick', volume: 0.35 },
  { from: b(72), src: 'switch-tap', volume: 0.5 },
  { from: b(72.4), src: 'air-woosh-quick', volume: 0.4 },
  { from: b(75), src: 'swoosh-quick', volume: 0.35 },
  { from: b(77), src: 'camera-shutter-hard', volume: 0.35 },
  { from: b(82), src: 'swoosh-quick', volume: 0.35 },
  { from: b(84), src: 'paper-slide', volume: 0.4 },
  { from: b(85.5), src: 'riser-cine', volume: 0.3, dur: b(3.5) },
  { from: b(89), src: 'impact-deep-whoosh', volume: 0.65, dur: 50 },
  { from: b(90), src: 'sparkle', volume: 0.4 },
];

export const V3Organisateurs: React.FC<{ bgm: boolean; voix: boolean }> = ({ bgm, voix }) => {
  const f = useCurrentFrame();
  const vo: VoLine[] = (TIMING as Record<string, { at: number; to: number }[]>)['3'].map((t, i) => ({ at: t.at, to: t.to, text: V3_VO[i].text }));
  const glow = 0.55 + 0.45 * ramp(f, b(20), b(21));
  return (
    <AbsoluteFill style={{ background: K.ink }}>
      <Fonts />
      <Backdrop glow={glow} />

      {/* 1. Accroche */}
      <Title at={-14} until={b(5.8)} kicker="ORGANISATEURS" y={640} size={96} lines={[[{ t: 'T’organises' }], [{ t: 'des events ?', b: true, acc: true }]]} />

      {/* 2. Le bricolage, rayé outil par outil */}
      <Title at={b(6)} until={b(19.8)} y={300} lines={[[{ t: 'Fini le' }, { t: 'bricolage.', b: true, acc: true }]]} />
      {OUTILS.map((o) => <Chip key={o.t} text={o.t} at={b(o.at)} x={o.x} y={o.y} rot={o.rot} strike={b(o.s + 1.2)} until={b(19.8)} size={50} />)}

      {/* 3. Tout au même endroit */}
      <LogoSlam at={b(20)} until={b(28)} y={640} w={640} sub="Tout au même endroit." />
      <Stomp text="GRATUIT." at={b(24)} until={b(28)} size={110} y={1180} bg={K.acc} rot={-3} />

      {/* 4–10. Les outils, dans le téléphone */}
      {f >= b(28) && f < b(89) ? (
        <Phone
          enter={b(28)}
          exit={b(89)}
          screens={[
            { src: 'publier', from: 0 }, { src: 'profil-orga', from: b(34) },
            { src: 'orga-questions', from: b(40) }, { src: 'orga-questions2', from: b(45.5) },
            { src: 'orga-liste', from: b(51) }, { src: 'orga-inscrit', from: b(58) },
            { src: 'orga-message', from: b(67) }, { src: 'orga-jourj', from: b(75) }, { src: 'orga-export', from: b(82) },
          ]}
        >
          <Tap x={50} y={302} at={b(30)} />
          <Ring x={31} y={287} w={328} h={90} at={b(30)} until={b(33.6)} />
          <Ring x={14} y={128} w={362} h={420} at={b(35)} until={b(39.6)} />
          <Ring x={48} y={385} w={294} h={220} at={b(41.5)} until={b(45.3)} />
          <Ring x={22} y={350} w={290} h={28} at={b(52)} until={b(57.6)} r={10} />
          <Tap x={160} y={366} at={b(53)} />
          <Ring x={32} y={505} w={328} h={124} at={b(68.5)} until={b(71.8)} />
          <Tap x={302} y={704} at={b(72)} />
          <Ring x={25} y={215} w={160} h={36} at={b(76)} until={b(81.6)} r={10} />
        </Phone>
      ) : null}
      {f >= b(82) && f < b(89) ? <Lift img="export-el" r={{ x: 7, y: 485, w: 170, h: 107 }} at={b(84)} back={b(88)} to={{ cx: 540, cy: 1200, w: 560 }} /> : null}

      <Title at={b(28.3)} until={b(39.8)} lines={[[{ t: 'Publie en' }], [{ t: '2 minutes.', b: true, acc: true }]]} />
      <Title at={b(40.3)} until={b(50.8)} lines={[[{ t: 'Ton formulaire' }], [{ t: 'sur mesure.', b: true, acc: true }]]} />
      <Title at={b(51.3)} until={b(57.8)} lines={[[{ t: 'Tu valides' }], [{ t: 'en un clic.', b: true, acc: true }]]} />
      <Title at={b(58.3)} until={b(66.8)} lines={[[{ t: 'Chaque joueur,' }], [{ t: 'toutes ses infos.', b: true, acc: true }]]} size={76} />
      <Title at={b(67.3)} until={b(74.8)} lines={[[{ t: 'Un message à' }], [{ t: 'tous tes inscrits.', b: true, acc: true }]]} size={76} />
      <Title at={b(75.3)} until={b(81.8)} lines={[[{ t: 'Jour J :' }], [{ t: 'pointage QR.', b: true, acc: true }]]} />
      <Title at={b(82.3)} until={b(88.8)} lines={[[{ t: 'Ta liste en' }], [{ t: 'Excel ou PDF.', b: true, acc: true }]]} />

      <Outro at={b(89)} line={[{ t: 'Publie ton event.' }, { t: 'Gratuit.', b: true, acc: true }]} />

      {voix ? <Subs lines={vo} /> : null}
      <Sound bgm={bgm} music="tonight" startFrom={Math.round(SOURCE_T0 * 30)} total={V3_DURATION} musicVol={voix ? 0.2 : 0.42} sfx={SFX} voix={voix} voiceFile="voix/v3.mp3" />
    </AbsoluteFill>
  );
};
