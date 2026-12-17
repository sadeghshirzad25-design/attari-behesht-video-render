import React from "react";
import {registerRoot} from "remotion";
import {Composition} from "remotion";
import {AttariReel} from "./Root";
import {IbnSinaReel} from "./IbnSinaReel";
import {RaziReel} from "./RaziReel";
import {JORJANI_DURATIONS} from "./jorjani-timing";
import {JorjaniReel} from "./JorjaniReel";
import {RAZI_DURATIONS} from "./razi-timing";
const RemotionRoot:React.FC=()=> <>
  <Composition id="AttariReel" component={AttariReel} durationInFrames={720} fps={30} width={1080} height={1920}/>
  <Composition id="IbnSinaReel" component={IbnSinaReel} durationInFrames={900} fps={30} width={1080} height={1920}/>
  <Composition id="RaziReel" component={RaziReel} durationInFrames={RAZI_DURATIONS.reduce((a,b)=>a+b,0)} fps={30} width={1080} height={1920}/>
  <Composition id="JorjaniReel" component={JorjaniReel} durationInFrames={JORJANI_DURATIONS.reduce((a,b)=>a+b,0)} fps={30} width={1080} height={1920}/>
</>;
registerRoot(RemotionRoot);
