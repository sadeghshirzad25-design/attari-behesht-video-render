import React from "react";
import {AbsoluteFill, interpolate, useCurrentFrame} from "remotion";

const gold = "#D8B66A";
const cream = "#F5F0E5";
const font = '"Noto Naskh Arabic", "Noto Sans Arabic", sans-serif';

const Lung: React.FC<{frame:number}> = ({frame}) => {
  const breath = 1 + Math.sin(frame / 18) * 0.045;
  const pulse = 0.45 + (Math.sin(frame / 11) + 1) * 0.18;
  return <svg width="820" height="790" viewBox="0 0 820 790" style={{overflow:"visible"}}>
    <defs>
      <linearGradient id="lungFill" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#D8B66A" stopOpacity=".30"/>
        <stop offset=".55" stopColor="#78936B" stopOpacity=".28"/>
        <stop offset="1" stopColor="#1E4B35" stopOpacity=".72"/>
      </linearGradient>
      <radialGradient id="lungGlow"><stop stopColor="#D8B66A" stopOpacity=".32"/><stop offset="1" stopColor="#D8B66A" stopOpacity="0"/></radialGradient>
      <filter id="soft"><feGaussianBlur stdDeviation="13"/></filter>
    </defs>
    <ellipse cx="410" cy="420" rx="320" ry="300" fill="url(#lungGlow)" filter="url(#soft)"/>
    <g transform={`translate(410 380) scale(${breath} 1) translate(-410 -380)`}>
      <path d="M392 112 C388 185 388 220 390 268" stroke={cream} strokeWidth="29" strokeLinecap="round" fill="none" opacity=".88"/>
      <path d="M428 112 C432 185 432 220 430 268" stroke={gold} strokeWidth="5" strokeLinecap="round" fill="none" opacity=".85"/>
      <path d="M400 255 C355 277 326 306 300 352 M420 255 C465 277 494 306 520 352" stroke={cream} strokeWidth="17" strokeLinecap="round" fill="none" opacity=".9"/>
      <path d="M300 352 C270 390 250 430 226 475 M300 352 C310 405 300 454 284 508 M520 352 C550 390 570 430 594 475 M520 352 C510 405 520 454 536 508" stroke={gold} strokeWidth="9" strokeLinecap="round" fill="none" opacity=".78"/>
      <path d="M382 270 C328 235 245 244 188 300 C126 361 111 492 153 590 C181 656 254 667 309 625 C358 588 382 507 385 424 Z" fill="url(#lungFill)" stroke={cream} strokeOpacity=".78" strokeWidth="4"/>
      <path d="M438 270 C492 235 575 244 632 300 C694 361 709 492 667 590 C639 656 566 667 511 625 C462 588 438 507 435 424 Z" fill="url(#lungFill)" stroke={cream} strokeOpacity=".78" strokeWidth="4"/>
      <path d="M390 300 C350 350 323 411 304 486 M430 300 C470 350 497 411 516 486" stroke={gold} strokeWidth="5" strokeLinecap="round" fill="none" opacity=".7"/>
      <path d="M304 486 L235 548 M304 486 L340 566 M516 486 L585 548 M516 486 L480 566" stroke={cream} strokeWidth="4" strokeLinecap="round" fill="none" opacity=".58"/>
    </g>
    {[0,1,2,3,4,5,6,7].map(i=>{
      const angle=i*Math.PI/4+frame*.012;
      const x=410+Math.cos(angle)*(285+Math.sin(frame/13+i)*16);
      const y=400+Math.sin(angle)*(265+Math.cos(frame/17+i)*14);
      return <circle key={i} cx={x} cy={y} r={4+(i%3)} fill={gold} opacity={pulse}/>
    })}
  </svg>;
};

export const AttariMotionDemo: React.FC = () => {
  const frame=useCurrentFrame();
  const titleOpacity=interpolate(frame,[0,18,205,239],[0,1,1,0],{extrapolateLeft:"clamp",extrapolateRight:"clamp"});
  const subtitleY=interpolate(frame,[12,42],[35,0],{extrapolateLeft:"clamp",extrapolateRight:"clamp"});
  const ring=1+Math.sin(frame/19)*.035;
  return <AbsoluteFill style={{background:"radial-gradient(ellipse at 50% 42%,#23432F 0%,#10271B 42%,#07140E 100%)",color:cream,fontFamily:font}}>
    <AbsoluteFill style={{opacity:.24,backgroundImage:"radial-gradient(rgba(216,182,106,.55) 1px,transparent 1px)",backgroundSize:"54px 54px"}}/>
    <div style={{position:"absolute",top:94,left:90,right:90,display:"flex",justifyContent:"space-between",alignItems:"center",color:gold,fontSize:22,letterSpacing:2}}>
      <span>ATTARI BEHESHT</span><span style={{direction:"rtl",letterSpacing:0}}>دانش سلامت · به زبان ساده</span>
    </div>
    <div style={{position:"absolute",top:215,left:0,right:0,textAlign:"center",opacity:titleOpacity,direction:"rtl"}}>
      <div style={{fontSize:30,color:gold,fontWeight:700}}>نفس کشیدن؛ سفری شگفت‌انگیز</div>
      <div style={{fontSize:65,fontWeight:900,lineHeight:1.5,marginTop:12}}>با ریه‌ها آشنا شویم</div>
    </div>
    <div style={{position:"absolute",top:510,left:0,right:0,display:"flex",justifyContent:"center",transform:`scale(${ring})`}}>
      <Lung frame={frame}/>
    </div>
    <div style={{position:"absolute",bottom:270,left:100,right:100,textAlign:"center",direction:"rtl",opacity:titleOpacity,transform:`translateY(${subtitleY}px)`}}>
      <div style={{fontSize:34,fontWeight:800}}>با هر دم، هوا وارد شاخه‌های تنفسی می‌شود</div>
      <div style={{fontSize:23,color:"rgba(245,240,229,.78)",marginTop:16}}>یک نمای آموزشی ساده‌شده؛ نه تصویر پزشکی تشخیصی</div>
    </div>
    <div style={{position:"absolute",bottom:105,left:90,right:90,display:"flex",justifyContent:"space-between",fontSize:19,color:"rgba(245,240,229,.78)"}}>
      <span>فسا · عطاری بهشت</span><span style={{direction:"ltr"}}>@attaribehesht.ir</span>
    </div>
    <div style={{position:"absolute",left:70,right:70,top:70,bottom:70,border:"1px solid rgba(216,182,106,.28)",borderRadius:32,pointerEvents:"none"}}/>
  </AbsoluteFill>;
};
