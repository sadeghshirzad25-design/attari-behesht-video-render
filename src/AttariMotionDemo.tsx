import React from "react";
import {AbsoluteFill, interpolate, useCurrentFrame} from "remotion";

const gold = "#D9B96E";
const cream = "#F6F0E3";
const mint = "#9CB99A";
const font = '"Noto Naskh Arabic", "Noto Sans Arabic", sans-serif';
const clamp = {extrapolateLeft:"clamp" as const, extrapolateRight:"clamp" as const};

const LungHero: React.FC<{frame:number}> = ({frame}) => {
  const inhale = (Math.sin((frame-35)/23)+1)/2;
  const scale = 0.965 + inhale*0.075;
  const flow = (frame*4.4)%560;
  const particles = Array.from({length:15},(_,i)=>{
    const p=(frame*3.1+i*47)%590;
    const branch=i%2===0;
    const x=branch ? 540 + Math.sin(p/70+i)*105 : 540 - Math.sin(p/70+i)*105;
    const y=160+p;
    return <circle key={i} cx={x} cy={y} r={i%3===0?6:4} fill={i%2?gold:"#D9F0D7"} opacity={0.25+0.65*Math.sin((p/590)*Math.PI)}/>;
  });
  return <svg width="100%" height="100%" viewBox="0 0 1080 1120" style={{overflow:"visible"}}>
    <defs>
      <linearGradient id="lungGlass" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#D9E6C8" stopOpacity=".42"/>
        <stop offset=".35" stopColor="#789B75" stopOpacity=".48"/>
        <stop offset=".72" stopColor="#315E43" stopOpacity=".88"/>
        <stop offset="1" stopColor="#102C20" stopOpacity=".96"/>
      </linearGradient>
      <linearGradient id="edge" x1="0" y1="0" x2="1" y2="1">
        <stop stopColor="#FFF4CF" stopOpacity=".9"/><stop offset="1" stopColor={gold} stopOpacity=".18"/>
      </linearGradient>
      <radialGradient id="aura"><stop stopColor="#D6B66A" stopOpacity=".26"/><stop offset="1" stopColor="#D6B66A" stopOpacity="0"/></radialGradient>
      <filter id="blur"><feGaussianBlur stdDeviation="30"/></filter>
      <filter id="shadow"><feGaussianBlur stdDeviation="18"/></filter>
    </defs>
    <ellipse cx="540" cy="570" rx="430" ry="420" fill="url(#aura)" filter="url(#blur)"/>
    <g transform={`translate(540 570) scale(${scale}) translate(-540 -570)`}>
      <ellipse cx="340" cy="650" rx="205" ry="340" fill="#000" opacity=".35" filter="url(#shadow)"/>
      <ellipse cx="740" cy="650" rx="205" ry="340" fill="#000" opacity=".35" filter="url(#shadow)"/>
      <path d="M512 95 L512 350 Q512 390 468 422 L420 465 M568 95 L568 350 Q568 390 612 422 L660 465" stroke="#D7E1CE" strokeWidth="45" strokeLinecap="round" fill="none" opacity=".13"/>
      <path d="M512 95 L512 350 Q512 390 468 422 L420 465 M568 95 L568 350 Q568 390 612 422 L660 465" stroke={cream} strokeWidth="22" strokeLinecap="round" fill="none" opacity=".94"/>
      <path d="M540 90 L540 350" stroke={gold} strokeWidth="4" opacity=".8"/>
      <path d="M468 422 C390 360 290 370 220 450 C135 550 120 760 205 900 C260 990 385 970 440 875 C490 790 485 620 468 422Z" fill="url(#lungGlass)" stroke="url(#edge)" strokeWidth="7"/>
      <path d="M612 422 C690 360 790 370 860 450 C945 550 960 760 875 900 C820 990 695 970 640 875 C590 790 595 620 612 422Z" fill="url(#lungGlass)" stroke="url(#edge)" strokeWidth="7"/>
      <path d="M468 422 C390 360 290 370 220 450 C135 550 120 760 205 900 C260 990 385 970 440 875 C490 790 485 620 468 422Z" fill="none" stroke="#E8E4C9" strokeWidth="2" opacity=".3" transform="translate(-10 -12)"/>
      <path d="M612 422 C690 360 790 370 860 450 C945 550 960 760 875 900 C820 990 695 970 640 875 C590 790 595 620 612 422Z" fill="none" stroke="#E8E4C9" strokeWidth="2" opacity=".3" transform="translate(10 -12)"/>
      <g fill="none" strokeLinecap="round">
        <path d="M540 350 C470 410 390 470 350 570 S290 720 260 820 M540 350 C610 410 690 470 730 570 S790 720 820 820" stroke={cream} strokeWidth="19" opacity=".9"/>
        <path d="M350 570 L245 650 M350 570 L390 700 M730 570 L835 650 M730 570 L690 700" stroke={gold} strokeWidth="12" opacity=".9"/>
        <path d="M260 820 L215 875 M260 820 L315 900 M390 700 L360 820 M820 820 L865 875 M820 820 L765 900 M690 700 L720 820" stroke={mint} strokeWidth="8" opacity=".9"/>
        <path d="M540 350 C470 410 390 470 350 570 S290 720 260 820 M540 350 C610 410 690 470 730 570 S790 720 820 820" stroke="#FFF7DF" strokeWidth="3" opacity=".8"/>
      </g>
      {particles}
    </g>
    <path d={`M540 ${130+flow*.45} L540 ${Math.min(390,130+flow*.45)}`} stroke={gold} strokeWidth="4" opacity=".65" strokeDasharray="12 18"/>
  </svg>;
};

export const AttariMotionDemo: React.FC = () => {
  const f=useCurrentFrame();
  const intro=interpolate(f,[0,28],[0,1],clamp);
  const hero=interpolate(f,[24,58],[0,1],clamp);
  const info=interpolate(f,[190,220],[0,1],clamp);
  const outro=interpolate(f,[300,345],[0,1],clamp);
  const fade=interpolate(f,[0,12,345,359],[0,1,1,0],clamp);
  const drift=Math.sin(f/34)*12;
  return <AbsoluteFill style={{background:"radial-gradient(ellipse at 50% 46%,#294A34 0%,#142D20 46%,#07150E 100%)",color:cream,fontFamily:font,opacity:fade}}>
    <AbsoluteFill style={{opacity:.18,backgroundImage:"radial-gradient(rgba(220,190,116,.65) 1px,transparent 1px)",backgroundSize:"62px 62px",transform:`translateY(${(f%62)*.35}px)`}}/>
    <div style={{position:"absolute",top:82,left:76,right:76,display:"flex",justifyContent:"space-between",color:gold,fontSize:21,letterSpacing:2,opacity:fade}}>
      <span>ATTARI BEHESHT</span><span style={{direction:"rtl",letterSpacing:0}}>دانش سلامت · به زبان ساده</span>
    </div>
    <div style={{position:"absolute",top:235,left:70,right:70,textAlign:"center",direction:"rtl",opacity:intro,transform:`translateY(${(1-intro)*35}px)`}}>
      <div style={{fontSize:30,color:gold,fontWeight:700}}>سفری شگفت‌انگیز در بدن انسان</div>
      <div style={{fontSize:68,fontWeight:900,lineHeight:1.45,marginTop:15}}>هر نفس چه مسیری را طی می‌کند؟</div>
      <div style={{width:180,height:3,background:gold,margin:"26px auto",transform:`scaleX(${intro})`}}/>
    </div>
    <div style={{position:"absolute",top:510,left:0,right:0,height:1050,opacity:hero,transform:`translateY(${(1-hero)*70+drift}px) scale(${.92+hero*.08})`}}>
      <LungHero frame={f}/>
    </div>
    <div style={{position:"absolute",left:85,right:85,bottom:245,textAlign:"center",direction:"rtl",opacity:info,transform:`translateY(${(1-info)*25}px)`}}>
      <div style={{fontSize:38,fontWeight:900}}>هوا از نای به شاخه‌های ظریف‌تر می‌رسد</div>
      <div style={{fontSize:25,color:"#D8DFD2",marginTop:18,lineHeight:1.8}}>در ریه‌ها، شاخه‌های تنفسی هوا را به میلیون‌ها کیسه هوایی می‌رسانند.</div>
      <div style={{fontSize:19,color:gold,marginTop:12}}>نمای آموزشی ساده‌شده؛ نه تصویر پزشکی تشخیصی</div>
    </div>
    <div style={{position:"absolute",inset:65,border:"1px solid rgba(217,185,110,.28)",borderRadius:34,pointerEvents:"none"}}/>
    <div style={{position:"absolute",bottom:100,left:80,right:80,textAlign:"center",direction:"rtl",opacity:outro}}>
      <div style={{fontSize:36,color:gold,fontWeight:800}}>عطاری بهشت</div>
      <div style={{fontSize:22,marginTop:12}}>با مراجعه به عطاری بهشت، شروع سبک زندگی سالم</div>
      <div style={{fontSize:18,marginTop:12,color:"#D8DFD2",direction:"ltr"}}>@attaribehesht.ir</div>
    </div>
  </AbsoluteFill>;
};
