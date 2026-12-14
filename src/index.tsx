import React from "react";
import {registerRoot} from "remotion";
import {Composition} from "remotion";
import {AttariReel} from "./Root";
const RemotionRoot:React.FC=()=> <Composition id="AttariReel" component={AttariReel} durationInFrames={540} fps={30} width={1080} height={1920}/>;
registerRoot(RemotionRoot);
