import React from "react";
import {AbsoluteFill,Audio,OffthreadVideo,Sequence,staticFile,interpolate,spring,useCurrentFrame,useVideoConfig,Img} from "remotion";
import {JORJANI_DURATIONS} from "./jorjani-timing";
const scenes=[
 {file:"jorjani-scene-01.mp4",voice:"jorjani-voice-01.mp3",tag:"پزشکی و زبان فارسی",title:"دانش پزشکی به زبان مردم",sub:"جرجانی؛ فراتر از یک پزشک نامدار"},
 {file:"jorjani-scene-02.mp4",voice:"jorjani-voice-02.mp3",tag:"سید اسماعیل جرجانی",title:"ذخیرهٔ خوارزمشاهی",sub:"یکی از آثار بنیادین پزشکی به زبان فارسی"},
 {file:"jorjani-scene-03.mp4",voice:"jorjani-voice-03.mp3",tag:"ساختار اثر",title:"از شناخت بدن تا درمان",sub:"دانشنامه‌ای گسترده دربارهٔ تندرستی، بیماری‌ها و داروها"},
 {file:"jorjani-scene-04.mp4",voice:"jorjani-voice-04.mp3",tag:"میراث علمی",title:"فارسی؛ زبان انتقال دانش",sub:"پزشکی برای فهمیدن، آموختن و به‌کاربستن"},
 {file:"jorjani-scene-05.mp4",voice:"jorjani-voice-05.mp3",tag:"عطاری بهشت",title:"میراث دانایی، چراغ راه آگاهی است",sub:"عطاری بهشت"}
];
const gold="#D8B66A",ivory="#F5F0E5",deep="#08150E";
const Scene=({item,index,duration})=>{
 const frame=useCurrentFrame(),{fps}=useVideoConfig(),end=duration-1;
 const fade=interpolate(frame,[0,16,end-12,end],[0,1,1,0],{extrapolateLeft:"clamp",extrapolateRight:"clamp"});
 const rise=interpolate(spring({frame, fps, config:{damping:20,stiffness:78,mass:.9}}),[0,1],[54,0]);
 const zoom=interpolate(frame,[0,end],[1.04,1.12]);
 return <AbsoluteFill style={{background:deep}}>
  <OffthreadVideo src={staticFile("assets/"+item.file)} muted style={{width:"100%",height:"100%",objectFit:"cover",transform:"scale("+zoom+")"}}/>
  <AbsoluteFill style={{background:"linear-gradient(180deg,rgba(3,12,8,.25),rgba(3,12,8,.18) 38%,rgba(3,12,8,.94) 100%)"}}/>
  <div style={{position:"absolute",top:70,left:64,right:64,display:"flex",justifyContent:"center",opacity:fade}}>
   <Img src={staticFile("assets/logo.webp")} style={{width:230,height:160,objectFit:"contain",filter:"drop-shadow(0 8px 24px rgba(0,0,0,.65))"}}/>
  </div>
  <div style={{position:"absolute",left:76,right:76,bottom:index===4?430:390,textAlign:"right",direction:"rtl",opacity:fade,transform:"translateY("+rise+"px)",fontFamily:"Noto Sans Arabic, Noto Sans, sans-serif"}}>
   <div style={{fontSize:25,color:gold,fontWeight:800,marginBottom:22}}>{item.tag}</div>
   <div style={{fontSize:index===4?58:66,lineHeight:1.48,color:ivory,fontWeight:900,textShadow:"0 5px 25px rgba(0,0,0,.8)"}}>{item.title}</div>
   <div style={{fontSize:31,lineHeight:1.8,color:"#FFF9EE",marginTop:22,fontWeight:500}}>{item.sub}</div>
   <div style={{height:4,background:gold,width:interpolate(frame,[0,end],[12,330]),marginTop:28,marginLeft:"auto"}}/>
  </div>
  <div style={{position:"absolute",bottom:105,left:72,right:72,display:"flex",justifyContent:"space-between",color:ivory,fontSize:19,direction:"rtl"}}>
   <span>عطاری بهشت</span><span style={{fontFamily:"Arial",direction:"ltr",unicodeBidi:"isolate",whiteSpace:"nowrap"}}>@attaribehesht.ir</span>
  </div>
  <Audio src={staticFile("assets/"+item.voice)} volume={2}/>
 </AbsoluteFill>
};
export const JorjaniReel=()=> <AbsoluteFill style={{background:deep}}>
 {scenes.map((item,index)=><Sequence key={item.voice} from={JORJANI_DURATIONS.slice(0,index).reduce((a,b)=>a+b,0)} durationInFrames={JORJANI_DURATIONS[index]}><Scene item={item} index={index} duration={JORJANI_DURATIONS[index]}/></Sequence>)}
</AbsoluteFill>;
