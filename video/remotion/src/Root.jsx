import React from 'react';
import { Composition } from 'remotion';
import data from '../scenes.json';
import { Main, totalFrames } from './Video.jsx';
import { Ad30, totalFrames as ad30Frames } from './Ad30.jsx';
import plan from '../plan30.json';
import { Capa } from './Capa.jsx';
import { MultiAd, multiFrames } from './MultiAd.jsx';

export const RemotionRoot = () => (
  <>
    <Composition id="fabriq-horizontal" component={Main} durationInFrames={totalFrames()} fps={data.fps} width={data.width} height={data.height} />
    <Composition id="fabriq-vertical" component={Main} durationInFrames={totalFrames()} fps={data.fps} width={1080} height={1920} />
    <Composition id="anuncio30-vertical" component={Ad30} defaultProps={{ fmt: 'v' }} durationInFrames={ad30Frames()} fps={plan.fps} width={1080} height={1920} />
    <Composition id="anuncio30-horizontal" component={Ad30} defaultProps={{ fmt: 'h' }} durationInFrames={ad30Frames()} fps={plan.fps} width={1920} height={1080} />
    <Composition id="anuncio-multi-vertical" component={MultiAd} defaultProps={{ fmt: 'v' }} durationInFrames={multiFrames()} fps={30} width={1080} height={1920} />
    <Composition id="anuncio-multi-horizontal" component={MultiAd} defaultProps={{ fmt: 'h' }} durationInFrames={multiFrames()} fps={30} width={1920} height={1080} />
    <Composition id="capa-vertical" component={Capa} defaultProps={{ fmt: 'v' }} durationInFrames={1} fps={plan.fps} width={1080} height={1920} />
    <Composition id="capa-quadrada" component={Capa} defaultProps={{ fmt: 'q' }} durationInFrames={1} fps={plan.fps} width={1080} height={1080} />
    <Composition id="capa-horizontal" component={Capa} defaultProps={{ fmt: 'h' }} durationInFrames={1} fps={plan.fps} width={1280} height={720} />
  </>
);
