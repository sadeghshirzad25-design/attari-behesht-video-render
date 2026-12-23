import React from "react";
import {registerRoot,Composition} from "remotion";
import {GingerReel} from "./GingerReel";
import {GINGER_DURATIONS} from "./ginger-timing";
const GingerOnlyRoot:React.FC=()=> <Composition id="GingerReel" component={GingerReel} durationInFrames={GINGER_DURATIONS.reduce((a,b)=>a+b,0)} fps={30} width={1080} height={1920}/>;
registerRoot(GingerOnlyRoot);
