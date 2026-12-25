import React from "react";
import { AbsoluteFill, Audio, Img, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";

type CharacterKind = "hakim" | "apprentice";
type Gesture = "ask" | "explain" | "show" | "listen";
type StoryBeat = { title: string; speaker: CharacterKind; line: string; gesture: Gesture; ending?: boolean; accent: string };

const beats: StoryBeat[] = [
  { title: "راز کیفیت گیاهان", speaker: "apprentice", line: "استاد! از کجا بفهمیم یک گیاه دارویی کیفیت خوبی دارد؟", gesture: "ask", accent: "#B9C98A" },
  { title: "فقط ظاهر کافی نیست", speaker: "hakim", line: "اول به پاکیزگی، رنگ طبیعی و تازگی آن دقت کن.", gesture: "explain", accent: "#D8B66A" },
  { title: "بو و نگهداری را بررسی کن", speaker: "hakim", line: "بوی طبیعی و نگهداری درست هم نشانه‌های مهمی‌اند.", gesture: "show", accent: "#A9C18A" },
  { title: "نام گیاه همه چیز نیست", speaker: "apprentice", line: "پس فقط معروف‌بودن نام یک گیاه کافی نیست؟", gesture: "ask", accent: "#D5B987" },
  { title: "شناخت، آغاز انتخاب بهتر", speaker: "hakim", line: "آفرین! شناخت درست، انتخاب آگاهانه‌تری می‌سازد.", gesture: "explain", accent: "#C2CE9A" },
  { title: "همراه انتخاب آگاهانه شما", speaker: "hakim", line: "برای شناخت و انتخاب بهتر گیاهان، به عطاری بهشت فسا سر بزنید.", gesture: "listen", ending: true, accent: "#D8B66A" }
];

const gold = "#D8B66A";
const cream = "#F5F0E5";
const font = '"Noto Naskh Arabic", "Noto Sans Arabic", sans-serif';

const BotanicalArt: React.FC<{ accent: string }> = ({ accent }) => {
  const f = useCurrentFrame();
  const sway = Math.sin(f / 28) * 8;
  return <>
    <div style={{ position:"absolute", inset:0, opacity:.55, background:"radial-gradient(ellipse at 50% 45%, rgba(73,112,71,.34), transparent 58%), radial-gradient(ellipse at 8% 80%, rgba(9,24,15,.8), transparent 44%)" }} />
    <svg viewBox="0 0 1080 1920" width="100%" height="100%" style={{ position:"absolute", inset:0 }}>
      <defs>
        <radialGradient id="botanicalHalo"><stop stopColor={accent} stopOpacity=".17"/><stop offset="1" stopColor={accent} stopOpacity="0"/></radialGradient>
        <linearGradient id="leafStroke" x1="0" x2="1"><stop stopColor={accent} stopOpacity=".12"/><stop offset="1" stopColor={accent} stopOpacity=".62"/></linearGradient>
      </defs>
      <ellipse cx="540" cy="930" rx="430" ry="510" fill="url(#botanicalHalo)" />
      <circle cx="540" cy="930" r="380" fill="none" stroke={accent} strokeOpacity=".12" strokeWidth="2" strokeDasharray="5 18" />
      <circle cx="540" cy="930" r="440" fill="none" stroke={gold} strokeOpacity=".10" strokeWidth="2" />
      <g transform={`translate(${sway} 0)`} fill="none" stroke="url(#leafStroke)" strokeWidth="4" strokeLinecap="round">
        <path d="M80 1190 Q160 980 120 760 Q190 900 165 1030 Q230 880 300 835" />
        <path d="M120 930 Q55 890 45 815 Q125 840 120 930Z" fill={accent} fillOpacity=".08" />
        <path d="M155 1035 Q235 1000 270 920 Q180 925 155 1035Z" fill={accent} fillOpacity=".08" />
        <path d="M1000 1190 Q920 980 960 760 Q890 900 915 1030 Q850 880 780 835" />
        <path d="M960 930 Q1025 890 1035 815 Q955 840 960 930Z" fill={accent} fillOpacity=".08" />
        <path d="M925 1035 Q845 1000 810 920 Q900 925 925 1035Z" fill={accent} fillOpacity=".08" />
      </g>
      <g fill={gold} opacity=".55">
        <circle cx="170" cy="520" r="4"/><circle cx="900" cy="600" r="3"/><circle cx="245" cy="1350" r="3"/><circle cx="850" cy="1370" r="4"/>
      </g>
    </svg>
  </>;
};

const Character: React.FC<{ kind: CharacterKind; speaking: boolean; gesture: Gesture; side: "left"|"right" }> = ({kind,speaking,gesture,side}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const old = kind === "hakim";
  const bob = Math.sin(frame/15 + (old ? .4 : 1.8))*4;
  const blink = frame % 127 < 5 ? .18 : 1;
  const mouth = speaking ? (Math.sin(frame/2.6)>0 ? 13 : 4) : 3;
  const reveal = spring({frame:Math.max(0,frame-8),fps,config:{damping:15,stiffness:72}});
  const arm = gesture === "show" ? -54 : gesture === "explain" ? -38 : gesture === "ask" ? -25 : 10;
  const armAngle = interpolate(reveal,[0,1],[8,arm]);
  const robe = old ? "#214A32" : "#B99D73";
  const shade = old ? "#102A1D" : "#826B4B";
  const skin = "#C98F6D";
  const mirror = side === "left" ? -1 : 1;
  return <div style={{width:430,height:650,position:"relative",transform:`translateY(${bob}px) scaleX(${mirror})`,filter:"drop-shadow(0 22px 24px rgba(0,0,0,.32))"}}>
    <svg viewBox="0 0 430 650" width="100%" height="100%">
      <defs>
        <linearGradient id={old?"robeOld":"robeYoung"} x1="0" y1="0" x2="1" y2="1"><stop stopColor={old?"#315D40":"#D2B78B"}/><stop offset="1" stopColor={shade}/></linearGradient>
        <linearGradient id={old?"faceOld":"faceYoung"} x1="0" x2="1"><stop stopColor="#E4B38C"/><stop offset="1" stopColor={skin}/></linearGradient>
        <linearGradient id={old?"sleeveOld":"sleeveYoung"} x1="0" x2="1"><stop stopColor={robe}/><stop offset="1" stopColor={shade}/></linearGradient>
      </defs>
      <ellipse cx="215" cy="620" rx="150" ry="18" fill="#020805" opacity=".34"/>
      <path d="M105 616 Q112 456 157 370 Q215 342 273 370 Q318 456 325 616Z" fill={`url(#${old?"robeOld":"robeYoung"})`} stroke={old?"#527A56":"#D7C29F"} strokeOpacity=".38" strokeWidth="3"/>
      <path d="M215 378 L215 615" stroke={old?gold:"#E7D7B8"} strokeWidth="5" opacity=".75"/>
      <path d="M145 422 Q170 470 163 585 M285 422 Q260 470 267 585" fill="none" stroke={shade} strokeWidth="5" opacity=".35"/>
      <path d="M116 470 Q150 488 174 540 M314 470 Q280 488 256 540 M185 432 Q215 455 245 432" fill="none" stroke={old?"#789078":"#E9D7B8"} strokeWidth="3" opacity=".26"/>
      <path d="M132 594 Q215 608 298 594" fill="none" stroke={old?"#0E2419":"#6E593F"} strokeWidth="4" opacity=".3"/>
      <path d="M175 372 L215 420 L255 372" fill="none" stroke={old?"#D9CBAE":"#F0E3CA"} strokeWidth="7" opacity=".9"/>
      <path d="M128 392 Q95 446 92 520" fill="none" stroke={`url(#${old?"sleeveOld":"sleeveYoung"})`} strokeWidth="44" strokeLinecap="round"/>
      <g transform={`rotate(${armAngle} 300 410)`}>
        <path d="M274 390 Q330 400 346 476" fill="none" stroke={`url(#${old?"sleeveOld":"sleeveYoung"})`} strokeWidth="48" strokeLinecap="round"/>
        <path d="M345 468 Q360 495 346 520" fill="none" stroke={skin} strokeWidth="25" strokeLinecap="round"/>
        <path d="M323 455 Q345 465 355 488" fill="none" stroke={old?"#D9CBAE":"#E8D9BE"} strokeWidth="8" opacity=".9"/>
        {gesture === "show" && <g transform="translate(346 495)"><path d="M0 12 Q-43 -38 -60 -14 Q-45 26 0 12Z" fill="#78945A" stroke="#B6C58C" strokeWidth="3"/><path d="M0 12 Q23 -44 52 -22 Q42 18 0 12Z" fill="#526F43" stroke="#A9BB80" strokeWidth="3"/><path d="M0 12 L-5 -32" stroke="#D8B66A" strokeWidth="4"/></g>}
      </g>
      <path d="M120 180 Q108 48 215 45 Q322 48 310 180 L296 236 L134 236Z" fill={old?"#E7E3D8":"#28251F"}/>
      <ellipse cx="215" cy="195" rx="91" ry="112" fill={`url(#${old?"faceOld":"faceYoung"})`} stroke="#F1C39A" strokeOpacity=".45" strokeWidth="3"/>
      <ellipse cx="170" cy="214" rx="24" ry="42" fill="#8C5948" opacity=".075"/><ellipse cx="260" cy="214" rx="24" ry="42" fill="#8C5948" opacity=".075"/>
      <path d="M132 190 Q140 150 171 145 M298 190 Q290 150 259 145" fill="none" stroke="#F8D4B2" strokeWidth="5" opacity=".22"/>
      {old ? <>
        <path d="M121 205 Q125 306 215 333 Q305 306 309 205 Q285 246 260 238 Q240 276 215 278 Q190 276 170 238 Q145 246 121 205Z" fill="#EAE6DA"/>
        <path d="M125 135 Q143 80 215 82 Q287 80 305 135" fill="none" stroke="#F7F1E5" strokeWidth="22" strokeLinecap="round"/>
        <path d="M140 112 Q215 68 290 112" fill="none" stroke="#C8C5B9" strokeWidth="5" opacity=".7"/>
      </> : <>
        <path d="M124 145 Q128 63 215 57 Q302 63 306 145 Q275 111 215 119 Q155 111 124 145Z" fill="#292720"/>
        <path d="M145 108 Q170 70 215 72 Q260 70 285 108" fill="none" stroke="#40392D" strokeWidth="9"/>
      </>}
      <path d="M158 177 Q179 163 196 177 M234 177 Q251 163 272 177" fill="none" stroke={old?"#81745F":"#553A2B"} strokeWidth="8" strokeLinecap="round"/>
      <ellipse cx="180" cy="197" rx="12" ry={11*blink} fill="#F2E6D5"/><ellipse cx="250" cy="197" rx="12" ry={11*blink} fill="#F2E6D5"/>
      <ellipse cx="181" cy="198" rx="6" ry={8*blink} fill={old?"#665B49":"#594536"}/><ellipse cx="249" cy="198" rx="6" ry={8*blink} fill={old?"#665B49":"#594536"}/>
      <circle cx="182" cy="195" r="2.4" fill="#FFF8E9"/><circle cx="250" cy="195" r="2.4" fill="#FFF8E9"/>
      <path d="M165 184 Q180 177 195 184 M235 184 Q250 177 265 184" fill="none" stroke={old?"#756B5C":"#392C24"} strokeWidth="3" opacity=".65"/>
      <path d="M215 199 Q201 226 216 232" fill="none" stroke="#A96D51" strokeWidth="5" strokeLinecap="round"/>
      {old && <>
        <path d="M151 220 Q158 280 215 290 Q272 280 279 220 Q261 256 242 249 Q215 270 188 249 Q169 256 151 220Z" fill="#F2EEE3"/>
        <path d="M161 238 Q177 270 199 274 M269 238 Q253 270 231 274 M177 254 Q215 286 253 254" fill="none" stroke="#C9C4B8" strokeWidth="3" opacity=".75"/>
        <path d="M143 210 Q149 221 160 225 M287 210 Q281 221 270 225" fill="none" stroke="#A77E65" strokeWidth="2" opacity=".45"/>
      </>}
      <ellipse cx="215" cy={old?260:250} rx={old?13:17} ry={mouth} fill="#713E37"/>
      <path d="M153 315 Q215 344 277 315" fill="none" stroke={old?"#D6D1C4":"#9E825A"} strokeWidth="3" opacity=".65"/>
      {old && <path d="M112 375 Q215 348 318 375" fill="none" stroke={gold} strokeWidth="8" opacity=".9"/>}
      {!old && <path d="M180 372 Q215 388 250 372" fill="none" stroke="#E7D7B8" strokeWidth="5" opacity=".8"/>}
    </svg>
  </div>;
};

const StoryScene: React.FC<{beat:StoryBeat;index:number}> = ({beat,index}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const enter = spring({frame,fps,config:{damping:18,stiffness:75}});
  const titleY = interpolate(enter,[0,1],[42,0]);
  const isHakim = beat.speaker === "hakim";
  return <>
    <Audio src={staticFile("assets/story/beat-"+String(index+1).padStart(2,"0")+".mp3")} volume={1}/>
    <AbsoluteFill style={{background:"radial-gradient(ellipse at 50% 38%, #31543B 0%, #183725 42%, #08170F 100%)",color:cream,fontFamily:font,direction:"rtl",overflow:"hidden"}}>
      <BotanicalArt accent={beat.accent}/>
      <div style={{position:"absolute",top:68,left:70,right:70,display:"flex",alignItems:"center",justifyContent:"space-between"}}>
        <div style={{display:"flex",alignItems:"center",gap:15}}><Img src={staticFile("assets/logo.webp")} style={{width:100,height:100,objectFit:"contain"}}/><div><div style={{color:gold,fontSize:27,fontWeight:900}}>عطاری بهشت فسا</div><div style={{color:"rgba(245,240,229,.7)",fontSize:18,marginTop:4}}>روایت دانایی و طبیعت</div></div></div>
        <div style={{border:"1px solid rgba(216,182,106,.48)",borderRadius:30,padding:"10px 20px",fontSize:19,color:cream}}>حکیم و شاگرد</div>
      </div>
      <div style={{position:"absolute",top:270,left:85,right:85,textAlign:"center",transform:`translateY(${titleY}px)`,opacity:enter}}>
        <div style={{fontSize:57,fontWeight:900,lineHeight:1.55,textShadow:"0 8px 26px rgba(0,0,0,.4)"}}>{beat.title}</div>
        <div style={{width:190,height:4,margin:"18px auto 0",background:`linear-gradient(90deg,transparent,${beat.accent},transparent)`}}/>
      </div>
      <div style={{position:"absolute",left:35,right:35,bottom:430,height:640,display:"flex",alignItems:"end",justifyContent:"space-around"}}>
        <div style={{transform:`scale(${beat.speaker==="apprentice"?1.045:.96})`,opacity:beat.speaker==="apprentice"?1:.86}}><Character kind="apprentice" speaking={!isHakim} gesture={beat.gesture} side="left"/></div>
        <div style={{transform:`scale(${isHakim?1.045:.96})`,opacity:isHakim?1:.86}}><Character kind="hakim" speaking={isHakim} gesture={beat.gesture} side="right"/></div>
      </div>
      <div style={{position:"absolute",left:74,right:74,bottom:235,textAlign:"center",padding:"18px 26px 22px",background:"linear-gradient(90deg,rgba(7,22,14,.04),rgba(7,22,14,.78),rgba(7,22,14,.04))",borderTop:"1px solid rgba(216,182,106,.5)",borderBottom:"1px solid rgba(216,182,106,.3)",opacity:interpolate(frame,[0,10],[0,1],{extrapolateRight:"clamp"})}}>
        <div style={{color:beat.accent,fontSize:23,fontWeight:900,marginBottom:8}}>{isHakim?"حکیم":"شاگرد"}</div>
        <div style={{fontSize:34,fontWeight:800,lineHeight:1.8,textShadow:"0 3px 12px rgba(0,0,0,.65)"}}>{beat.line}</div>
      </div>
      <div style={{position:"absolute",bottom:86,left:75,right:75,display:"flex",justifyContent:"space-between",alignItems:"center",color:"rgba(245,240,229,.94)",fontSize:24,fontWeight:800}}>
        <span>عطاری بهشت فسا</span><span style={{direction:"ltr",fontFamily:"Arial,sans-serif",fontSize:23}}>@attaribehesht.ir</span>
      </div>
      {beat.ending && <div style={{position:"absolute",bottom:143,left:70,right:70,textAlign:"center",color:gold,fontSize:23,fontWeight:900}}>فسا، بلوار صاحب‌الزمان  ·  09175550040</div>}
      <div style={{position:"absolute",top:0,left:0,right:0,height:7,background:`linear-gradient(90deg,transparent,${gold},transparent)`}}/>
      <div style={{position:"absolute",bottom:0,left:0,right:0,height:5,background:`linear-gradient(90deg,transparent,${beat.accent},transparent)`}}/>
    </AbsoluteFill>
  </>;
};

export const DailyStoryReel:React.FC = () => <AbsoluteFill style={{background:"#08170F"}}>{beats.map((beat,index)=><Sequence key={beat.title} from={index*210} durationInFrames={210}><StoryScene beat={beat} index={index}/></Sequence>)}</AbsoluteFill>;
export const DAILY_STORY_DURATION = beats.length*210;
