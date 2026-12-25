import React from "react";
import {Composition, registerRoot} from "remotion";
import {DailyStoryReel, DAILY_STORY_DURATION} from "./StoryEngine";

const StoryRoot: React.FC = () => (
  <Composition
    id="DailyStoryReel"
    component={DailyStoryReel}
    durationInFrames={DAILY_STORY_DURATION}
    fps={30}
    width={1080}
    height={1920}
  />
);

registerRoot(StoryRoot);
