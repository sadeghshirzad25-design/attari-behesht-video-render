import React from "react";
import {registerRoot, Composition} from "remotion";
import {LiverReel} from "./LiverReel";
import {LIVER_DURATIONS} from "./liver-timing";

const LiverOnlyRoot: React.FC = () => (
  <Composition id="LiverReel" component={LiverReel}
    durationInFrames={LIVER_DURATIONS.reduce((a,b)=>a+b,0)+60}
    fps={30} width={1080} height={1920}/>
);
registerRoot(LiverOnlyRoot);
