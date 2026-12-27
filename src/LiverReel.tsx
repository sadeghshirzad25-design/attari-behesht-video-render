import React from "react";
import {AbsoluteFill,Audio,Img,Sequence,staticFile,interpolate,spring,useCurrentFrame,useVideoConfig} from "remotion";
import {LIVER_DURATIONS} from "./liver-timing";

const C={gold:"#D8B66A",gold2:"#F2D69A",ivory:"#F7F2E8",sage:"#B9D2B5",mint:"#6FA88D",deep:"#07130F",deep2:"#10251C",red:"#A85B4A",blue:"#79AFC0"};
const scenes=[
 {voice:"liver-voice-01.mp3",tag:"پالایشگاه زندهٔ بدن",title:"اگر کبد نبود…؟",sub:"اندامی که شبانه‌روز، چندین کار حیاتی را هم‌زمان انجام می‌دهد.",kind:0},
 {voice:"liver-voice-02.mp3",tag:"فراتر از یک فیلتر",title:"پردازش و ذخیرهٔ مواد غذایی",sub:"کبد در تنظیم قند و چربی خون هم نقش مهمی دارد.",kind:1},
 {voice:"liver-voice-03.mp3",tag:"یک تبدیل حیاتی",title:"آمونیاک به اوره تبدیل می‌شود",sub:"کبد آمونیاک را به اوره تبدیل می‌کند؛ کلیه‌ها آن را دفع می‌کنند.",kind:2},
 {voice:"liver-voice-04.mp3",tag:"مسیر طلایی صفرا",title:"صفرا به هضم چربی کمک می‌کند",sub:"صفرا از کبد و مجاری صفراوی به رودهٔ باریک می‌رسد.",kind:3},
 {voice:"liver-voice-05.mp3",tag:"دانش گیاهان دارویی",title:"انتخاب آگاهانه، نه وعدهٔ سریع",sub:"اثر هر گیاه به ترکیب، مقدار مصرف و شرایط فرد بستگی دارد.",kind:4},
 {voice:"liver-voice-06.mp3",tag:"مراقبت روزانه",title:"تعادل در تغذیه",sub:"تنوع غذایی و انتخاب‌های متعادل، بخشی از مراقبت روزمره‌اند.",kind:5},
 {voice:"liver-voice-07.mp3",tag:"تحرک و آگاهی",title:"عادت‌های کوچک، اثرهای ماندگار",sub:"تحرک منظم و پرهیز از مصرف خودسرانهٔ دارو و مکمل.",kind:6}
] as const;

const Orb:React.FC<{x:number;y:number;r?:number;color?:string;frame:number;delay?:number}>=({x,y,r=7,color=C.gold,frame,delay=0})=>{
 const pulse=.68+.32*Math.sin((frame+delay)/11);
 return <circle cx={x} cy={y} r={r*pulse} fill={color} opacity={.55+.4*pulse}/>;
};


const LiverAnatomy:React.FC<{kind:number;frame:number}>=({kind,frame})=>{
 const t=frame/30;
 const outline="M122 395 C140 310 235 220 355 202 C475 177 581 201 672 232 C765 262 850 279 900 322 C930 347 910 384 870 404 C798 443 720 463 652 488 C594 510 563 552 525 590 C478 641 412 669 330 664 C247 661 177 627 143 565 C113 511 105 455 122 395Z";
 const vessels=["M485 565 C488 500 482 421 462 340 C450 292 421 260 388 230","M477 450 C420 420 366 391 304 360 C256 338 210 335 175 345","M474 409 C525 365 578 330 638 303 C690 280 752 290 810 315","M465 360 C418 338 379 305 349 271","M480 492 C548 464 602 426 650 382 C680 355 710 341 747 331","M382 399 C345 424 303 456 264 488","M561 354 C566 309 554 264 532 230"];
 return <svg viewBox="0 0 1000 1120" style={{position:"absolute",width:"100%",height:"100%",inset:0}} preserveAspectRatio="xMidYMid meet">
 <defs>
 <radialGradient id="liverBody" cx="32%" cy="20%" r="85%"><stop stopColor="#F3A080"/><stop offset=".23" stopColor="#C46A50"/><stop offset=".55" stopColor="#914236"/><stop offset=".82" stopColor="#622C29"/><stop offset="1" stopColor="#351C22"/></radialGradient>
 <linearGradient id="liverShine" x1="0" y1="0" x2=".8" y2="1"><stop stopColor="#FFD5B0" stopOpacity=".6"/><stop offset=".55" stopColor="#F3A080" stopOpacity=".08"/><stop offset="1" stopColor="#F3A080" stopOpacity="0"/></linearGradient>
 <radialGradient id="liverAura"><stop stopColor="#DA8C62" stopOpacity=".26"/><stop offset="1" stopColor="#DA8C62" stopOpacity="0"/></radialGradient>
 <clipPath id="liverClip"><path d={outline}/></clipPath>
 </defs>
 <ellipse cx="500" cy="440" rx="480" ry="380" fill="url(#liverAura)"/>
 <g transform={`translate(0 ${Math.sin(t*1.1)*7})`}>
 <path d={outline} fill="url(#liverBody)" stroke="#B36D58" strokeWidth="3"/>
 <g clipPath="url(#liverClip)">
 {Array.from({length:110},(_,i)=><ellipse key={i} cx={115+(i*137)%800} cy={195+(i*83)%490} rx={2+i%6} ry={1+i%3} fill={i%2?"#F4A486":"#4A2425"} opacity=".12"/>)}
 <path d="M140 387 C240 233 393 215 525 234 C400 238 257 288 168 421Z" fill="url(#liverShine)"/>
 <path d="M530 220 C515 315 508 398 526 479 C536 520 520 556 498 596" stroke="#552725" strokeWidth="12" opacity=".55" fill="none"/>
 <path d="M534 222 C522 315 516 398 534 479" stroke="#F0A184" strokeWidth="3" opacity=".45" fill="none"/>
 {vessels.map((d,i)=><g key={i}><path d={d} fill="none" stroke="#512E36" strokeWidth={i===0?13:7} opacity=".7" strokeLinecap="round"/><path d={d} fill="none" stroke={kind===3?"#E8C06E":"#E9A68A"} strokeWidth={i===0?4:2.5} opacity=".6" strokeLinecap="round" strokeDasharray={kind===0?"none":"8 12"} strokeDashoffset={-frame*1.8}/></g>)}
 </g>
 </g>
 {kind===0&&<g fill="none" stroke="#D8B66A" opacity=".38"><path d="M160 735 Q500 800 840 735" strokeWidth="2"/><circle cx="500" cy="450" r={390+Math.sin(t)*8} strokeDasharray="3 20"/></g>}
 {kind===1&&<g>{Array.from({length:14},(_,i)=>{const p=(t*.22+i/14)%1;return <circle key={i} cx={130+p*740} cy={710+Math.sin(p*6.28)*30} r={5+i%3} fill="#F2D69A" opacity={Math.sin(p*Math.PI)}/>})}<path d="M130 710 Q500 770 870 710" fill="none" stroke="#D8B66A" opacity=".35" strokeWidth="3"/></g>}
 {kind===2&&<g><path d="M260 690 Q500 750 740 690" fill="none" stroke="#79AFC0" strokeWidth="7" strokeDasharray="12 12" strokeDashoffset={-frame*2}/><path d="M720 675 L745 690 L722 707" fill="none" stroke="#79AFC0" strokeWidth="6"/></g>}
 {kind===3&&<g><path d="M495 550 C490 625 530 680 570 730" stroke="#D8B66A" strokeWidth="10" fill="none" strokeDasharray="12 10" strokeDashoffset={-frame*2}/><ellipse cx="580" cy="750" rx="32" ry="45" fill="#728E55" stroke="#C9D797" strokeWidth="3"/></g>}
 </svg>;
};

const ScientificArt:React.FC<{kind:number;frame:number}>=({kind,frame})=>{
 // Route all seven scenes through their dedicated scientific compositions; the former early return
 // accidentally bypassed the detailed diagrams for scenes 1–4 and repeated the same liver artwork.

 const dash=-frame*1.6, pulse=.5+.5*Math.sin(frame/12);
 const common={position:"absolute" as const,width:"100%",height:"100%",inset:0};
 return <svg viewBox="0 0 1000 1120" style={common} preserveAspectRatio="xMidYMid meet">
  <defs>
   <radialGradient id="halo"><stop offset="0%" stopColor={C.gold} stopOpacity=".23"/><stop offset="100%" stopColor={C.gold} stopOpacity="0"/></radialGradient>
   <linearGradient id="organ" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#C77B59"/><stop offset=".52" stopColor="#8C493A"/><stop offset="1" stopColor="#512E2A"/></linearGradient>
   <linearGradient id="vessel" x1="0" y1="0" x2="1" y2="0"><stop stopColor={C.red}/><stop offset=".5" stopColor={C.gold}/><stop offset="1" stopColor={C.sage}/></linearGradient>
   <filter id="glow"><feGaussianBlur stdDeviation="13" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
   <pattern id="grid" width="48" height="48" patternUnits="userSpaceOnUse"><path d="M48 0H0V48" fill="none" stroke={C.sage} strokeOpacity=".10" strokeWidth="1"/></pattern>
  </defs>
  <ellipse cx="500" cy="500" rx="430" ry="420" fill="url(#halo)"/>
  <circle cx="500" cy="500" r="385" fill="none" stroke={C.sage} strokeOpacity=".16" strokeDasharray="2 16"/>
  <circle cx="500" cy="500" r="330" fill="none" stroke={C.gold} strokeOpacity=".22" strokeDasharray="90 18 4 18" strokeDashoffset={dash}/>
  {kind===0&&<g>
   <path d="M500 145 C390 145 315 215 305 310 L270 470 Q250 555 325 610 L375 660 L375 920 M625 660 L675 610 Q750 555 730 470 L695 310 C685 215 610 145 500 145Z" fill="rgba(185,210,181,.055)" stroke={C.sage} strokeOpacity=".7" strokeWidth="5"/>
   <path d="M370 260 Q500 205 630 260 L660 470 Q500 535 340 470Z" fill="rgba(121,175,192,.07)" stroke={C.blue} strokeOpacity=".35" strokeWidth="3"/>
   <path d="M340 420 C365 330 485 305 600 340 C685 365 710 445 650 500 C600 548 520 520 475 545 C400 580 300 520 340 420Z" fill="url(#organ)" stroke={C.gold2} strokeWidth="7" filter="url(#glow)"/>
   <path d="M500 355 C520 405 520 465 500 535 M500 420 C445 405 405 380 375 350 M510 430 C560 395 610 385 650 370 M500 465 C445 490 410 515 390 540" fill="none" stroke="#E8C78A" strokeWidth="7" strokeLinecap="round"/>
   <path d="M490 350 C465 300 430 280 390 260 M510 350 C535 300 575 280 615 260" fill="none" stroke={C.blue} strokeWidth="8" strokeLinecap="round"/>
   <path d="M500 530 L500 620" stroke={C.gold} strokeWidth="6" strokeDasharray="9 12" strokeDashoffset={dash}/>
   {[0,1,2,3,4,5,6,7].map(i=><Orb key={i} x={190+(i*97)%620+Math.sin(frame/18+i)*18} y={230+(i*131)%600+Math.cos(frame/20+i)*14} r={5+(i%3)*2} frame={frame} delay={i*4} color={i%2?C.sage:C.gold}/>)}
   <g fill="none" stroke={C.gold} strokeOpacity=".55"><path d="M290 420H170V360"/><path d="M680 420H820V350"/><path d="M500 620V735"/></g>
   <g fill={C.ivory} fontSize="23" fontFamily="sans-serif"><text x="145" y="345">خون ورودی</text><text x="830" y="335" textAnchor="end">پردازش</text><text x="500" y="775" textAnchor="middle">کبد</text></g>
  </g>}
  {kind===1&&<g>
   <rect x="140" y="170" width="720" height="650" rx="42" fill="url(#grid)" stroke={C.sage} strokeOpacity=".3"/>
   <path d="M245 470 C270 300 440 250 590 300 C760 355 770 535 630 625 C510 700 310 625 260 535Z" fill="url(#organ)" stroke={C.gold2} strokeWidth="6"/>
   {Array.from({length:34},(_,i)=>{const a=i*2.399,r=95+(i%6)*28,x=500+Math.cos(a)*r,y=470+Math.sin(a)*r;return <g key={i}><path d={`M500 470 Q${(x+500)/2+18} ${(y+470)/2-12} ${x} ${y}`} fill="none" stroke={i%3?C.gold:C.sage} strokeOpacity=".38" strokeWidth="3"/><Orb x={x+Math.sin(frame/13+i*1.7)*24} y={y+Math.cos(frame/16+i*1.3)*18} r={5+(i%3)} frame={frame} delay={i*2} color={i%3?C.gold:C.sage}/></g>})}
   <path d="M145 330 C210 330 235 380 290 400 M145 590 C215 590 245 550 300 535 M700 340 C770 310 790 280 850 280 M690 610 C760 650 800 665 850 665" fill="none" stroke={C.blue} strokeWidth="8" strokeLinecap="round" strokeDasharray="14 14" strokeDashoffset={dash}/>
   <g fill={C.ivory} fontSize="25"><text x="145" y="295">مواد مغذی</text><text x="855" y="245" textAnchor="end">ذخیره</text><text x="855" y="710" textAnchor="end">تنظیم سوخت‌وساز</text></g>
   <circle cx="500" cy="470" r="245" fill="none" stroke={C.gold} strokeOpacity=".2" strokeDasharray="5 13" strokeDashoffset={dash}/>
  </g>}
  {kind===2&&<g>
   <path d="M165 440 C190 340 330 315 420 385 C465 420 465 510 405 555 C310 625 160 555 165 440Z" fill="url(#organ)" stroke={C.gold2} strokeWidth="6"/>
   <path d="M620 365 C560 390 565 520 620 560 C665 595 720 565 735 530 C805 545 850 480 820 420 C795 355 700 330 660 365 C645 350 630 355 620 365Z" fill="rgba(185,210,181,.12)" stroke={C.sage} strokeWidth="6"/>
   <path d="M660 405 Q700 440 745 405 M650 480 Q700 515 760 480" fill="none" stroke={C.gold} strokeWidth="5"/>
   <path d="M445 465H565 M535 430L570 465L535 500" fill="none" stroke="url(#vessel)" strokeWidth="12" strokeLinecap="round" strokeLinejoin="round" strokeDasharray="15 11" strokeDashoffset={dash}/>
   <g fill={C.ivory} fontSize="28" textAnchor="middle"><text x="300" y="675">کبد</text><text x="700" y="675">کلیه‌ها</text></g>
   <g fill={C.gold2} fontSize="27" textAnchor="middle"><text x="500" y="390">آمونیاک</text><text x="500" y="555">اوره</text></g>
   {[0,1,2,3,4,5].map(i=><Orb key={i} x={445+((frame*2.2+i*21)%120)} y={465+Math.sin(frame/8+i)*8} r={7} frame={frame} delay={i*5}/>)}
   <path d="M300 730H700" stroke={C.sage} strokeOpacity=".4" strokeWidth="2"/>
   <text x="500" y="790" fill={C.sage} fontSize="24" textAnchor="middle">تبدیل در کبد  ←  دفع از راه کلیه‌ها</text>
  </g>}
  {kind===3&&<g>
   <path d="M270 310 C285 190 430 150 570 205 C690 250 720 395 635 480 C550 565 360 525 290 440 C260 405 255 355 270 310Z" fill="url(#organ)" stroke={C.gold2} strokeWidth="6"/>
   <path d="M500 440 C500 525 510 555 550 600 C570 625 590 620 605 590" fill="none" stroke={C.gold} strokeWidth="12" strokeLinecap="round"/>
   <path d="M550 600 C510 655 485 690 485 735" fill="none" stroke={C.sage} strokeWidth="9" strokeDasharray="12 12" strokeDashoffset={dash}/>
   <path d="M485 735 C410 720 365 770 390 825 C420 885 545 885 575 825 C605 770 555 720 485 735Z" fill="rgba(121,175,192,.10)" stroke={C.blue} strokeWidth="6"/>
   <path d="M465 760 Q485 790 505 760 M440 800 Q485 830 530 800" fill="none" stroke={C.blue} strokeWidth="4"/>
   {[0,1,2,3,4,5,6].map(i=><Orb key={i} x={535+Math.sin((frame+i*8)/15)*9} y={600+((frame*2.1+i*25)%145)} r={6} frame={frame} delay={i*3} color={C.gold2}/>)}
   <g fill={C.ivory} fontSize="25"><text x="500" y="150" textAnchor="middle">کبد</text><text x="735" y="620">مجاری صفراوی</text><text x="500" y="930" textAnchor="middle">رودهٔ باریک</text></g>
  </g>}
  {kind===4&&<g>
   <rect x="140" y="170" width="720" height="650" rx="36" fill="url(#grid)" stroke={C.sage} strokeOpacity=".25"/>
   {[0,1,2,3].map(i=><g key={i} transform={`translate(${270+i*150} 520) rotate(${(i-1.5)*7+Math.sin(frame/19+i)*2.8})`}>
    <path d="M0 180 C-25 80 -20 -10 0 -160" fill="none" stroke={C.sage} strokeWidth="5"/>
    {Array.from({length:7},(_,j)=><path key={j} d={`M0 ${100-j*36} Q${-55-(j%2)*18} ${65-j*36} ${-45-(j%2)*20} ${35-j*36} Q${-5} ${25-j*36} 0 ${100-j*36}Z`} fill={j%2?"#426D50":"#6F9160"} stroke={C.sage} strokeWidth="2"/>)}
    {Array.from({length:7},(_,j)=><path key={j} d={`M0 ${100-j*36} Q${55+(j%2)*18} ${65-j*36} ${45+(j%2)*20} ${35-j*36} Q5 ${25-j*36} 0 ${100-j*36}Z`} fill={j%2?"#426D50":"#6F9160"} stroke={C.sage} strokeWidth="2"/>)}
   </g>)}
   <circle cx="500" cy="490" r="280" fill="none" stroke={C.gold} strokeOpacity=".3" strokeDasharray="5 15" strokeDashoffset={dash}/>
   <g fill={C.ivory} fontSize="25" textAnchor="middle"><text x="500" y="795">ترکیب • مقدار مصرف • شرایط فرد</text></g>
   <path d="M240 240L760 740 M760 240L240 740" stroke={C.gold} strokeOpacity=".12" strokeWidth="2"/>
  </g>}
  {kind===5&&<g>
   <circle cx="500" cy="490" r="300" fill="rgba(185,210,181,.045)" stroke={C.sage} strokeWidth="5"/>
   <circle cx="500" cy="490" r="270" fill="none" stroke={C.gold} strokeWidth="5" strokeDasharray="5 13" strokeDashoffset={dash}/><circle cx="500" cy="490" r={286+Math.sin(frame/14)*9} fill="none" stroke={C.sage} strokeOpacity=".24" strokeWidth="3" strokeDasharray="3 22" strokeDashoffset={-dash*.7}/>
   <path d="M500 220 A270 270 0 0 1 770 490 L500 490Z" fill="rgba(216,182,106,.23)" stroke={C.gold} strokeWidth="3"/>
   <path d="M770 490 A270 270 0 0 1 500 760 L500 490Z" fill="rgba(121,175,192,.18)" stroke={C.blue} strokeWidth="3"/>
   <path d="M500 760 A270 270 0 0 1 230 490 L500 490Z" fill="rgba(111,168,141,.22)" stroke={C.mint} strokeWidth="3"/>
   <path d="M230 490 A270 270 0 0 1 500 220 L500 490Z" fill="rgba(196,125,89,.18)" stroke={C.red} strokeWidth="3"/>
   <circle cx="500" cy="490" r="108" fill={C.deep2} stroke={C.gold2} strokeWidth="5"/>
   <g fill={C.ivory} fontSize="26" textAnchor="middle"><text x="500" y="480">تعادل</text><text x="500" y="520">و تنوع</text></g>
   {[0,1,2,3].map(i=><g key={i} transform={`translate(${500+Math.cos(i*Math.PI/2)*190} ${490+Math.sin(i*Math.PI/2)*190})`}><circle r="38" fill={i%2?C.sage:C.gold} opacity=".22" stroke={i%2?C.sage:C.gold} strokeWidth="3"/><circle cx="-10" cy="-6" r="8" fill={C.ivory} opacity=".8"/><circle cx="12" cy="10" r="10" fill={C.ivory} opacity=".6"/></g>)}
  </g>}
  {kind===6&&<g>
   <circle cx="500" cy="470" r="300" fill="none" stroke={C.sage} strokeOpacity=".24" strokeDasharray="7 15" strokeDashoffset={dash}/>
   <path d={`M500 260 Q${500+Math.sin(frame/8)*22} 365 500 470 L${450+Math.sin(frame/8)*35} 620 L${385-Math.sin(frame/8)*25} 760 M500 470 L${585-Math.sin(frame/8)*35} 620 L${650+Math.sin(frame/8)*25} 760`} fill="none" stroke={C.sage} strokeWidth="23" strokeLinecap="round" strokeLinejoin="round"/>
   <circle cx="500" cy="190" r="57" fill={C.gold} filter="url(#glow)"/>
   <path d={`M500 330 L${415+Math.sin(frame/8)*24} 410 M500 330 L${590-Math.sin(frame/8)*24} 410`} fill="none" stroke={C.gold} strokeWidth="18" strokeLinecap="round"/>
   <path d="M220 810 Q500 875 780 810" fill="none" stroke={C.gold} strokeOpacity=".45" strokeWidth="4"/>
   {[0,1,2,3,4,5].map(i=><circle key={i} cx={280+i*88} cy={830+Math.sin(frame/10+i)*7} r="5" fill={C.gold}/>)}
   <g fill={C.ivory} fontSize="25" textAnchor="middle"><text x="500" y="930">حرکت روزانه؛ پیوسته و متعادل</text></g>
  </g>}
 </svg>;
};


const BeatOverlay:React.FC<{kind:number;frame:number}>=({kind,frame})=>{
 const phase=Math.floor(frame/105)%3, p=(frame%105)/105, x=210+p*580;
 const labels=[
  ["ورود خون","پردازش","خروج مواد"],
  ["مواد غذایی","ذخیره انرژی","تنظیم خون"],
  ["آمونیاک","تبدیل در کبد","اوره"],
  ["ساخت صفرا","حرکت در مجرا","کمک به هضم"],
  ["شناخت ترکیب","بررسی مقدار","انتخاب آگاهانه"],
  ["تنوع","تعادل","پیوستگی"],
  ["شروع حرکت","تداوم","عادت روزانه"]
 ];
 return <svg viewBox="0 0 1000 1120" style={{position:"absolute",inset:0,width:"100%",height:"100%",overflow:"visible"}} preserveAspectRatio="xMidYMid meet">
  <g opacity={.92}>
   <rect x="190" y="900" width="620" height="112" rx="26" fill="#07130F" fillOpacity=".76" stroke="#D8B66A" strokeOpacity=".42" strokeWidth="2"/>
   <path d="M260 956H740" stroke="#B9D2B5" strokeOpacity=".35" strokeWidth="4" strokeLinecap="round"/>
   {[0,1,2].map(i=><g key={i}>
    <circle cx={260+i*240} cy="956" r={phase===i?18:10} fill={phase===i?"#F2D69A":"#6FA88D"} opacity={phase===i?1:.58}/>
    <circle cx={260+i*240} cy="956" r={phase===i?29:18} fill="none" stroke="#D8B66A" strokeOpacity={phase===i?.7:.18} strokeWidth="2"/>
    <text x={260+i*240} y="994" textAnchor="middle" fill={phase===i?"#F7F2E8":"#B9D2B5"} fontSize="22" fontWeight="600">{labels[kind][i]}</text>
   </g>)}
   <path d={`M${260+phase*240} 925 Q${380+phase*120} 870 ${500+phase*0} 925`} fill="none" stroke="#F2D69A" strokeWidth="3" strokeDasharray="5 9" opacity={.6}/>
   <circle cx={260+phase*240} cy="956" r="5" fill="#07130F"/>
  </g>
  {kind===2&&<g><circle cx={x} cy={835+Math.sin(frame/8)*10} r="11" fill="#79AFC0"/><circle cx={1000-x} cy={835+Math.cos(frame/9)*10} r="8" fill="#D8B66A"/></g>}
  {kind===3&&<g>{[0,1,2,3].map(i=><circle key={i} cx={430+i*48} cy={835+((frame*2+i*31)%75)} r={7-i*.7} fill="#F2D69A" opacity={.8-i*.12}/>)}</g>}
  {kind===6&&<g><path d={`M${x} 835l-22 25m22-25l22 25`} stroke="#B9D2B5" strokeWidth="7" strokeLinecap="round" opacity=".8"/></g>}
 </svg>;
};

const Scene:React.FC<{item:typeof scenes[number];index:number;duration:number}>=({item,index,duration})=>{
 const frame=useCurrentFrame(),{fps}=useVideoConfig(),end=duration-1;
 const enter=spring({frame,fps,config:{damping:22,stiffness:70,mass:.9}});
 const opacity=interpolate(frame,[0,16],[0,1],{extrapolateLeft:"clamp",extrapolateRight:"clamp"});
 const artY=interpolate(enter,[0,1],[90,0]);
 const progress=frame/Math.max(1,end);
 const zoom=1.02+progress*.25+Math.sin(frame/(index===2?8:11)+index*.7)*.045;
 const driftX=Math.sin(frame/(index===2?9:13)+index*1.1)*(index===2?78:62)+Math.sin(frame/29)*16;
 const driftY=Math.cos(frame/(index===3?10:15)+index*.9)*(index===3?48:38)+Math.sin(frame/25)*14;
 const titleLift=interpolate(enter,[0,1],[42,0]);
 return <AbsoluteFill style={{background:C.deep,overflow:"hidden"}}>
  <AbsoluteFill style={{background:"radial-gradient(ellipse at 50% 34%,#183328 0%,#0B1C15 42%,#07130F 78%)"}}/>
  <AbsoluteFill style={{backgroundImage:"linear-gradient(rgba(185,210,181,.025) 1px,transparent 1px),linear-gradient(90deg,rgba(185,210,181,.025) 1px,transparent 1px)",backgroundSize:"72px 72px",opacity:.5}}/>
  <AbsoluteFill style={{pointerEvents:"none",overflow:"hidden"}}>{Array.from({length:18},(_,i)=><div key={i} style={{position:"absolute",left:((i*137+31)%100)+"%",top:((i*83+17)%100)+"%",width:4+(i%3)*2,height:4+(i%3)*2,borderRadius:"50%",background:i%3===0?C.gold:C.sage,opacity:.16+.18*(.5+.5*Math.sin(frame/17+i*2)),boxShadow:"0 0 16px rgba(216,182,106,.35)",transform:`translate3d(${Math.sin(frame/21+i)*18}px,${Math.cos(frame/24+i*1.4)*24}px,0)`}}/>)}</AbsoluteFill>
  <div style={{position:"absolute",width:760,height:760,borderRadius:"50%",left:"50%",top:160,marginLeft:-380,background:"radial-gradient(circle,rgba(216,182,106,.13),rgba(111,168,141,.035) 48%,transparent 72%)",transform:`scale(${1+Math.sin(frame/23)*.09})`,filter:"blur(10px)"}}/>
  <div style={{position:"absolute",inset:"90px 20px 610px",opacity,transform:`translate3d(${driftX}px,${artY+driftY}px,0) scale(${zoom}) rotate(${Math.sin(frame/35+index)*.9}deg)`,transformOrigin:"50% 45%"}}>
   <ScientificArt kind={item.kind} frame={frame}/><BeatOverlay kind={item.kind} frame={frame}/>
  </div>
  <div style={{position:"absolute",top:160+((frame*5)%1120),left:0,right:0,height:3,opacity:.16,background:"linear-gradient(90deg,transparent,rgba(242,214,154,.9),transparent)",pointerEvents:"none"}}/>
  <div style={{position:"absolute",inset:"210px -160px 520px",border:"1px solid rgba(216,182,106,.13)",borderRadius:"50%",transform:`rotate(${frame*.42+index*17}deg) scale(${1+Math.sin(frame/12)*.06})`,pointerEvents:"none"}}/>
  <div style={{position:"absolute",inset:"250px -110px 560px",border:"1px dashed rgba(111,168,141,.18)",borderRadius:"50%",transform:`rotate(${-frame*.31+index*23}deg)`,pointerEvents:"none"}}/>
  <div style={{position:"absolute",top:54,left:64,right:64,display:"flex",alignItems:"center",justifyContent:"space-between",direction:"rtl"}}>
   <div style={{fontFamily:'"Noto Naskh Arabic","Noto Sans Arabic",sans-serif',fontSize:31,color:C.gold,fontWeight:900,letterSpacing:".2px"}}>دانش بدن · عطاری بهشت فسا</div>
   <Img src={staticFile("assets/logo.webp")} style={{width:154,height:154,objectFit:"contain",filter:"drop-shadow(0 6px 18px rgba(0,0,0,.4))"}}/>
  </div>
  <div style={{position:"absolute",left:76,right:76,bottom:370,direction:"rtl",textAlign:"right",opacity,transform:`translateY(${(1-enter)*24}px)`,fontFamily:'"Noto Naskh Arabic","Noto Sans Arabic",sans-serif'}}>
   <div style={{width:74,height:4,background:C.gold,marginBottom:22,borderRadius:8}}/>
   <div style={{fontSize:27,color:C.gold,fontWeight:900,marginBottom:14}}>{item.tag}</div>
   <div style={{fontSize:index===0?72:65,lineHeight:1.45,color:C.ivory,fontWeight:900,textShadow:"0 5px 25px rgba(0,0,0,.35)",transform:`translateY(${titleLift}px) scale(${.97+.03*enter})`,transformOrigin:"right center"}}>{item.title}</div>
   <div style={{fontSize:33,lineHeight:1.8,color:"#E3E9DF",fontWeight:600,marginTop:13}}>{item.sub}</div>
  </div>
  <div style={{position:"absolute",bottom:142,left:76,right:76,height:5,borderRadius:8,background:"rgba(185,210,181,.18)",overflow:"hidden"}}>
   <div style={{height:"100%",width:((index+interpolate(frame,[0,end],[0,1]))/7*100)+"%",background:C.gold,borderRadius:8}}/>
  </div>
  <div style={{position:"absolute",bottom:70,left:70,right:70,display:"flex",justifyContent:"space-between",alignItems:"center",color:C.ivory,fontSize:29,direction:"rtl",fontWeight:900,fontFamily:'"Noto Naskh Arabic","Noto Sans Arabic",sans-serif'}}>
   <span>عطاری بهشت فسا</span><span style={{direction:"ltr",fontFamily:"Arial",fontSize:25,fontWeight:600,color:C.sage}}>@attaribehesht.ir</span>
  </div>
  <Audio src={staticFile("assets/"+item.voice)} volume={1}/>
 </AbsoluteFill>;
};

export const LiverReel:React.FC=()=>{
 let offset=0;
 const parts=scenes.map((item,index)=>{const from=offset;const duration=LIVER_DURATIONS[index];offset+=duration;return <Sequence key={item.voice} from={from} durationInFrames={duration}><Scene item={item} index={index} duration={duration}/></Sequence>;});
 return <AbsoluteFill style={{background:C.deep}}>
  {parts}
  <Sequence from={offset} durationInFrames={60}>
   <AbsoluteFill style={{background:"radial-gradient(ellipse at 50% 42%,#19372A 0%,#07130F 68%)",justifyContent:"center",alignItems:"center"}}>
    <Img src={staticFile("assets/logo.webp")} style={{width:230,height:230,objectFit:"contain",marginBottom:30}}/>
    <div style={{fontFamily:'"Noto Naskh Arabic","Noto Sans Arabic",sans-serif',fontSize:72,fontWeight:900,color:C.gold,direction:"rtl"}}>عطاری بهشت فسا</div>
    <div style={{fontFamily:'"Noto Naskh Arabic","Noto Sans Arabic",sans-serif',fontSize:34,color:C.ivory,marginTop:24,direction:"rtl"}}>با مراجعه به عطاری بهشت، شروع سبک زندگی سالم</div>
    <div style={{fontFamily:"Arial",fontSize:25,color:C.sage,marginTop:26}}>@attaribehesht.ir</div>
   </AbsoluteFill>
  </Sequence>
 </AbsoluteFill>;
};
export const LIVER_TOTAL_FRAMES=()=>LIVER_DURATIONS.reduce((a,b)=>a+b,0)+60;
