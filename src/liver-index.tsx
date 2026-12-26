import React from "react";
import {Composition, registerRoot} from "remotion";
import {LiverReel, LIVER_REEL_DURATION} from "./LiverReel";

const LiverRoot: React.FC = () => (
  <Composition id="LiverReel" component={LiverReel}
    durationInFrames={LIVER_REEL_DURATION} fps={30} width={1080} height={1920}/>
);
registerRoot(LiverRoot);
