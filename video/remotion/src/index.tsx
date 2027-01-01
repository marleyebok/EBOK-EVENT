import React from 'react';
import { Composition, registerRoot } from 'remotion';
import { Promo } from './Promo';
import { DURATION, FPS } from './lib';
import { DURATION_V3, PromoV3 } from './PromoV3';
import { DURATION_V4, PromoV4 } from './PromoV4';
import { V1Lancement, V1_DURATION } from './insta/V1Lancement';
import { V2Trouver, V2_DURATION } from './insta/V2Trouver';
import { V3Organisateurs, V3_DURATION } from './insta/V3Organisateurs';
import { V4Presentation, V4_DURATION } from './insta/V4Presentation';
import { V5Lancement, V5_DURATION } from './insta/V5Lancement';
import { ReelPresentationV2, REEL2_DURATION } from './insta/ReelPresentationV2';
import { ReelPresentationV3, REEL3_DURATION } from './insta/ReelPresentationV3';
import { ReelPresentationV4, REEL4_DURATION } from './insta/ReelPresentationV4';
import { ReelStory, STORY_DURATION } from './insta/ReelStory';

const Root: React.FC = () => (
  <>
    <Composition id="PromoVertical" component={Promo} durationInFrames={DURATION} fps={FPS} width={1080} height={1920} defaultProps={{ bgm: true }} />
    <Composition id="PromoPaysage" component={Promo} durationInFrames={DURATION} fps={FPS} width={1920} height={1080} defaultProps={{ bgm: true }} />
    <Composition id="PromoV3Vertical" component={PromoV3} durationInFrames={DURATION_V3} fps={FPS} width={1080} height={1920} defaultProps={{ bgm: true }} />
    <Composition id="PromoV4Vertical" component={PromoV4} durationInFrames={DURATION_V4} fps={FPS} width={1080} height={1920} defaultProps={{ bgm: true }} />
    <Composition id="V1Lancement" component={V1Lancement} durationInFrames={V1_DURATION} fps={FPS} width={1080} height={1920} defaultProps={{ bgm: true, voix: false }} />
    <Composition id="V2Trouver" component={V2Trouver} durationInFrames={V2_DURATION} fps={FPS} width={1080} height={1920} defaultProps={{ bgm: true, voix: false }} />
    <Composition id="V4Presentation" component={V4Presentation} durationInFrames={V4_DURATION} fps={FPS} width={1080} height={1920} defaultProps={{ bgm: true, voix: true }} />
    <Composition id="V5Lancement" component={V5Lancement} durationInFrames={V5_DURATION} fps={FPS} width={1080} height={1920} defaultProps={{ bgm: true, voix: true }} />
    <Composition id="V3Organisateurs" component={V3Organisateurs} durationInFrames={V3_DURATION} fps={FPS} width={1080} height={1920} defaultProps={{ bgm: true, voix: false }} />
    <Composition id="ReelPresentationV2" component={ReelPresentationV2} durationInFrames={REEL2_DURATION} fps={FPS} width={1080} height={1920} defaultProps={{ bgm: true, voix: true }} />
    <Composition id="ReelPresentationV3" component={ReelPresentationV3} durationInFrames={REEL3_DURATION} fps={FPS} width={1080} height={1920} defaultProps={{ bgm: true, voix: true }} />
    <Composition id="ReelPresentationV4" component={ReelPresentationV4} durationInFrames={REEL4_DURATION} fps={FPS} width={1080} height={1920} defaultProps={{ bgm: true, voix: true }} />
    <Composition id="ReelStory" component={ReelStory} durationInFrames={STORY_DURATION} fps={FPS} width={1080} height={1920} defaultProps={{ bgm: true, voix: true }} />
  </>
);

registerRoot(Root);
