import React from "react";
import {
  AbsoluteFill, Audio, Img, Sequence, interpolate, spring, staticFile,
  useCurrentFrame, useVideoConfig
} from "remotion";

type CharacterKind = "hakim" | "apprentice";
type StoryBeat = {
  title: string;
  speaker: CharacterKind;
  line: string;
  gesture: "ask" | "explain" | "show" | "listen";
  ending?: boolean;
};

const beats: StoryBeat[] = [
  { title: "راز کیفیت گیاهان", speaker: "apprentice", line: "استاد! از کجا بفهمیم یک گیاه دارویی کیفیت خوبی دارد؟", gesture: "ask" },
  { title: "فقط ظاهر کافی نیست", speaker: "hakim", line: "اول به پاکیزگی، رنگ طبیعی و تازگی آن دقت کن.", gesture: "explain" },
  { title: "بو و نگهداری را بررسی کن", speaker: "hakim", line: "بوی طبیعی و نگهداری درست هم نشانه‌های مهمی‌اند.", gesture: "show" },
  { title: "نام گیاه همه چیز نیست", speaker: "apprentice", line: "پس فقط معروف‌بودن نام یک گیاه کافی نیست؟", gesture: "ask" },
  { title: "شناخت، آغاز انتخاب بهتر", speaker: "hakim", line: "آفرین! شناخت درست، انتخاب آگاهانه‌تری می‌سازد.", gesture: "explain" },
  { title: "همراه انتخاب آگاهانه شما", speaker: "hakim", line: "برای شناخت و انتخاب بهتر گیاهان، به عطاری بهشت فسا سر بزنید.", gesture: "listen", ending: true }
];

const gold = "#D8B66A";
const cream = "#F5F0E5";
const green = "#10251A";
const font = '"Noto Naskh Arabic", "Noto Sans Arabic", sans-serif';

const Character: React.FC<{
  kind: CharacterKind;
  speaking: boolean;
  gesture: StoryBeat["gesture"];
  side: "left" | "right";
}> = ({ kind, speaking, gesture, side }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const isHakim = kind === "hakim";
  const bob = Math.sin(frame / 13 + (isHakim ? 0 : 1.4)) * 5;
  const blink = frame % 113 < 5 ? 0.18 : 1;
  const talk = speaking ? (Math.sin(frame / 3.2) > 0.12 ? 10 : 3) : 3;
  const armIn = spring({ frame: Math.max(0, frame - 9), fps, config: { damping: 14, stiffness: 85 } });
  const armAngle = gesture === "show" || gesture === "explain"
    ? interpolate(armIn, [0, 1], [12, -38])
    : gesture === "ask" ? interpolate(armIn, [0, 1], [8, -24]) : 8;
  const flip = side === "left" ? -1 : 1;
  const robe = isHakim ? "#173D2A" : "#B59A70";
  const robeShade = isHakim ? "#0B2418" : "#806747";
  const skin = "#C88F6A";
  return (
    <div style={{
      width: 410, height: 610, position: "relative",
      transform: `translateY(${bob}px) scaleX(${flip})`,
      filter: "drop-shadow(0 26px 28px rgba(0,0,0,.32))"
    }}>
      <svg viewBox="0 0 420 620" width="100%" height="100%" role="img" aria-label={isHakim ? "حکیم" : "شاگرد"}>
        <defs>
          <linearGradient id={isHakim ? "robeH" : "robeA"} x1="0" x2="1" y1="0" y2="1">
            <stop offset="0" stopColor={robe} />
            <stop offset="1" stopColor={robeShade} />
          </linearGradient>
          <linearGradient id={isHakim ? "skinH" : "skinA"} x1="0" x2="1">
            <stop offset="0" stopColor="#E0AC83" />
            <stop offset="1" stopColor={skin} />
          </linearGradient>
        </defs>
        <ellipse cx="210" cy="586" rx="145" ry="20" fill="rgba(0,0,0,.22)" />
        <path d="M92 590 Q103 430 150 365 L270 365 Q319 432 330 590 Z" fill={`url(#${isHakim ? "robeH" : "robeA"})`} />
        <path d="M210 376 L210 588" stroke={isHakim ? "#D8B66A" : "#E4D2B2"} strokeWidth="5" opacity=".8" />
        <path d="M151 390 Q108 426 92 520" fill="none" stroke={robeShade} strokeWidth="34" strokeLinecap="round" />
        <g transform={`rotate(${armAngle} 302 420)`}>
          <path d="M270 390 Q330 400 344 478" fill="none" stroke={robe} strokeWidth="48" strokeLinecap="round" />
          <path d="M344 470 Q354 495 342 516" fill="none" stroke={skin} strokeWidth="25" strokeLinecap="round" />
          {gesture === "show" && <g transform="translate(337 495)">
            <path d="M0 10 Q-36 -28 -52 -12 Q-42 20 0 10" fill="#78915A" stroke="#C1C98C" strokeWidth="2" />
            <path d="M0 10 Q20 -34 42 -20 Q34 12 0 10" fill="#526F43" stroke="#A8B77A" strokeWidth="2" />
            <path d="M0 10 L-4 -28" stroke="#D8B66A" strokeWidth="3" />
          </g>}
        </g>
        <path d="M124 170 Q116 42 210 42 Q304 42 296 170 L286 245 L134 245 Z" fill={isHakim ? "#E3E0D3" : "#20201D"} />
        <ellipse cx="210" cy="190" rx="93" ry="116" fill={`url(#${isHakim ? "skinH" : "skinA"})`} />
        {isHakim
          ? <path d="M120 210 Q127 310 210 324 Q293 310 300 210 Q278 240 258 238 Q235 270 210 270 Q185 270 162 238 Q142 240 120 210" fill="#E8E3D7" />
          : <path d="M125 126 Q135 58 210 58 Q286 58 296 126 Q255 100 210 112 Q163 102 125 126" fill="#24231F" />}
        <path d="M160 177 Q179 164 194 177" fill="none" stroke="#4A3025" strokeWidth="7" strokeLinecap="round" />
        <path d="M226 177 Q243 164 260 177" fill="none" stroke="#4A3025" strokeWidth="7" strokeLinecap="round" />
        <ellipse cx="179" cy="194" rx="7" ry={9 * blink} fill="#241C18" />
        <ellipse cx="241" cy="194" rx="7" ry={9 * blink} fill="#241C18" />
        <path d="M210 198 Q198 224 211 229" fill="none" stroke="#A96D51" strokeWidth="5" strokeLinecap="round" />
        {isHakim && <path d="M147 215 Q157 266 210 274 Q263 266 273 215 Q259 244 240 239 Q210 258 180 239 Q161 244 147 215" fill="#F0EBDD" />}
        <ellipse cx="210" cy={isHakim ? 250 : 246} rx={isHakim ? 13 : 17} ry={talk} fill="#713E37" />
        {isHakim && <path d="M151 132 Q162 82 210 86 Q258 82 269 132" fill="none" stroke="#F0EBDD" strokeWidth="14" strokeLinecap="round" />}
        <path d="M118 360 Q210 330 302 360" fill="none" stroke={gold} strokeWidth="7" opacity=".85" />
      </svg>
    </div>
  );
};

const StoryScene: React.FC<{ beat: StoryBeat; index: number }> = ({ beat, index }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const intro = spring({ frame, fps, config: { damping: 18, stiffness: 78 } });
  const titleY = interpolate(intro, [0, 1], [36, 0]);
  const active = beat.speaker;
  return (
    <>
      <Audio src={staticFile("assets/story/beat-" + String(index + 1).padStart(2, "0") + ".mp3")} volume={1} />
      <AbsoluteFill style={{
      background: "radial-gradient(ellipse at 50% 34%, #31533A 0%, #173624 38%, #09180F 100%)",
      color: cream, fontFamily: font, direction: "rtl"
    }}>
      <AbsoluteFill style={{
        opacity: .14,
        backgroundImage: "linear-gradient(rgba(216,182,106,.22) 1px, transparent 1px),linear-gradient(90deg,rgba(216,182,106,.22) 1px,transparent 1px)",
        backgroundSize: "92px 92px",
        maskImage: "linear-gradient(to bottom,black,transparent 78%)"
      }} />
      <div style={{ position: "absolute", top: 95, right: 76, left: 76, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div style={{ color: gold, fontSize: 22, fontWeight: 800, letterSpacing: 1 }}>حکیم و شاگرد</div>
        <Img src={staticFile("assets/logo.webp")} style={{ width: 112, height: 112, objectFit: "contain" }} />
      </div>
      <div style={{ position: "absolute", top: 280, right: 78, left: 78, textAlign: "center", transform: `translateY(${titleY}px)`, opacity: intro }}>
        <div style={{ fontSize: 58, fontWeight: 900, lineHeight: 1.55, textShadow: "0 8px 26px rgba(0,0,0,.32)" }}>{beat.title}</div>
        <div style={{ width: 170, height: 3, margin: "16px auto 0", background: `linear-gradient(90deg,transparent,${gold},transparent)` }} />
      </div>
      <div style={{ position: "absolute", left: 34, right: 34, bottom: 380, height: 660, display: "flex", alignItems: "end", justifyContent: "space-around" }}>
        <Character kind="apprentice" speaking={active === "apprentice"} gesture={beat.gesture} side="left" />
        <Character kind="hakim" speaking={active === "hakim"} gesture={beat.gesture} side="right" />
      </div>
      <div style={{
        position: "absolute", left: 76, right: 76, bottom: 245, textAlign: "center",
        padding: "20px 24px 24px", background: "linear-gradient(90deg,rgba(7,22,14,.12),rgba(7,22,14,.78),rgba(7,22,14,.12))",
        borderTop: "1px solid rgba(216,182,106,.42)", borderBottom: "1px solid rgba(216,182,106,.25)",
        opacity: interpolate(frame, [0, 12], [0, 1], { extrapolateRight: "clamp" })
      }}>
        <div style={{ color: gold, fontSize: 22, fontWeight: 900, marginBottom: 8 }}>{active === "hakim" ? "حکیم" : "شاگرد"}</div>
        <div style={{ fontSize: 34, fontWeight: 800, lineHeight: 1.85 }}>{beat.line}</div>
      </div>
      <div style={{ position: "absolute", bottom: 90, left: 76, right: 76, display: "flex", justifyContent: "space-between", alignItems: "center", color: "rgba(245,240,229,.86)", fontSize: 19 }}>
        <span>عطاری بهشت فسا</span>
        <span style={{ direction: "ltr", fontFamily: "Arial,sans-serif" }}>@attaribehesht.ir</span>
      </div>
      {beat.ending && <div style={{ position: "absolute", bottom: 142, left: 76, right: 76, textAlign: "center", color: gold, fontSize: 20, fontWeight: 800 }}>فسا، بلوار صاحب‌الزمان · 09175550040</div>}
      <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 6, background: `linear-gradient(90deg,transparent,${gold},transparent)` }} />
    </AbsoluteFill>
    </>
  );
};

export const DailyStoryReel: React.FC = () => (
  <AbsoluteFill style={{ background: green }}>
    {beats.map((beat, index) => (
      <Sequence key={beat.title} from={index * 210} durationInFrames={210}>
        <StoryScene beat={beat} index={index} />
      </Sequence>
    ))}
  </AbsoluteFill>
);

export const DAILY_STORY_DURATION = beats.length * 210;
