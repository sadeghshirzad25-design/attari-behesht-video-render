import React from "react";
import {registerRoot} from "remotion";
import {Composition} from "remotion";
import {SkincareReel} from "./SkincareReel";
import {SKINCARE_DURATIONS} from "./skincare-timing";
const Root:React.FC=()=> <Composition id="SkincareReel" component={SkincareReel} durationInFrames={SKINCARE_DURATIONS.reduce((a,b)=>a+b,0)} fps={30} width={1080} height={1920}/>;
registerRoot(Root);
