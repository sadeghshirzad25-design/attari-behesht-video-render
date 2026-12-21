import React from "react";
import {registerRoot} from "remotion";
import {Composition} from "remotion";
import {GutBrainReel} from "./GutBrainReel";
import {GUT_BRAIN_DURATIONS} from "./gut-brain-timing";
const Root:React.FC=()=> <Composition id="GutBrainReel" component={GutBrainReel} durationInFrames={GUT_BRAIN_DURATIONS.reduce((a,b)=>a+b,0)} fps={30} width={1080} height={1920}/>;
registerRoot(Root);
