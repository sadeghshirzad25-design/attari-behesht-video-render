import React from "react";
import {AbsoluteFill,Audio,OffthreadVideo,Sequence,staticFile,interpolate,spring,useCurrentFrame,useVideoConfig,Img} from "remotion";
import {IRAN_MEDICINE_DURATIONS} from "./iran-medicine-timing";
const scenes=[
 {file:"iran-manuscript.mp4",voice:"iran-voice-01.mp3",tag:"میراث پزشکی ایران",title:"دانش؛ حاصل مشاهده و تجربه",sub:"روایتی از سنت علمی ایران"},
 {file:"iran-apothecary.mp4",voice:"iran-voice-02.mp3",tag:"محمد بن زکریای رازی",title:"تجربه در کنار نوشته‌ها",sub:"مشاهده و ثبت تجربه‌های پزشکی"},
 {file:"iran-writing.mp4",voice:"iran-voice-03.mp3",tag:"ابن‌سینا",title:"قانون در طب",sub:"دانش پزشکی در اثری منظم و اثرگذار"},
 {file:"iran-manuscript.mp4",voice:"iran-voice-04.mp3",tag:"سید اسماعیل جرجانی",title:"ذخیرهٔ خوارزمشاهی",sub:"دانش پزشکی به زبان فارسی"},
 {file:"iran-arches.mp4",voice:"iran-voice-05.mp3",tag:"عطاری بهشت",title:"میراث دانایی را بشناسیم",sub:"با نگاه نقادانه؛ و تکیه بر دانش معتبر امروز"}
];
const gold="#D8B66A",ivory="#F5F0E5",deep="#08150E";
const Scene:React.FC<{item:typeof scenes[number];index:number;duration:number}>=({item,index,duration})=>{
 const frame=useCurrentFrame(),{fps}=useVideoConfig(),end=duration-1;
 const fade=interpolate(frame,[0,16,end-12,end],[0,1,1,0],{extrapolateLeft:"clamp",extrapolateRight:"clamp"});
 const rise=interpolate(spring({frame,fps,config:{damping:20,stiffness:78,mass:.9}}),[0,1],[52,0]);
 const zoom=interpolate(frame,[0,end],[1.035,1.12],{extrapolateRight:"clamp"});
 return <AbsoluteFill style={{background:deep}}>
  <OffthreadVideo src={staticFile("assets/"+item.file)} muted style={{width:"100%",height:"100%",objectFit:"cover",transform:"scale("+zoom+")"}}/>
  <AbsoluteFill style={{background:"linear-gradient(180deg,rgba(3,12,8,.28),rgba(3,12,8,.12) 36%,rgba(3,12,8,.94) 100%)"}}/>
  <div style={{position:"absolute",top:54,right:58,width:132,height:132,opacity:fade}}><Img src={staticFile("assets/logo.webp")} style={{width:"100%",height:"100%",objectFit:"contain",filter:"drop-shadow(0 5px 18px rgba(0,0,0,.7))"}}/></div>
  <div style={{position:"absolute",left:76,right:76,bottom:360,textAlign:"right",direction:"rtl",opacity:fade,transform:"translateY("+rise+"px)",fontFamily:'"Noto Naskh Arabic","Noto Sans Arabic",sans-serif'}}>
   <div style={{fontSize:26,color:gold,fontWeight:800,marginBottom:20}}>{item.tag}</div>
   <div style={{fontSize:index===4?62:72,lineHeight:1.52,color:ivory,fontWeight:900,textShadow:"0 5px 26px rgba(0,0,0,.8)"}}>{item.title}</div>
   <div style={{fontSize:34,lineHeight:1.85,color:"#FFF9EE",marginTop:20,fontWeight:600}}>{item.sub}</div>
   <div style={{height:4,background:gold,width:interpolate(frame,[0,end],[10,330]),marginTop:26,marginLeft:"auto"}}/>
  </div>
  <div style={{position:"absolute",bottom:108,left:72,right:72,display:"flex",justifyContent:"space-between",color:ivory,fontSize:20,direction:"rtl"}}>
   <span>عطاری بهشت</span><span style={{fontFamily:"Arial",direction:"ltr",unicodeBidi:"isolate"}}>@attaribehesht.ir</span>
  </div>
  <Audio src={staticFile("assets/"+item.voice)} volume={1}/>
 </AbsoluteFill>;
};
export const IranMedicineReel:React.FC=()=> <AbsoluteFill style={{background:deep}}>
 {scenes.map((item,index)=><Sequence key={item.voice} from={IRAN_MEDICINE_DURATIONS.slice(0,index).reduce((a,b)=>a+b,0)} durationInFrames={IRAN_MEDICINE_DURATIONS[index]}><Scene item={item} index={index} duration={IRAN_MEDICINE_DURATIONS[index]}/></Sequence>)}
</AbsoluteFill>;
