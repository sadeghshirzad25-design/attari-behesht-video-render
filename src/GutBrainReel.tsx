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
 if(kind===0) return <svg viewBox="0 0 900 560" style={{position:"absolute",width:"88%",height:"42%",top:"22%",left:"6%",opacity:.78}}>
  <path d="M130 350 C240 80 420 80 500 260 S700 470 790 160" fill="none" stroke={gold} strokeWidth="3" strokeDasharray="10 13" strokeDashoffset={-frame*2.2}/>
  <circle cx={130+frame%560} cy={260+Math.sin(frame/10)*90} r="12" fill={gold} opacity={pulse}/>
  <circle cx="500" cy="260" r="62" fill="none" stroke={gold} strokeWidth="2" opacity={pulse}/>
 </svg>;
 if(kind===4) return <svg viewBox="0 0 900 560" style={{position:"absolute",width:"92%",height:"48%",top:"18%",left:"4%",opacity:.98}}>
  <defs><radialGradient id="stressGlow"><stop offset="0%" stopColor="#D8B66A" stopOpacity=".24"/><stop offset="100%" stopColor="#D8B66A" stopOpacity="0"/></radialGradient></defs>
  <ellipse cx="450" cy="280" rx="350" ry="220" fill="url(#stressGlow)"/>
  <path d="M205 205 C175 155 210 95 275 105 C300 55 390 75 395 140 C435 185 390 245 330 240 C285 270 225 250 205 205Z" fill="rgba(216,182,106,.16)" stroke={gold} strokeWidth="4"/>
  <path d="M250 155 Q280 115 315 155 Q350 115 375 165 M250 195 Q310 165 370 195" fill="none" stroke={ivory} strokeWidth="4" strokeLinecap="round"/>
  <path d="M530 320 C520 270 570 245 610 270 C650 245 700 270 690 325 C680 390 620 425 610 430 C595 420 540 385 530 320Z" fill="rgba(196,217,184,.12)" stroke="#C4D9B8" strokeWidth="4"/>
  <path d="M555 315 Q610 285 665 315 M555 345 Q610 315 665 345 M570 375 Q610 350 650 375" fill="none" stroke={gold} strokeWidth="4" strokeLinecap="round"/>
  <path d="M400 180 C470 150 500 210 535 265 M535 265 C505 315 475 360 410 365" fill="none" stroke={gold} strokeWidth="5" strokeDasharray="11 12" strokeDashoffset={-frame*2}/>
  <path d="M520 245 l20 20 -28 3 M425 340 l-18 25 29 1" fill="none" stroke={ivory} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"/>
  <circle cx="450" cy="220" r="10" fill={gold} opacity={pulse}/><circle cx="470" cy="330" r="10" fill="#C4D9B8" opacity={pulse}/>
  <text x="300" y="300" fill={ivory} fontSize="27" textAnchor="middle" fontFamily="sans-serif">مغز</text>
  <text x="610" y="485" fill={ivory} fontSize="27" textAnchor="middle" fontFamily="sans-serif">گوارش</text>
 </svg>;
 if(kind===1) return <svg viewBox="0 0 900 560" style={{position:"absolute",width:"92%",height:"46%",top:"18%",left:"4%",opacity:.98}}>
  <defs><radialGradient id="plexusGlow"><stop offset="0%" stopColor="#D8B66A" stopOpacity=".25"/><stop offset="100%" stopColor="#D8B66A" stopOpacity="0"/></radialGradient></defs>
  <ellipse cx="450" cy="280" rx="310" ry="205" fill="url(#plexusGlow)" stroke="#C4D9B8" strokeWidth="2" strokeDasharray="5 12"/>
  <path d="M350 95 C300 150 310 205 355 230 C315 270 325 340 380 365 C390 420 455 445 500 400 C555 415 600 365 575 315 C625 265 590 205 545 190 C545 120 475 80 430 120 C405 95 375 90 350 95Z" fill="rgba(196,217,184,.06)" stroke={gold} strokeWidth="4"/>
  {Array.from({length:13},(_,i)=>{const x=345+(i*47)%220,y=150+(i*67)%245;return <g key={i}><path d={`M450 280 Q${x} ${y} ${x+(i%2?28:-28)} ${y+((i%3)-1)*24}`} fill="none" stroke={i%2?gold:"#C4D9B8"} strokeWidth="3" opacity=".7"/><circle cx={x} cy={y} r={5+(i%3)*2} fill={i%2?gold:"#C4D9B8"} opacity={pulse}/></g>})}
  <path d="M450 145 C410 185 490 215 450 255 C410 295 490 325 450 365" fill="none" stroke={ivory} strokeWidth="5" strokeLinecap="round" strokeDasharray="8 10" strokeDashoffset={-frame*2}/>
  <circle cx="450" cy="280" r="24" fill={gold} opacity={pulse}/>
  <text x="450" y="500" fill={ivory} fontSize="25" textAnchor="middle" fontFamily="sans-serif">شبکهٔ عصبی روده‌ای</text>
 </svg>;
 if(kind===2) return <svg viewBox="0 0 900 560" style={{position:"absolute",width:"92%",height:"48%",top:"16%",left:"4%",opacity:.98}}>
  <defs><linearGradient id="vagusLine" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor={gold}/><stop offset="100%" stopColor="#C4D9B8"/></linearGradient></defs>
  <path d="M450 65 C365 65 325 115 325 180 L290 430 Q285 475 335 480 L565 480 Q615 475 610 430 L575 180 C575 115 535 65 450 65Z" fill="rgba(196,217,184,.035)" stroke="#C4D9B8" strokeWidth="3" opacity=".8"/>
  <path d="M450 88 C420 58 375 82 372 115 C335 115 330 160 352 178 C340 215 380 235 410 215 C425 245 450 238 450 220 C450 238 475 245 490 215 C520 235 560 215 548 178 C570 160 565 115 528 115 C525 82 480 58 450 88Z" fill="rgba(216,182,106,.20)" stroke={gold} strokeWidth="4"/>
  <path d="M450 220 C430 260 415 280 420 315 C425 350 470 350 470 385" fill="none" stroke="url(#vagusLine)" strokeWidth="9" strokeLinecap="round" strokeDasharray="13 11" strokeDashoffset={-frame*2.4}/>
  <path d="M390 355 C390 325 425 320 450 338 C475 320 510 325 510 355 L510 415 C510 455 475 465 450 440 C425 465 390 455 390 415Z" fill="rgba(216,182,106,.14)" stroke="#C4D9B8" strokeWidth="5"/>
  <path d="M410 365 C435 345 465 345 490 365 L490 405 C490 430 465 435 450 417 C435 435 410 430 410 405Z M415 385 Q450 365 485 385 M415 405 Q450 385 485 405" fill="none" stroke={gold} strokeWidth="4" strokeLinecap="round"/>
  <circle cx="450" cy="220" r="12" fill={gold} opacity={pulse}/><circle cx="470" cy="385" r="12" fill="#C4D9B8" opacity={pulse}/>
  <path d="M450 245 Q365 280 365 345 M450 245 Q535 280 535 345" fill="none" stroke={gold} strokeWidth="2" strokeDasharray="4 10" opacity=".7"/>
  <text x="450" y="34" fill={ivory} fontSize="24" textAnchor="middle" fontFamily="sans-serif">مغز</text>
  <text x="450" y="515" fill={ivory} fontSize="24" textAnchor="middle" fontFamily="sans-serif">روده</text>
  <text x="610" y="292" fill={gold} fontSize="22" textAnchor="middle" fontFamily="sans-serif">عصب واگ</text>
  {Array.from({length:7},(_,i)=><circle key={i} cx={450+Math.sin(frame/8+i)*8} cy={240+i*19} r="4.5" fill={gold} opacity={pulse}/>)}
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
  {([1,2,3,4].includes(item.kind))&&<AbsoluteFill style={{background:item.kind===4?"rgba(3,10,7,.94)":"rgba(3,10,7,.76)"}}/>}\n  <AbsoluteFill style={{background:"radial-gradient(ellipse at 52% 42%,rgba(216,182,106,.16),transparent 58%)"}}/>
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
