import React from 'react';
import { Composition, registerRoot } from 'remotion';
import { Couverture } from './insta/Couverture';
registerRoot(() => <Composition id="Couverture" component={Couverture} durationInFrames={1} fps={30} width={1080} height={1920} defaultProps={{ n: 1 }} />);
