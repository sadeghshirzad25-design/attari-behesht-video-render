import React from "react";
import {AbsoluteFill,Audio,Sequence,staticFile,interpolate,spring,useCurrentFrame,useVideoConfig} from "remotion";
import {GINGER_DURATIONS} from "./ginger-timing";

const C={gold:"#D8B66A",cream:"#F7F1E5",sage:"#AFC6A7",deep:"#07130F",deep2:"#13271E",ginger:"#C77A35",ginger2:"#F0B66A",rose:"#B96F62",blue:"#83B6C2"};
const scenes=[
 {tag:"یک ریشهٔ آشنا",title:"زنجبیل؛ واقعاً چه کمکی به معده می‌کند؟",sub:"از کاربرد سنتی تا شواهد پژوهش‌های امروز",kind:0,caption:"چرا زنجبیل قرن‌هاست در نسخه‌های گوارشی حضور دارد؟ آیا واقعاً می‌تواند به آرام‌شدن معده کمک کند؟",voice:"ginger-voice-01.mp3"},
 {tag:"از دل طبیعت",title:"ریشه‌ای با پیشینهٔ طولانی",sub:"در طب سنتی برای تهوع و ناراحتی‌های گوارشی به کار می‌رفته است.",kind:1,caption:"زنجبیل فقط یک ادویهٔ خوش‌عطر نیست؛ ریشه‌ای است که در طب سنتی برای ناراحتی‌های گوارشی و تهوع به کار می‌رفته است.",voice:"ginger-voice-02.mp3"},
 {tag:"ترکیبات فعال",title:"جینجرول و شوگاول",sub:"دو گروه از ترکیبات شناخته‌شدهٔ زنجبیل",kind:2,caption:"ترکیباتی مثل جینجرول و شوگاول، از مواد فعال شناخته‌شدهٔ زنجبیل هستند. پژوهش‌ها نشان می‌دهند این ترکیبات می‌توانند بر برخی سازوکارهای دستگاه گوارش اثر بگذارند.",voice:"ginger-voice-03.mp3"},
 {tag:"بیشتر دربارهٔ تهوع",title:"شواهد امیدوارکننده‌تر",sub:"زنجبیل ممکن است به کاهش برخی انواع تهوع کمک کند.",kind:3,caption:"اما جالب‌ترین بخش ماجرا، تهوع است. مطالعات انسانی نشان داده‌اند زنجبیل ممکن است به کاهش تهوع دوران بارداری کمک کند؛ البته مصرف مکمل آن در این دوران باید با نظر متخصص باشد.",voice:"ginger-voice-04.mp3"},
 {tag:"مرز دانسته‌ها",title:"همهٔ مشکلات معده؟ نه دقیقاً",sub:"برای سوءهاضمه و نفخ، شواهد هنوز محدودتر است.",kind:4,caption:"اما آیا برای نفخ و سوءهاضمه هم درمان قطعی است؟ نه. شواهد فعلی برای این کاربردها هنوز محدود است و نباید از زنجبیل انتظار درمان همهٔ مشکلات معده را داشت.",voice:"ginger-voice-05.mp3"},
 {tag:"مصرف آگاهانه",title:"زیاده‌روی بی‌عارضه نیست",sub:"سوزش معده، ناراحتی شکمی یا اسهال ممکن است رخ دهد.",kind:5,caption:"مصرف زیاد زنجبیل ممکن است باعث سوزش معده، ناراحتی شکمی یا اسهال شود. افرادی که داروهای رقیق‌کنندهٔ خون مصرف می‌کنند یا سنگ صفرا دارند، دربارهٔ مکمل‌های زنجبیل احتیاط کنند و نظر متخصص را بپرسند.",voice:"ginger-voice-06.mp3"},
 {tag:"دانش طبیعت، با آگاهی",title:"یک ریشه؛ داستانی بزرگ",sub:"انتخاب آگاهانه، مهم‌تر از وعده‌های قطعی است.",kind:6,caption:"گاهی یک ریشهٔ کوچک، داستان بزرگی از دانش طبیعت و پژوهش علمی را در خود دارد.",voice:"ginger-voice-07.mp3"},
 {tag:"سبک زندگی سالم",title:"عطاری بهشت فسا",sub:"آشنایی با طبیعت، همراه با آگاهی",kind:7,caption:"عطاری بهشت فسا؛ آشنایی با طبیعت، همراه با آگاهی.",voice:"ginger-voice-08.mp3"}
] as const;
const rtl:React.CSSProperties={fontFamily:'"Noto Naskh Arabic","Noto Sans Arabic",sans-serif',direction:"rtl",textAlign:"right"};
const Dot:React.FC<{x:number;y:number;r?:number;f:number;color?:string;d?:number}>=({x,y,r=8,f,color=C.gold,d=0})=><circle cx={x} cy={y} r={r*(.78+.22*Math.sin((f+d)/9))} fill={color} opacity={.65+.3*Math.sin((f+d)/13)}/>;

const Art:React.FC<{kind:number;f:number}>=({kind,f})=>{
 const dash=-f*2.2, pulse=.5+.5*Math.sin(f/12);
 return <svg viewBox="0 0 1000 1120" style={{position:"absolute",inset:0,width:"100%",height:"100%"}} preserveAspectRatio="xMidYMid meet">
 <defs>
  <radialGradient id="aura"><stop stopColor={C.ginger2} stopOpacity=".24"/><stop offset="1" stopColor={C.ginger2} stopOpacity="0"/></radialGradient>
  <linearGradient id="root" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#F0B66A"/><stop offset=".55" stopColor="#C77A35"/><stop offset="1" stopColor="#75401F"/></linearGradient>
  <linearGradient id="tube"><stop stopColor={C.blue}/><stop offset=".5" stopColor={C.gold}/><stop offset="1" stopColor={C.sage}/></linearGradient>
  <filter id="soft"><feGaussianBlur stdDeviation="12" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
  <pattern id="grid" width="48" height="48" patternUnits="userSpaceOnUse"><path d="M48 0H0V48" fill="none" stroke={C.sage} strokeOpacity=".09"/></pattern>
 </defs>
 <ellipse cx="500" cy="500" rx="440" ry="430" fill="url(#aura)"/>
 <circle cx="500" cy="500" r="385" fill="none" stroke={C.sage} strokeOpacity=".18" strokeDasharray="3 18"/>
 <circle cx="500" cy="500" r="330" fill="none" stroke={C.gold} strokeOpacity=".28" strokeDasharray="80 20 5 20" strokeDashoffset={dash}/>
 {kind===0&&<g>
  <path d="M185 570 C230 490 275 500 320 430 C365 355 400 390 445 455 C500 530 550 460 600 400 C665 325 710 385 755 450 C810 525 780 595 700 610 C635 625 610 700 530 675 C455 650 430 710 350 680 C270 650 220 650 185 570Z" fill="url(#root)" stroke="#F5C98D" strokeWidth="9" filter="url(#soft)"/>
  <path d="M250 570 Q300 520 350 550 T450 540 M470 590 Q540 520 610 530 T735 480 M385 455Q420 490 455 500" fill="none" stroke="#7C4726" strokeWidth="12" strokeLinecap="round" opacity=".7"/>
  {[0,1,2,3,4,5,6,7,8,9].map(i=><Dot key={i} x={230+(i*83)%550} y={370+(i*127)%300} f={f} d={i*3} color={i%2?C.sage:C.gold2} r={5+i%3*2}/>)}
  <path d="M500 700V790" stroke={C.gold} strokeWidth="4" strokeDasharray="8 12" strokeDashoffset={dash}/>
  <text x="500" y="850" fill={C.cream} fontSize="30" textAnchor="middle">ریشهٔ زنجبیل</text>
 </g>}
 {kind===1&&<g>
  <rect x="150" y="190" width="700" height="650" rx="30" fill="url(#grid)" stroke={C.sage} strokeOpacity=".3"/>
  <path d="M210 610 C260 520 300 550 360 460 C420 370 455 430 500 490 C560 570 610 480 665 420 C730 350 780 420 800 500 C820 580 760 640 690 650 C610 660 570 735 490 700 C410 670 350 740 280 690Z" fill="url(#root)" stroke="#F5C98D" strokeWidth="7"/>
  <path d="M290 350 Q420 275 550 340 T770 320 M270 760Q420 810 580 760T770 750" fill="none" stroke={C.sage} strokeOpacity=".6" strokeWidth="3" strokeDasharray="5 13" strokeDashoffset={dash}/>
  <g fill={C.cream} fontSize="25"><text x="500" y="260" textAnchor="middle">کاربرد سنتی</text><text x="500" y="900" textAnchor="middle">تهوع • ناراحتی گوارشی</text></g>
  {[0,1,2,3,4,5].map(i=><Dot key={i} x={220+i*112} y={420+(i%2)*210} f={f} d={i*6} color={C.gold}/>)}
 </g>}
 {kind===2&&<g>
  <circle cx="500" cy="500" r="210" fill="none" stroke={C.gold} strokeOpacity=".25" strokeWidth="3"/>
  {Array.from({length:18},(_,i)=>{const a=i*Math.PI*2/18, x=500+Math.cos(a)*210,y=500+Math.sin(a)*210;return <g key={i}><path d={`M500 500L${x} ${y}`} stroke={i%2?C.sage:C.gold} strokeOpacity=".6" strokeWidth="5" strokeDasharray="9 10" strokeDashoffset={dash}/><circle cx={x} cy={y} r={13+Math.sin(f/10+i)*3} fill={i%2?C.sage:C.ginger2}/></g>})}
  <circle cx="500" cy="500" r="92" fill={C.deep2} stroke={C.ginger2} strokeWidth="7" filter="url(#soft)"/>
  <text x="500" y="512" fill={C.cream} textAnchor="middle" fontSize="35">GINGER</text>
  <g fill={C.cream} fontSize="30"><text x="500" y="820" textAnchor="middle">جینجرول</text><text x="500" y="875" textAnchor="middle">شوگاول</text></g>
 </g>}
 {kind===3&&<g>
  <path d="M280 410 C260 300 360 235 480 250 C600 265 720 345 700 465 C685 555 585 605 490 590 C380 575 300 520 280 410Z" fill="rgba(185,111,98,.12)" stroke={C.rose} strokeWidth="9"/>
  <path d="M385 390 C400 330 480 315 535 350 C590 385 600 470 550 505 C500 545 420 520 395 465" fill="none" stroke={C.gold2} strokeWidth="14" strokeLinecap="round"/>
  <path d="M200 680 Q350 590 500 680 T800 680" fill="none" stroke={C.blue} strokeWidth="9" strokeDasharray="18 15" strokeDashoffset={dash}/>
  {[0,1,2,3,4,5,6].map(i=><Dot key={i} x={260+i*80} y={680+Math.sin((f+i*8)/9)*28} f={f} color={i%2?C.blue:C.gold} d={i*3}/>)}
  <text x="500" y="820" fill={C.cream} textAnchor="middle" fontSize="30">برخی انواع تهوع</text>
 </g>}
 {kind===4&&<g>
  <rect x="150" y="220" width="700" height="620" rx="36" fill="url(#grid)" stroke={C.sage} strokeOpacity=".28"/>
  <path d="M500 270V800" stroke={C.sage} strokeOpacity=".4" strokeWidth="3" strokeDasharray="7 12"/>
  <circle cx="330" cy="450" r="110" fill="rgba(111,168,141,.13)" stroke={C.sage} strokeWidth="5"/>
  <path d="M270 450L315 495L395 390" fill="none" stroke={C.sage} strokeWidth="15" strokeLinecap="round" strokeLinejoin="round"/>
  <circle cx="675" cy="450" r="110" fill="rgba(199,122,53,.12)" stroke={C.ginger2} strokeWidth="5"/>
  <path d="M620 395L730 505 M730 395L620 505" stroke={C.ginger2} strokeWidth="13" strokeLinecap="round"/>
  <g fill={C.cream} fontSize="30" textAnchor="middle"><text x="330" y="650">تهوع</text><text x="330" y="700" fill={C.sage} fontSize="23">امیدوارکننده‌تر</text><text x="675" y="650">سوءهاضمه</text><text x="675" y="700" fill={C.ginger2} fontSize="23">شواهد محدود</text></g>
 </g>}
 {kind===5&&<g>
  <path d="M500 240 C350 240 260 360 280 500 C300 640 410 720 500 770 C590 720 700 640 720 500 C740 360 650 240 500 240Z" fill="rgba(199,122,53,.10)" stroke={C.ginger2} strokeWidth="8"/>
  <path d="M500 330V610 M390 470H610" stroke={C.gold} strokeWidth="12" strokeLinecap="round"/>
  <circle cx="500" cy="470" r="95" fill="none" stroke={C.rose} strokeWidth="8" strokeDasharray="10 10" strokeDashoffset={dash}/>
  <g fill={C.cream} fontSize="25" textAnchor="middle"><text x="500" y="850">سوزش معده</text><text x="500" y="900">ناراحتی شکمی • اسهال</text></g>
  {[0,1,2,3,4,5].map(i=><Dot key={i} x={250+i*100} y={340+(i%2)*300} f={f} color={i%2?C.rose:C.gold}/>)}
 </g>}
 {kind===6&&<g>
  <path d="M230 600 C300 520 330 430 420 460 C500 490 530 400 610 410 C720 420 780 520 730 610 C690 680 610 700 530 670 C430 635 370 730 290 680Z" fill="url(#root)" stroke="#F5C98D" strokeWidth="7"/>
  <circle cx="500" cy="520" r="260" fill="none" stroke={C.sage} strokeOpacity=".5" strokeWidth="3" strokeDasharray="3 15" strokeDashoffset={dash}/>
  <path d="M500 200V330 M500 710V820" stroke={C.gold} strokeWidth="5" strokeDasharray="9 13" strokeDashoffset={dash}/>
  <text x="500" y="900" fill={C.cream} fontSize="30" textAnchor="middle">دانش طبیعت + شواهد علمی</text>
 </g>}
 {kind===7&&<g>
  <circle cx="500" cy="500" r="260" fill="url(#aura)" stroke={C.gold} strokeOpacity=".5" strokeWidth="3"/>
  <path d="M300 570 Q500 280 700 570 Q500 780 300 570Z" fill="none" stroke={C.sage} strokeWidth="5"/>
  <path d="M500 350V660 M410 480Q500 410 590 480 M410 580Q500 650 590 580" fill="none" stroke={C.gold} strokeWidth="5"/>
  <img src={staticFile("assets/logo.webp")} style={{position:"absolute",left:"38%",top:"31%",width:"24%",height:"24%",objectFit:"contain"}}/>
 </g>}
 </svg>;
};

const Scene:React.FC<{item:typeof scenes[number];index:number}>=({item,index})=>{
 const f=useCurrentFrame(),{fps}=useVideoConfig();
 const enter=spring({frame:f,fps,config:{damping:18,stiffness:80}});
 const opacity=interpolate(f,[0,12,Math.max(14,GINGER_DURATIONS[index]-14),GINGER_DURATIONS[index]],[0,1,1,0],{extrapolateLeft:"clamp",extrapolateRight:"clamp"});
 const drift=interpolate(enter,[0,1],[52,0]);
 const zoom=interpolate(f,[0,GINGER_DURATIONS[index]],[1.04,1.12]);
 return <AbsoluteFill style={{background:C.deep,overflow:"hidden"}}>
  <AbsoluteFill style={{background:"radial-gradient(ellipse at 50% 43%,#1B3427 0%,#0B1A12 50%,#06100B 100%)"}}/>
  <div style={{position:"absolute",inset:0,transform:`translateY(45px) scale(${zoom*0.76})`}}><Art kind={item.kind} f={f}/></div>
  <AbsoluteFill style={{background:"linear-gradient(180deg,rgba(4,13,8,.24),rgba(4,13,8,0) 34%,rgba(4,13,8,.15) 57%,rgba(4,13,8,.94) 100%)"}}/>
  <div style={{position:"absolute",top:70,right:70,zIndex:4}}><img src={staticFile("assets/logo.webp")} style={{width:96,height:96,objectFit:"contain",filter:"drop-shadow(0 5px 20px rgba(0,0,0,.4))"}}/></div>
  <div style={{position:"absolute",left:82,right:82,top:205,...rtl,opacity,transform:`translateY(${drift}px)`}}>
   <div style={{color:C.gold,fontSize:21,fontWeight:800,marginBottom:20}}>{item.tag}</div>
   <div style={{fontSize:item.kind===0?64:70,lineHeight:1.48,fontWeight:900,color:C.cream,textShadow:"0 5px 24px rgba(0,0,0,.5)"}}>{item.title}</div>
   <div style={{marginTop:16,fontSize:30,lineHeight:1.8,color:"rgba(247,241,229,.94)",fontWeight:500}}>{item.sub}</div>
   <div style={{height:3,width:interpolate(f,[0,45,90],[0,260,340],{extrapolateRight:"clamp"}),background:C.gold,marginTop:26,marginLeft:"auto"}}/>
  </div>
  <div style={{position:"absolute",bottom:205,left:72,right:72,zIndex:5,...rtl,opacity,display:"flex",justifyContent:"center"}}><div style={{maxWidth:920,width:"100%",padding:"14px 22px",borderRadius:18,background:"rgba(4,13,8,.78)",border:"1px solid rgba(216,182,106,.42)",color:C.cream,fontSize:25,lineHeight:1.65,fontWeight:600,textAlign:"center",textShadow:"0 2px 8px rgba(0,0,0,.7)"}}>{item.caption}</div></div>
  <div style={{position:"absolute",bottom:145,left:72,right:72,textAlign:"center",fontSize:17,color:"rgba(247,241,229,.78)",...rtl}}>
   <span>فسا · بلوار صاحب‌الزمان</span><span style={{margin:"0 20px",color:C.gold}}>•</span><span style={{direction:"ltr",display:"inline-block"}}> @attaribehesht.ir </span>
  </div>
  <Audio src={staticFile("assets/"+item.voice)} volume={1}/>
 </AbsoluteFill>;
};
export const GingerReel:React.FC=()=> <AbsoluteFill style={{background:C.deep}}>
 {scenes.map((item,index)=><Sequence key={item.voice} from={GINGER_DURATIONS.slice(0,index).reduce((a,b)=>a+b,0)} durationInFrames={GINGER_DURATIONS[index]}><Scene item={item} index={index}/></Sequence>)}
</AbsoluteFill>;
