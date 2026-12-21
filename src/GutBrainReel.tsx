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
 if(kind===0||kind===2||kind===4) return <svg viewBox="0 0 900 560" style={{position:"absolute",width:"88%",height:"42%",top:"22%",left:"6%",opacity:.78}}>
  <path d="M130 350 C240 80 420 80 500 260 S700 470 790 160" fill="none" stroke={gold} strokeWidth="3" strokeDasharray="10 13" strokeDashoffset={-frame*2.2}/>
  <circle cx={130+frame%560} cy={260+Math.sin(frame/10)*90} r="12" fill={gold} opacity={pulse}/>
  <circle cx="500" cy="260" r="62" fill="none" stroke={gold} strokeWidth="2" opacity={pulse}/>
 </svg>;
 if(kind===1) return <svg viewBox="0 0 900 560" style={{position:"absolute",width:"84%",height:"40%",top:"21%",left:"8%",opacity:.72}}>
  {Array.from({length:9},(_,i)=><circle key={i} cx={130+i*80} cy={260+Math.sin(frame/18+i)*65} r={5+(i%3)*2} fill={gold} opacity={.35+.65*pulse}/>)}
  <path d="M110 260 Q450 20 790 260 Q450 500 110 260Z" fill="none" stroke={gold} strokeWidth="2" strokeDasharray="5 12" strokeDashoffset={-frame}/>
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
  <AbsoluteFill style={{background:"radial-gradient(ellipse at 52% 42%,rgba(216,182,106,.16),transparent 58%)"}}/>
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
