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
 if(kind===1||kind===2) return <svg viewBox="0 0 900 560" style={{position:"absolute",width:"88%",height:"46%",top:"18%",left:"6%",opacity:.94}}>
  <defs><linearGradient id="nerve" x1="0" x2="1"><stop offset="0%" stopColor="#D8B66A"/><stop offset="100%" stopColor="#C4D9B8"/></linearGradient></defs>
  <path d="M450 60 C350 60 300 125 320 205 C335 260 365 270 375 310 L375 475 M450 60 C550 60 600 125 580 205 C565 260 535 270 525 310 L525 475" fill="none" stroke="#F5F0E5" strokeWidth="3" opacity=".48"/>
  <path d="M450 125 C420 150 420 190 450 215 C480 190 480 150 450 125Z" fill="rgba(216,182,106,.18)" stroke={gold} strokeWidth="3"/>
  <path d="M450 215 C405 260 405 310 450 340 C495 310 495 260 450 215Z" fill="none" stroke="#C4D9B8" strokeWidth="3" opacity=".7"/>
  <path d="M450 218 C425 260 425 290 450 320 C475 290 475 260 450 218" fill="none" stroke={gold} strokeWidth="5" strokeLinecap="round"/>
  <path d="M450 338 C405 350 395 390 420 420 C445 450 485 450 510 420 C535 390 525 350 480 338" fill="none" stroke={gold} strokeWidth="5"/>
  <path d="M420 365 C455 345 495 365 480 390 C465 415 425 390 440 375 C455 360 485 380 465 400" fill="none" stroke="#C4D9B8" strokeWidth="4"/>
  <path d="M450 215 C410 250 395 300 420 350 M450 215 C490 250 505 300 480 350" fill="none" stroke="url(#nerve)" strokeWidth="4" strokeDasharray="8 10" strokeDashoffset={-frame*2}/>
  <circle cx="450" cy="215" r="10" fill={gold} opacity={pulse}/><circle cx="450" cy="350" r="10" fill="#C4D9B8" opacity={pulse}/>
  <path d="M395 245 L330 245 M505 245 L570 245" stroke={gold} strokeWidth="2" opacity=".65"/>
  <text x="450" y="95" fill={ivory} fontSize="23" textAnchor="middle" fontFamily="sans-serif">{kind===1?"مغز":"پیام‌رسانی دوطرفه"}</text>
  <text x="450" y="500" fill={ivory} fontSize="23" textAnchor="middle" fontFamily="sans-serif">{kind===1?"شبکه عصبی روده":"روده"}</text>
  {Array.from({length:7},(_,i)=><circle key={i} cx={450+Math.sin(frame/10+i)*28} cy={230+i*22} r="4" fill={gold} opacity={pulse}/>)}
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
