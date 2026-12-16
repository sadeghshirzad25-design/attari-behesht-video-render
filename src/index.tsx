import React from "react";
import {Composition} from "remotion";
import {registerRoot} from "remotion";
import {AttariReel} from "./Root";
import {IbnSinaReel} from "./IbnSinaReel";
import {TopicReel, topicReelMetadata, type TopicReelProps} from "./TopicReel";
import {AttariMotionDemo} from "./AttariMotionDemo";

const emptyTopicProps: TopicReelProps = {
  topic_title: "موضوع جدید",
  scenes: [],
  brand_handle: "@attaribehesht.ir",
};

const RemotionRoot: React.FC = () => (
  <>
    <Composition id="AttariReel" component={AttariReel} durationInFrames={720} fps={30} width={1080} height={1920}/>
    <Composition id="IbnSinaReel" component={IbnSinaReel} durationInFrames={900} fps={30} width={1080} height={1920}/>
    <Composition
      id="TopicReel"
      component={TopicReel}
      durationInFrames={900}
      fps={30}
      width={1080}
      height={1920}
      defaultProps={emptyTopicProps}
      calculateMetadata={topicReelMetadata}
    />
    <Composition id="AttariMotionDemo" component={AttariMotionDemo} durationInFrames={360} fps={30} width={1080} height={1920}/>
  </>
);
registerRoot(RemotionRoot);
