import React from "react";
import {Composition,registerRoot} from "remotion";
import {SleepWakefulnessReel} from "./SleepWakefulnessReel";
import {SLEEP_WAKE_DURATIONS} from "./sleep-wakefulness-timing";
// Dedicated root isolates this reel from unrelated legacy composition imports.
const SleepRoot:React.FC=()=> <Composition id="SleepWakefulnessReel" component={SleepWakefulnessReel} durationInFrames={SLEEP_WAKE_DURATIONS.reduce((a,b)=>a+b,0)} fps={30} width={1080} height={1920}/>;
registerRoot(SleepRoot);
