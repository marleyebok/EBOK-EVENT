import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { Backdrop, Fonts, K, Lift, Outro, PH, Phone, Ring, Sfx, Sound, Subs, Tap, Title, VoLine, beats } from './kit';
import TIMING from './voix-timing.json';

/* ====================================================================
   Vidéo 2 — Trouver un event et s'inscrire (tuto joueur, COURCUTS
   Showcase). Musique « G Eazy NBA type » (86,7 BPM, 1 temps = 0,692 s
   = 20,8 f), calée sur son premier temps fort (12,94 s).
   ==================================================================== */
const T = 0.69231;
export const b2 = beats(T);
const SOURCE_T0 = 12.9428;
export const V2_DURATION = b2(72);
const b = b2;

export const V2_VO: { from: number; to: number; text: string }[] = [
  { from: 0.2, to: 7.7, text: 'Tu cherches ton prochain camp, une détection ? Suis-moi, ça prend trente secondes.' },
  { from: 8, to: 13.8, text: 'Sur ebok.fr, tu tapes ce que tu cherches : détection, Bordeaux.' },
  { from: 14, to: 18.8, text: 'Les résultats tombent direct, sur la carte.' },
  { from: 19, to: 23.8, text: 'Là : COURCUTS Showcase. T’ouvres la fiche.' },
  { from: 24, to: 32.8, text: 'Toutes les infos : 2 et 3 janvier, à Talence, 89 euros, de U15 à U21.' },
  { from: 33, to: 36.8, text: 'Tu l’enregistres pour pas la perdre.' },
  { from: 37, to: 46.8, text: 'Tu cliques sur S’inscrire : ta fiche joueur a déjà tout rempli. Âge, poste, taille, club.' },
  { from: 47, to: 55.8, text: 'Tu vérifies, tu envoies. L’orga valide, et tu suis tout dans Mes événements.' },
  { from: 56, to: 60.8, text: 'Le jour J, ton QR code est prêt.' },
  { from: 61, to: 70, text: 'Ton prochain event t’attend sur ebok.fr.' },
];

const SFX: Sfx[] = [
  { from: b(3), src: 'whoosh-fast', volume: 0.45 },
  { from: b(8), src: 'swoosh-quick', volume: 0.4 },
  { from: b(12), src: 'switch-tap', volume: 0.55 },
  { from: b(14), src: 'swoosh-quick', volume: 0.35 },
  { from: b(15.5), src: 'impact-zoom-quick', volume: 0.3 },
  { from: b(19), src: 'switch-tap', volume: 0.55 },
  { from: b(26), src: 'paper-slide', volume: 0.4 },
  { from: b(31.5), src: 'paper-move-quick', volume: 0.3 },
  { from: b(34), src: 'switch-click-quick', volume: 0.55 },
  { from: b(34.3), src: 'sparkle', volume: 0.25 },
  { from: b(37.5), src: 'switch-tap', volume: 0.55 },
  { from: b(39), src: 'shimmer-sparkle-sweep', volume: 0.3 },
  { from: b(42), src: 'paper-move-quick', volume: 0.3 },
  { from: b(47), src: 'switch-tap', volume: 0.55 },
  { from: b(51), src: 'lock-quick', volume: 0.45 },
  { from: b(56), src: 'impact-zoom-quick', volume: 0.35 },
  { from: b(58), src: 'riser-cine', volume: 0.3, dur: b(3) },
  { from: b(61), src: 'impact-deep-whoosh', volume: 0.6, dur: 50 },
  { from: b(62), src: 'sparkle', volume: 0.4 },
];

export const V2Trouver: React.FC<{ bgm: boolean; voix: boolean }> = ({ bgm, voix }) => {
  const f = useCurrentFrame();
  const vo: VoLine[] = (TIMING as Record<string, { at: number; to: number }[]>)['2'].map((t, i) => ({ at: t.at, to: t.to, text: V2_VO[i].text }));
  return (
    <AbsoluteFill style={{ background: K.ink }}>
      <Fonts />
      <Backdrop />

      {f < b(61) ? (
        <Phone
          enter={b(3)}
          exit={b(61)}
          screens={[
            { src: 'home', from: 0 }, { src: 'tape', from: b(8) }, { src: 'resultats', from: b(13) },
            { src: 'fiche', from: b(19.5) }, { src: 'fiche-infos', from: b(24) }, { src: 'fiche', from: b(33) }, { src: 'fiche-fav', from: b(34.3) },
            { src: 'insc-1', from: b(38) }, { src: 'insc-ok', from: b(47.5) }, { src: 'mes-valide', from: b(50.5) },
            { src: 'qr', from: b(56) },
          ]}
          cams={[
            { at: b(15), z: 1.7, fx: 110, fy: 470, dur: 24 }, { at: b(18.6), z: 1, fx: 195, fy: 422, dur: 8 },
            { at: b(42), z: 1.22, fx: 176, fy: 560, dur: 30 }, { at: b(46.6), z: 1, fx: 195, fy: 422, dur: 8 },
            { at: b(56.3), z: 1.75, fx: 130, fy: 458, dur: 20 },
          ]}
        >
          <Ring x={20} y={118} w={350} h={56} at={b(8.5)} until={b(13)} />
          <Tap x={318} y={146} at={b(12)} />
          <Ring x={28} y={170} w={334} h={20} at={b(13.5)} until={b(15)} r={8} />
          <Tap x={96} y={483} at={b(18)} />
          <Tap x={195} y={808} at={b(19)} />
          <Tap x={195} y={464} at={b(34)} />
          <Ring x={137} y={442} w={115} h={44} at={b(34.3)} until={b(36.8)} r={12} />
          <Tap x={318} y={808} at={b(37.5)} />
          <Ring x={43} y={174} w={304} h={60} at={b(39)} until={b(41.8)} />
          <Tap x={195} y={540} at={b(47)} />
          <Ring x={118} y={414} w={78} h={28} at={b(51)} until={b(55.5)} r={8} />
        </Phone>
      ) : null}
      {f >= b(24) && f < b(33) ? <Lift img="infos-el" r={{ x: 14, y: 291, w: 362, h: 328 }} at={b(25.5)} back={b(31.5)} to={{ cx: 540, cy: 1190, w: 960 }} /> : null}

      <Title at={-14} until={b(7.8)} kicker="TUTO JOUEUR" lines={[[{ t: 'Ton prochain' }], [{ t: 'camp ?', b: true, acc: true }], [{ t: 'Trouvé en 30 s.' }]]} y={110} size={80} />
      <Title at={b(8.2)} until={b(13.8)} lines={[[{ t: 'Tape ce que' }], [{ t: 'tu cherches.', b: true, acc: true }]]} />
      <Title at={b(14.2)} until={b(18.8)} lines={[[{ t: 'Les résultats,' }], [{ t: 'sur la carte.', b: true, acc: true }]]} />
      <Title at={b(19.2)} until={b(23.8)} lines={[[{ t: 'Là :' }, { t: 'COURCUTS', b: true, acc: true }], [{ t: 'Showcase.', b: true, acc: true }]]} />
      <Title at={b(24.2)} until={b(32.8)} lines={[[{ t: 'Dates, lieu, tarif,' }], [{ t: 'âge :' }, { t: 'tout est là.', b: true, acc: true }]]} size={76} />
      <Title at={b(33.2)} until={b(36.8)} lines={[[{ t: 'Enregistre-la.', b: true, acc: true }]]} y={200} />
      <Title at={b(37.2)} until={b(46.8)} lines={[[{ t: 'Ta fiche joueur' }], [{ t: 'remplit tout.', b: true, acc: true }]]} />
      <Title at={b(47.2)} until={b(55.8)} lines={[[{ t: 'Tu envoies.' }], [{ t: 'L’orga valide.', b: true, acc: true }]]} />
      <Title at={b(56.2)} until={b(60.8)} lines={[[{ t: 'Le jour J :' }], [{ t: 'ton QR code.', b: true, acc: true }]]} />

      <Outro at={b(61)} line={[{ t: 'Ton prochain event' }, { t: 't’attend', b: true, acc: true }]} />

      {voix ? <Subs lines={vo} /> : null}
      <Sound bgm={bgm} music="geazy" startFrom={Math.round(SOURCE_T0 * 30)} total={V2_DURATION} musicVol={voix ? 0.4 : 0.85} sfx={SFX} voix={voix} voiceFile="voix/v2.mp3" />
    </AbsoluteFill>
  );
};
export const V2_PH = PH;
