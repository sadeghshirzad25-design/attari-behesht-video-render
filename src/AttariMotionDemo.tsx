import React from "react";
import {AbsoluteFill, interpolate, useCurrentFrame} from "remotion";

const C={gold:"#D9B96E",cream:"#F7F1E5",sage:"#B8CBAA",deep:"#07130D",green:"#244B34"};
const font='"Noto Naskh Arabic","Noto Sans Arabic",sans-serif';
const clamp={extrapolateLeft:"clamp" as const,extrapolateRight:"clamp" as const};
const fade=(f:number,a:number,b:number)=>interpolate(f,[a,a+14,b,b+14],[0,1,1,0],clamp);
const drift=(f:number,n:number)=>Math.sin(f/31+n*1.7)*16;
const Particles:React.FC<{f:number}> = ({f})=><svg viewBox="0 0 1080 1920" style={{position:"absolute",inset:0,width:"100%",height:"100%"}}>{Array.from({length:48},(_,i)=>{const x=(i*197+drift(f,i)*3+1080)%1080,y=(i*139-f*(.32+i%4*.11)+2400)%1920;return <circle key={i} cx={x} cy={y} r={i%7===0?3:1.5} fill={i%3===0?C.gold:C.sage} opacity={.15+.24*Math.sin(f/23+i)**2}/>})}</svg>;
const Glass:React.FC<{children:React.ReactNode;style?:React.CSSProperties}> = ({children,style})=><div style={{background:"linear-gradient(135deg,rgba(244,239,222,.13),rgba(244,239,222,.035))",border:"1px solid rgba(217,185,110,.38)",boxShadow:"0 22px 70px rgba(0,0,0,.25),inset 0 1px rgba(255,255,255,.12)",backdropFilter:"blur(12px)",borderRadius:28,...style}}>{children}</div>;

const Hero:React.FC<{f:number}> = ({f})=>{
 const p=1+Math.sin(f/9)*.018, turn=f*1.1;
 return <div style={{position:"absolute",top:245,left:0,right:0,height:820,display:"flex",alignItems:"center",justifyContent:"center"}}>
 <div style={{position:"absolute",width:660,height:660,borderRadius:"50%",border:"1px solid rgba(217,185,110,.35)",transform:`rotate(${turn}deg)`,boxShadow:"0 0 100px rgba(217,185,110,.10),inset 0 0 80px rgba(217,185,110,.06)"}}/>
 <div style={{position:"absolute",width:520,height:520,borderRadius:"50%",border:"1px dashed rgba(184,203,170,.35)",transform:`rotate(${-turn*1.4}deg)`}}/>
 <svg viewBox="0 0 720 720" width="690" height="690" style={{transform:`scale(${p})`,filter:"drop-shadow(0 30px 40px rgba(0,0,0,.3))"}}>
 <defs><radialGradient id="lungL" cx=".38" cy=".3" r=".8"><stop stopColor="#E6EBD7"/><stop offset=".22" stopColor="#AFCBA4"/><stop offset=".58" stopColor="#56835F"/><stop offset="1" stopColor="#173B29"/></radialGradient><linearGradient id="bronch" x2="0" y2="1"><stop stopColor="#FFF7E3"/><stop offset=".35" stopColor="#D8DCC0"/><stop offset="1" stopColor="#789C78"/></linearGradient><filter id="lungTexture"><feTurbulence type="fractalNoise" baseFrequency=".035" numOctaves="3" seed="7"/><feColorMatrix values="0 0 0 0 .45 0 0 0 0 .58 0 0 0 0 .42 0 0 0 .18 0"/><feBlend in="SourceGraphic" mode="soft-light"/></filter></defs>
 <path d="M344 92V315M376 92V315" stroke="url(#bronch)" strokeWidth="31" strokeLinecap="round"/>
 <path d="M360 282L250 385L180 500M360 282L470 385L540 500" fill="none" stroke="url(#bronch)" strokeWidth="22" strokeLinecap="round" strokeLinejoin="round"/>
 <path d="M332 322C251 258 123 320 98 463C68 620 187 680 283 620C337 586 342 447 332 322Z" fill="url(#lungL)" stroke="#D9B96E" strokeWidth="4" filter="url(#lungTexture)"/>
 <path d="M388 322C469 258 597 320 622 463C652 620 533 680 437 620C383 586 378 447 388 322Z" fill="url(#lungL)" stroke="#D9B96E" strokeWidth="4" filter="url(#lungTexture)"/>
 <g fill="none" stroke="#EAF0DC" strokeWidth="9" strokeLinecap="round" opacity=".78"><path d="M360 290L275 430L205 535L157 606M360 290L445 430L515 535L563 606"/><path d="M275 430L175 455M275 430L300 548M445 430L545 455M445 430L420 548"/><path d="M205 535L118 548M205 535L230 635M515 535L602 548M515 535L490 635" strokeWidth="5" opacity=".7"/></g><g fill="none" stroke="#FFF8E8" strokeWidth="3" opacity=".26"><path d="M145 380C185 300 260 290 310 340M430 340C490 285 570 310 600 390"/></g>
 {Array.from({length:12},(_,i)=>{const a=i*Math.PI/6+f/55;return <circle key={i} cx={360+Math.cos(a)*290} cy={360+Math.sin(a)*290} r="5" fill={C.gold} opacity=".9"/>})}
 </svg>
 <div style={{position:"absolute",top:85,left:"50%",transform:"translateX(-50%)",fontSize:17,color:C.gold,letterSpacing:5}}>THE SCIENCE OF BREATH</div>
 </div>
};
const AirwayDetail:React.FC<{f:number}> = ({f})=><div style={{position:"absolute",inset:0,display:"flex",alignItems:"center",justifyContent:"center"}}>
 <svg viewBox="0 0 900 850" width="100%" height="100%">
 <defs>
  <linearGradient id="tube" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#F9E8C8"/><stop offset=".35" stopColor="#B8CDAA"/><stop offset=".72" stopColor="#527D5B"/><stop offset="1" stopColor="#1A3B29"/></linearGradient>
  <filter id="tubeGlow"><feGaussianBlur stdDeviation="24"/></filter>
  <radialGradient id="node"><stop stopColor="#F8F0D9"/><stop offset=".55" stopColor="#A9C69C"/><stop offset="1" stopColor="#426D4C"/></radialGradient>
 </defs>
 <ellipse cx="450" cy="420" rx="330" ry="300" fill="#9FC59B" opacity=".07" filter="url(#tubeGlow)"/>
 <g fill="none" stroke="#D9B96E" strokeWidth="38" opacity=".12" strokeLinecap="round"><path d="M450 70V340L300 490L205 690M450 340L600 490L695 690"/></g>
 <g fill="none" stroke="url(#tube)" strokeLinecap="round" strokeLinejoin="round">
  <path d="M450 75V350" strokeWidth="68"/><path d="M450 335L300 485L205 690M450 335L600 485L695 690" strokeWidth="48"/>
  <path d="M300 485L145 500L95 620M300 485L330 640L290 760M600 485L755 500L805 620M600 485L570 640L610 760" strokeWidth="27"/><path d="M145 500L125 420M145 500L70 535M330 640L390 720M755 500L775 420M755 500L830 535M570 640L510 720" strokeWidth="15" opacity=".9"/>
  <path d="M205 690L125 755M695 690L775 755" strokeWidth="18"/>
 </g>
 <g fill="none" stroke="#FFF5DC" strokeWidth="5" opacity=".55" strokeLinecap="round"><path d="M430 100V325M430 355L292 485L200 670M470 355L608 485L700 670"/><path d="M292 485L150 500L105 610M608 485L750 500L795 610" strokeWidth="3" opacity=".65"/></g>
 {Array.from({length:42},(_,i)=>{const x=115+(i*137)%670,y=130+(i*191)%610,r=3+(i%4);return <circle key={i} cx={x+Math.sin(f/18+i)*8} cy={y} r={r} fill={i%3?C.cream:C.gold} opacity={.25+.45*Math.abs(Math.sin(f/20+i))}/>})}
 {[[450,350],[300,485],[600,485],[205,690],[695,690],[145,500],[755,500]].map(([x,y],i)=><g key={i}><circle cx={x} cy={y} r="45" fill="url(#node)" opacity=".25"/><circle cx={x} cy={y} r="12" fill="#F5E8C8"/></g>)}
 </svg>
 <div style={{position:"absolute",top:90,left:95,fontSize:16,color:C.gold,letterSpacing:3}}>AIRWAY / BRONCHIAL TREE</div>
 </div>;
const Alveoli:React.FC<{f:number}> = ({f})=><svg viewBox="0 0 900 850" width="100%" height="100%">
 <defs><radialGradient id="alveolus" cx=".3" cy=".24" r=".82"><stop stopColor="#FFF0D8"/><stop offset=".2" stopColor="#F0C7A7"/><stop offset=".55" stopColor="#C98269"/><stop offset=".84" stopColor="#8A5148"/><stop offset="1" stopColor="#4C3030"/></radialGradient><filter id="aGlow"><feGaussianBlur stdDeviation="18"/></filter><filter id="cellTexture"><feTurbulence type="fractalNoise" baseFrequency=".055" numOctaves="2" seed="4"/><feColorMatrix values="1 0 0 0 .2 0 1 0 0 .12 0 0 1 0 .08 0 0 0 .12 0"/><feBlend in="SourceGraphic" mode="soft-light"/></filter></defs>
 <path d="M450 35V250M450 245L260 360M450 245L640 360" stroke="#E9E1C9" strokeWidth="23" fill="none" strokeLinecap="round"/>
 {Array.from({length:26},(_,i)=>{const col=i%6,row=Math.floor(i/6),x=150+col*120+(row%2)*25,y=370+row*116,r=43+(i%3)*7;const pulse=1+Math.sin(f/13+i*.7)*.045;return <g key={i} transform={`translate(${x} ${y}) scale(${pulse})`}><circle r={r+18} fill="#D9B96E" opacity=".12" filter="url(#aGlow)"/><circle r={r} fill="url(#alveolus)" stroke="#F0D4B6" strokeWidth="3" filter="url(#cellTexture)"/><ellipse cx={-r*.22} cy={-r*.35} rx={r*.3} ry={r*.14} fill="#FFF4E2" opacity=".62"/><ellipse cx={r*.2} cy={r*.35} rx={r*.42} ry={r*.12} fill="#512F32" opacity=".12"/></g>})}
 <g fill="none" stroke="#B95654" strokeLinecap="round" opacity=".76"><path d="M80 555C230 430 360 690 500 560S760 450 840 600" strokeWidth="15"/><path d="M150 660C270 560 350 750 470 650S700 540 800 690" strokeWidth="8"/><path d="M180 460C300 370 390 500 520 445S710 390 790 470" strokeWidth="7"/></g>
 {Array.from({length:18},(_,i)=>{const t=(f*2.8+i*53)%720;return <circle key={i} cx={120+t%700} cy={270+(i*83)%450+Math.sin(f/17+i)*10} r="5" fill={i%2?C.gold:"#EAF4DF"} opacity=".9"/>})}
 </svg>;
const Vessel:React.FC<{f:number}> = ({f})=><svg viewBox="0 0 900 760" width="100%" height="100%">
 <defs><linearGradient id="blood"><stop stopColor="#6D2E35"/><stop offset=".5" stopColor="#C96F64"/><stop offset="1" stopColor="#682A32"/></linearGradient><filter id="vGlow"><feGaussianBlur stdDeviation="18"/></filter></defs>
 <path d="M65 380C220 205 660 570 835 355" fill="none" stroke="#E5B5A4" strokeWidth="118" opacity=".12" filter="url(#vGlow)"/>
 <path d="M65 380C220 205 660 570 835 355" fill="none" stroke="url(#blood)" strokeWidth="92" strokeLinecap="round"/>
 <path d="M65 380C220 205 660 570 835 355" fill="none" stroke="#F0B8A6" strokeWidth="3" opacity=".65"/><path d="M75 354C245 190 645 545 825 332" fill="none" stroke="#FFE2CF" strokeWidth="9" opacity=".16" strokeLinecap="round"/>
 {Array.from({length:19},(_,i)=>{const x=(f*5+i*61)%800+50,y=380+Math.sin((x-65)/770*Math.PI*2)*105;return <g key={i} transform={`translate(${x} ${y}) rotate(${Math.sin(f/22+i)*18})`}><ellipse rx="19" ry="11" fill="#F6C5B2" opacity=".92"/><ellipse rx="9" ry="5" fill="#9E4A4D" opacity=".55"/><ellipse rx="35" ry="22" fill="#F2B6A5" opacity=".11" filter="url(#vGlow)"/></g>})}
 {Array.from({length:8},(_,i)=>{const x=190+i*74,y=175+Math.sin(i*1.8)*38;return <g key={i}><path d={`M${x} ${y+65}L${x+Math.sin(f/22+i)*13} ${y+155}`} stroke={C.gold} strokeWidth="3" strokeDasharray="7 10"/><circle cx={x+Math.sin(f/22+i)*13} cy={y+155} r="7" fill="#DDF4D5"/></g>})}
 </svg>;

const Copy:React.FC<{f:number}> = ({f})=>{
 const data=[
  {a:0,b:60,tag:"دانش سلامت · به زبان ساده",title:"هر نفس، یک شاهکار",sub:"درون دستگاه تنفس چه می‌گذرد؟"},
  {a:60,b:170,tag:"۱ · مسیر هوا",title:"از نای تا شاخه‌های ظریف ریه",sub:"هوا در مسیرهای پی‌درپی به بخش‌های عمیق ریه می‌رسد."},
  {a:170,b:290,tag:"۲ · آلوئول‌ها",title:"جایی برای تبادل گازها",sub:"کیسه‌های هوایی، سطح گسترده‌ای برای تبادل اکسیژن و دی‌اکسیدکربن فراهم می‌کنند."},
  {a:290,b:390,tag:"۳ · همراهی خون",title:"اکسیژن وارد جریان خون می‌شود",sub:"این تبادل در کنار مویرگ‌های ظریف اطراف آلوئول‌ها انجام می‌شود."},
  {a:390,b:450,tag:"عطاری بهشت",title:"شناخت بدن؛ آغاز مراقبت",sub:"با مراجعه به عطاری بهشت، شروع سبک زندگی سالم"}
 ];
 const s=data.find(x=>f>=x.a&&f<x.b)!;const op=fade(f,s.a,s.b);
 return <div style={{position:"absolute",left:78,right:78,bottom:220,textAlign:"center",direction:"rtl",opacity:op,transform:`translateY(${(1-op)*22}px)`,fontFamily:font}}>
 <div style={{fontSize:24,color:C.gold,fontWeight:800,letterSpacing:1}}>{s.tag}</div>
 <div style={{fontSize:48,fontWeight:900,lineHeight:1.55,color:C.cream,textShadow:"0 5px 25px rgba(0,0,0,.55)",marginTop:9}}>{s.title}</div>
 <div style={{fontSize:27,lineHeight:1.85,color:"#E5EBDD",margin:"12px auto 0",maxWidth:900}}>{s.sub}</div>
 </div>
};
export const AttariMotionDemo:React.FC=()=>{
 const f=useCurrentFrame();
 const op=[fade(f,0,60),fade(f,60,170),fade(f,170,290),fade(f,290,450)];
 return <AbsoluteFill style={{background:"radial-gradient(ellipse at 50% 40%,#31583D 0%,#173322 45%,#06120B 100%)",color:C.cream,fontFamily:font,overflow:"hidden"}}>
 <div style={{position:"absolute",inset:0,background:"radial-gradient(ellipse at 50% 28%,rgba(213,231,194,.16),transparent 38%),radial-gradient(ellipse at 12% 78%,rgba(217,185,110,.11),transparent 32%),linear-gradient(145deg,rgba(255,255,255,.055),transparent 35%,rgba(0,0,0,.42))"}}/><div style={{position:"absolute",inset:-100,background:`radial-gradient(ellipse at ${50+Math.sin(f/90)*7}% ${42+Math.cos(f/75)*6}%,rgba(220,235,205,.08),transparent 34%)`,transform:`scale(${1+Math.sin(f/65)*.035})`}}/>\n <div style={{position:"absolute",inset:0,background:"repeating-linear-gradient(118deg,transparent 0px,transparent 86px,rgba(255,255,255,.012) 87px,transparent 89px)",opacity:.7}}/>
 <Particles f={f}/>
 <div style={{position:"absolute",top:68,left:72,right:72,display:"flex",justifyContent:"space-between",alignItems:"center",fontSize:19,color:C.gold,letterSpacing:2}}><span>ATTARI BEHESHT</span><span style={{direction:"rtl",letterSpacing:0}}>روایت تصویری دانش سلامت</span></div>
 <div style={{position:"absolute",top:185,left:20,right:20,height:930}}>
 <div style={{position:"absolute",inset:0,opacity:op[0],transform:`translate(${Math.sin(f/37)*18}px,${Math.cos(f/43)*12}px) scale(${1.02+op[0]*.13+Math.sin(f/27)*.012})` ,filter:`saturate(${1.08+Math.sin(f/32)*.05})`}}><Hero f={f}/></div>
 <div style={{position:"absolute",inset:0,opacity:op[1],transform:`translate(${interpolate(f,[60,170],[-38,32],clamp)}px,${Math.sin(f/29)*15}px) scale(${1.12+Math.sin(f/34)*.025}) rotate(${Math.sin(f/48)*1.8}deg)`,filter:"contrast(1.08) saturate(1.12)"}}><AirwayDetail f={f}/></div>
 <div style={{position:"absolute",inset:0,opacity:op[2],transform:`translate(${Math.sin(f/24)*22}px,${Math.cos(f/33)*14}px) scale(${1.08+Math.sin(f/19)*.035}) rotate(${Math.sin(f/60)*1.3}deg)`,filter:"contrast(1.12) saturate(1.08)"}}><Alveoli f={f}/></div>
 <div style={{position:"absolute",inset:0,opacity:op[3],transform:`translate(${interpolate(f,[290,450],[30,-34],clamp)+Math.sin(f/22)*12}px,${Math.cos(f/31)*12}px) scale(${1.1+Math.sin(f/26)*.028})`,filter:"contrast(1.1) saturate(1.14)"}}><Vessel f={f}/></div>
 </div>
 <Copy f={f}/>
 <div style={{position:"absolute",left:90,right:90,bottom:155,height:1,background:"linear-gradient(90deg,transparent,rgba(217,185,110,.7),transparent)"}}/>
 <div style={{position:"absolute",bottom:78,left:75,right:75,display:"flex",justifyContent:"space-between",alignItems:"center",fontSize:17,color:"#D8E1D2"}}><span style={{direction:"ltr"}}>@attaribehesht.ir</span><span style={{direction:"rtl"}}>پیشگیری، آگاهی و انتخاب آگاهانه</span></div>
 <div style={{position:"absolute",inset:38,border:"1px solid rgba(217,185,110,.24)",borderRadius:30,pointerEvents:"none"}}/><div style={{position:"absolute",inset:0,pointerEvents:"none",background:"radial-gradient(ellipse at center,transparent 48%,rgba(0,0,0,.24) 100%)"}}/>
 </AbsoluteFill>
};