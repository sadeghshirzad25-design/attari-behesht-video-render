import React from "react";
import {AbsoluteFill,Audio,Img,OffthreadVideo,Sequence,staticFile,interpolate,spring,useCurrentFrame,useVideoConfig} from "remotion";
import {GUT_BRAIN_DURATIONS} from "./gut-brain-timing";

const gold="#D8B66A", ivory="#F5F0E5", deep="#07130D";
const scenes=[
 {file:"gut-brain-stress.mp4",voice:"gut-brain-voice-01.mp3",tag:"یک واکنش آشنا",title:"چرا استرس را در شکمت حس می‌کنی؟",sub:"ارتباط مغز و روده، واقعی و دوطرفه است.",kind:0},
 {file:"gut-brain-brain.mp4",voice:"gut-brain-voice-02.mp3",tag:"شبکه‌ای شگفت‌انگیز",title:"روده؛ مغز دوم؟",sub:"سیستم عصبی روده‌ای، شبکه‌ای گسترده در دستگاه گوارش است.",kind:1},
 {file:"gut-brain-body.mp4",voice:"gut-brain-voice-03.mp3",tag:"مسیرهای ارتباطی",title:"پیام‌ها در دو جهت حرکت می‌کنند",sub:"عصب واگ، پیام‌های عصبی و مسیرهای ایمنی در این ارتباط نقش دارند.",kind:2},
 {file:"gut-brain-microbiome.mp4",voice:"gut-brain-voice-04.mp3",tag:"جهان میکروسکوپی",title:"میکروب‌های روده هم سهم دارند",sub:"میکروبیوم با گوارش و مسیرهای مرتبط با خلق‌وخو در ارتباط است.",kind:3},
 {file:"gut-brain-digestion.mp4",voice:"gut-brain-voice-05.mp3",tag:"تأثیر متقابل",title:"استرس می‌تواند گوارش را تغییر دهد",sub:"و مشکلات گوارشی هم ممکن است بر حال روانی اثر بگذارند.",kind:4},
 {file:"gut-brain-food.mp4",voice:"gut-brain-voice-06.mp3",tag:"مراقبت روزانه",title:"از روده‌ات آگاهانه مراقبت کن",sub:"تنوع غذایی، فیبر کافی، خواب مناسب و توجه به نشانه‌های بدن.",kind:5}
] as const;

const Signal:React.FC<{frame:number;kind:number}>=({frame,kind})=>{
 const pulse=0.35+0.65*(0.5+0.5*Math.sin(frame/13));
 if(kind===0||kind===4) return <svg viewBox="0 0 900 560" style={{position:"absolute",width:"88%",height:"42%",top:"22%",left:"6%",opacity:.78}}>
  <path d="M130 350 C240 80 420 80 500 260 S700 470 790 160" fill="none" stroke={gold} strokeWidth="3" strokeDasharray="10 13" strokeDashoffset={-frame*2.2}/>
  <circle cx={130+frame%560} cy={260+Math.sin(frame/10)*90} r="12" fill={gold} opacity={pulse}/>
  <circle cx="500" cy="260" r="62" fill="none" stroke={gold} strokeWidth="2" opacity={pulse}/>
 </svg>;
 if(kind===1||kind===2) return <svg viewBox="0 0 900 560" style={{position:"absolute",width:"94%",height:"49%",top:"16%",left:"3%",opacity:.98}}>
  <defs>
   <linearGradient id="brainFill" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stopColor="#D8B66A" stopOpacity=".42"/><stop offset="100%" stopColor="#C4D9B8" stopOpacity=".12"/></linearGradient>
   <linearGradient id="gutLine" x1="0" x2="1"><stop offset="0%" stopColor="#D8B66A"/><stop offset="100%" stopColor="#C4D9B8"/></linearGradient>
  </defs>
  <path d="M450 18 C350 18 280 75 280 155 C280 205 310 235 350 250 L350 485 Q350 520 385 520 L515 520 Q550 520 550 485 L550 250 C590 235 620 205 620 155 C620 75 550 18 450 18Z" fill="rgba(196,217,184,.035)" stroke="#C4D9B8" strokeWidth="3" opacity={kind===2?.8:.25}/>
  <path d="M450 48 C410 18 355 42 350 82 C305 82 292 130 320 158 C300 195 335 228 370 218 C390 250 430 235 450 215 C470 235 510 250 530 218 C565 228 600 195 580 158 C608 130 595 82 550 82 C545 42 490 18 450 48Z" fill="url(#brainFill)" stroke={gold} strokeWidth="4"/>
  <path d="M450 53 C430 80 438 104 420 125 M450 53 C470 80 462 104 480 125 M370 95 C400 110 395 145 375 165 M530 95 C500 110 505 145 525 165 M340 150 C375 155 390 180 380 205 M560 150 C525 155 510 180 520 205" fill="none" stroke="#E8D5A7" strokeWidth="4" strokeLinecap="round" opacity=".85"/>
  <path d="M450 220 C450 270 420 285 420 320 C420 345 450 355 450 385" fill="none" stroke="url(#gutLine)" strokeWidth="6" strokeDasharray="12 12" strokeDashoffset={-frame*2}/>
  <path d="M390 365 C390 340 420 330 450 345 C480 330 510 340 510 365 L510 420 C510 455 480 470 450 450 C420 470 390 455 390 420Z" fill="rgba(216,182,106,.13)" stroke={gold} strokeWidth="5"/>
  <path d="M410 375 C430 355 470 355 490 375 L490 410 C490 438 465 445 450 425 C435 445 410 438 410 410Z" fill="none" stroke="#C4D9B8" strokeWidth="5"/>
  <path d="M420 385 C440 370 460 370 480 385 M420 405 C440 390 460 390 480 405 M420 425 C440 410 460 410 480 425" fill="none" stroke="#C4D9B8" strokeWidth="4" strokeLinecap="round"/>
  <circle cx="450" cy="220" r="12" fill={gold} opacity={pulse}/><circle cx="450" cy="345" r="12" fill="#C4D9B8" opacity={pulse}/>
  <path d="M350 115 L245 115 M550 115 L655 115" stroke={gold} strokeWidth="2" opacity=".8"/>
  <text x="450" y="12" fill={ivory} fontSize="24" textAnchor="middle" fontFamily="sans-serif">{kind===1?"مغز":"مغز"}</text>
  <text x="450" y="505" fill={ivory} fontSize="24" textAnchor="middle" fontFamily="sans-serif">روده</text>
  <text x="450" y="285" fill={gold} fontSize="21" textAnchor="middle" fontFamily="sans-serif">{kind===1?"ارتباط عصبی":"عصب واگ و پیام‌رسانی"}</text>
  {Array.from({length:8},(_,i)=><circle key={i} cx={450+Math.sin(frame/9+i)*15} cy={235+i*12} r="4.5" fill={gold} opacity={pulse}/>)}
 </svg>;
 if(kind===3) return <svg viewBox="0 0 900 560" style={{position:"absolute",width:"90%",height:"44%",top:"18%",left:"5%",opacity:.82}}>
  <ellipse cx="450" cy="280" rx="330" ry="190" fill="none" stroke={gold} strokeWidth="2" strokeDasharray="7 13" opacity=".65"/>
  {Array.from({length:18},(_,i)=>{const x=90+(i*173)%720,y=90+(i*97+frame*1.1)%380,a=(i*41+frame*1.7)%360;return <g key={i} transform={`translate(${x} ${y}) rotate(${a})`} opacity={.45+.5*pulse}><rect x="-18" y="-7" width="36" height="14" rx="7" fill={i%2?gold:"#B5C7A4"}/><path d="M-18 0l-12 -8m48 8l12 8" stroke={i%2?gold:"#B5C7A4"} strokeWidth="2" fill="none"/><circle r="2.5" fill={deep}/></g>})}
  <circle cx="450" cy="280" r="72" fill="rgba(216,182,106,.10)" stroke={gold} strokeWidth="2" opacity={pulse}/>
 </svg>;
 return <></>;
};

const Scene:React.FC<{item:typeof scenes[number];index:number;duration:number}>=({item,index,duration})=>{
 const frame=useCurrentFrame(),{fps}=useVideoConfig(),end=duration-1;
 const enter=spring({frame,fps,config:{damping:20,stiffness:82,mass:.9}});
 const opacity=interpolate(frame,[0,12,end-12,end],[0,1,1,0],{extrapolateLeft:"clamp",extrapolateRight:"clamp"});
 const zoom=interpolate(frame,[0,end],[1.12,1.025],{extrapolateRight:"clamp"});
 const rise=interpolate(enter,[0,1],[42,0]);
 const line=interpolate(frame,[0,end],[0,320],{extrapolateRight:"clamp"});
 return <AbsoluteFill style={{background:deep,overflow:"hidden"}}>
  <OffthreadVideo src={staticFile("assets/"+item.file)} muted startFrom={0} style={{width:"100%",height:"100%",objectFit:"cover",transform:"scale("+zoom+")",filter:"saturate(1.08) contrast(1.08)"}}/>
  <AbsoluteFill style={{background:"linear-gradient(180deg,rgba(3,10,7,.42),rgba(3,10,7,.08) 34%,rgba(3,10,7,.92) 100%)"}}/>
  {([1,2,3].includes(item.kind))&&<AbsoluteFill style={{background:"rgba(3,10,7,.76)"}}/>}\n  <AbsoluteFill style={{background:"radial-gradient(ellipse at 52% 42%,rgba(216,182,106,.16),transparent 58%)"}}/>
  <Signal frame={frame} kind={item.kind}/>
  <div style={{position:"absolute",top:62,right:68,opacity:.98}}>
   <Img src={staticFile("assets/logo.webp")} style={{width:index===5?142:94,height:index===5?142:94,objectFit:"contain",filter:"drop-shadow(0 8px 24px rgba(0,0,0,.45))"}}/>
  </div>
  <div style={{position:"absolute",left:72,right:72,bottom:300,direction:"rtl",textAlign:"right",opacity,transform:"translateY("+rise+"px)",fontFamily:'"Noto Naskh Arabic","Noto Sans Arabic",sans-serif'}}>
   <div style={{fontSize:23,color:gold,fontWeight:900,marginBottom:18,letterSpacing:.2}}>{item.tag}</div>
   <div style={{fontSize: index===0?58: index===2?62:64,lineHeight:1.42,color:ivory,fontWeight:900,maxWidth:850,wordBreak:"normal",textShadow:"0 6px 28px rgba(0,0,0,.72)"}}>{item.title}</div>
   <div style={{fontSize:26,lineHeight:1.72,color:"#FFF9EE",fontWeight:600,marginTop:18,maxWidth:900,textShadow:"0 4px 22px rgba(0,0,0,.8)"}}>{item.sub}</div>
   <div style={{height:3,width:line,background:"linear-gradient(90deg,transparent,"+gold+")",marginTop:24,marginLeft:"auto"}}/>
  </div>
  <div style={{position:"absolute",bottom:104,left:72,right:72,display:"flex",justifyContent:"space-between",alignItems:"center",color:ivory,fontSize:20,direction:"rtl",fontFamily:'"Noto Naskh Arabic","Noto Sans Arabic",sans-serif'}}>
   <span style={{fontWeight:900}}>عطاری بهشت · فسا</span><span style={{direction:"ltr",fontFamily:"Arial,sans-serif",fontSize:18}}>@attaribehesht.ir</span>
  </div>
  <Audio src={staticFile("assets/"+item.voice)} volume={1}/>
 </AbsoluteFill>;
};

export const GutBrainReel:React.FC=()=> <AbsoluteFill style={{background:deep}}>
 {scenes.map((item,index)=><Sequence key={item.voice} from={GUT_BRAIN_DURATIONS.slice(0,index).reduce((a,b)=>a+b,0)} durationInFrames={GUT_BRAIN_DURATIONS[index]}>
  <Scene item={item} index={index} duration={GUT_BRAIN_DURATIONS[index]}/>
 </Sequence>)}
</AbsoluteFill>;
