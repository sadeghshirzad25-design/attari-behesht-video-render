import React from "react";
import {
  AbsoluteFill, Audio, OffthreadVideo, Sequence, staticFile,
  interpolate, spring, useCurrentFrame, useVideoConfig,
} from "remotion";

export type TopicScene = {
  id: string;
  seconds: number;
  on_screen: string;
  asset: string;
  visual_type?: "video";
};

export type TopicReelProps = {
  topic_title: string;
  scenes: TopicScene[];
  narration_audio?: string;
  brand_handle?: string;
};

const GOLD = "#D8B66A";
const IVORY = "#F5F0E5";
const FONT = '"Noto Naskh Arabic", "Noto Sans Arabic", sans-serif';

const TopicSceneView: React.FC<{ scene: TopicScene; index: number }> = ({scene, index}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const entrance = spring({frame, fps, config: {damping: 20, stiffness: 82}});
  const opacity = interpolate(frame, [0, 10, 70, 90], [0, 1, 1, 0], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });
  const zoom = interpolate(frame, [0, 90], [1.075, 1.015], {extrapolateRight: "clamp"});
  const rise = interpolate(entrance, [0, 1], [46, 0]);
  const isLast = index === 5;

  return (
    <AbsoluteFill style={{backgroundColor: "#09170F"}}>
      <OffthreadVideo
        src={staticFile(scene.asset)}
        muted
        style={{width: "100%", height: "100%", objectFit: "cover", transform: `scale(${zoom})`}}
      />
      <AbsoluteFill style={{background: "linear-gradient(180deg,rgba(4,13,8,.42),rgba(4,13,8,.10) 35%,rgba(4,13,8,.88) 100%)"}} />
      <div style={{position: "absolute", top: 66, left: 70, right: 70, display: "flex", justifyContent: "space-between", alignItems: "center", direction: "rtl", fontFamily: FONT, color: IVORY, opacity: .96}}>
        <span style={{fontSize: 21, fontWeight: 800, letterSpacing: .2}}>عطاری بهشت</span>
        <span style={{fontSize: 15, direction: "ltr", fontFamily: "Arial", color: GOLD}}>{index + 1} / 6</span>
      </div>
      <div style={{position: "absolute", left: 78, right: 78, bottom: 350, direction: "rtl", textAlign: "right", fontFamily: FONT, opacity, transform: `translateY(${rise}px)`}}>
        <div style={{width: 74, height: 4, background: GOLD, marginBottom: 28, marginLeft: "auto", boxShadow: "0 0 22px rgba(216,182,106,.45)"}} />
        <div style={{fontSize: isLast ? 67 : 78, lineHeight: 1.55, fontWeight: 900, color: IVORY, textShadow: "0 5px 28px rgba(0,0,0,.55)"}}>{scene.on_screen}</div>
      </div>
      <div style={{position: "absolute", bottom: 112, left: 74, right: 74, display: "flex", justifyContent: "space-between", alignItems: "center", direction: "rtl", color: IVORY, fontFamily: FONT, fontSize: 18}}>
        <span>فسا · بلوار صاحب‌الزمان</span>
        <span style={{direction: "ltr", fontFamily: "Arial", fontSize: 15}}> @attaribehesht.ir </span>
      </div>
      <div style={{position: "absolute", top: 0, left: 0, right: 0, height: 6, background: `linear-gradient(90deg,transparent,${GOLD},transparent)`}} />
    </AbsoluteFill>
  );
};

export const TopicReel: React.FC<TopicReelProps> = ({scenes, narration_audio}) => {
  if (!scenes.length) {
    throw new Error("TopicReel requires at least one scene with an approved visual asset.");
  }
  let cursor = 0;
  return (
    <AbsoluteFill style={{backgroundColor: "#09170F"}}>
      {scenes.map((scene, index) => {
        const from = cursor;
        const duration = Math.max(1, Math.round(scene.seconds * 30));
        cursor += duration;
        return (
          <Sequence key={scene.id} from={from} durationInFrames={duration}>
            <TopicSceneView scene={scene} index={index} />
          </Sequence>
        );
      })}
      {narration_audio ? <Audio src={staticFile(narration_audio)} volume={1} /> : null}
    </AbsoluteFill>
  );
};

export const topicReelMetadata = ({props}: {props: TopicReelProps}) => ({
  durationInFrames: Math.max(1, props.scenes.reduce((sum, scene) => sum + Math.round(scene.seconds * 30), 0)),
  fps: 30,
  width: 1080,
  height: 1920,
});
