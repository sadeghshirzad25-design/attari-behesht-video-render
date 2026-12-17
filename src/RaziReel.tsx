import React from "react";
import {AbsoluteFill,Audio,OffthreadVideo,Sequence,staticFile,interpolate,spring,useCurrentFrame,useVideoConfig,Img} from "remotion";
import {RAZI_DURATIONS} from "./razi-timing";

const scenes=[
 {file:"razi-manuscript.mp4",voice:"razi-voice-01.mp3",tag:"یک دقیقه با حکیم",title:"آیا خواندن کتاب کافی است؟",sub:"پزشکی که فقط به نوشته‌های پیشینیان بسنده نمی‌کرد."},
 {file:"razi-historical-corridor.mp4",voice:"razi-voice-02.mp3",tag:"محمد زکریای رازی",title:"مشاهده؛ فراتر از نقل",sub:"آثار گذشتگان را می‌خواند و تجربه‌های خود را نیز ثبت می‌کرد."},
 {file:"razi-apothecary.mp4",voice:"razi-voice-03.mp3",tag:"الحاوی",title:"یادداشت‌هایی که گردآوری شد",sub:"مجموعه‌ای از نقل‌های پزشکی، تجربه‌های بالینی و گزارش‌های درمانی."},
 {file:"razi-pen-writing.mp4",voice:"razi-voice-04.mp3",tag:"روش کار",title:"مشاهده • ثبت • مقایسه",sub:"تجربه بیمار در کنار دیدگاه پزشکان پیشین قرار می‌گرفت."},
 {file:null,voice:"razi-voice-05.mp3",tag:"درس ماندگار رازی",title:"باید دید و سنجید",sub:"دانستن، پایان راه نیست."}
];
const gold="#D8B66A",ivory="#F5F0E5",deep="#08150E";
const Scene:React.FC<{item:typeof scenes[number];index:number;duration:number}>=({item,index,duration})=>{
 const frame=useCurrentFrame(),{fps}=useVideoConfig(),end=duration-1;
 const enter=spring({frame,fps,config:{damping:20,stiffness:78,mass:.9}});
 const fade=interpolate(frame,[0,16,end-12,end],[0,1,1,0],{extrapolateLeft:"clamp",extrapolateRight:"clamp"});
 const zoom=interpolate(frame,[0,end],[1.10,1.015],{extrapolateRight:"clamp"});
 const rise=interpolate(enter,[0,1],[58,0]);
 const progress=interpolate(frame,[0,end],[0,300],{extrapolateRight:"clamp"});
 return <AbsoluteFill style={{background:deep}}>
  {item.file?<OffthreadVideo src={staticFile("assets/"+item.file)} muted style={{width:"100%",height:"100%",objectFit:"cover",transform:"scale("+zoom+")"}}/>:<>
   <AbsoluteFill style={{background:"radial-gradient(ellipse at 50% 38%,#26392B 0%,#101D15 48%,#06100B 100%)"}}/>
   <div style={{position:"absolute",inset:0,opacity:.12,backgroundImage:"repeating-linear-gradient(0deg,transparent 0px,transparent 5px,rgba(216,182,106,.18) 6px)"}}/>
   <div style={{position:"absolute",top:235,left:0,right:0,display:"flex",justifyContent:"center",opacity:fade,transform:"scale("+interpolate(enter,[0,1],[.82,1])+")"}}><Img src={staticFile("assets/logo.webp")} style={{width:270,height:270,objectFit:"contain",filter:"drop-shadow(0 10px 38px rgba(0,0,0,.6))"}}/></div>
  </>}
  <AbsoluteFill style={{background:item.file?"linear-gradient(180deg,rgba(5,14,9,.10) 0%,rgba(5,14,9,.06) 34%,rgba(5,14,9,.30) 54%,rgba(4,12,8,.94) 100%)":"linear-gradient(180deg,rgba(5,14,9,.02),rgba(4,12,8,.65))"}}/>
  <div style={{position:"absolute",top:0,left:0,right:0,height:7,background:"linear-gradient(90deg,transparent,"+gold+",transparent)"}}/>
  {/* Keep the small watermark on story scenes; the end card has its own large centered logo. */}
  {index!==4&&<div style={{position:"absolute",top:42,right:54,width:116,height:116,display:"flex",alignItems:"center",justifyContent:"center",opacity:fade,zIndex:10}}>
   <Img src={staticFile("assets/logo.webp")} style={{width:"100%",height:"100%",objectFit:"contain",filter:"drop-shadow(0 3px 14px rgba(0,0,0,.78))"}}/>
  </div>}
  <div style={{position:"absolute",left:82,right:82,bottom:index===4?390:330,opacity:fade,transform:"translateY("+rise+"px)",direction:"rtl",textAlign:"right",fontFamily:'"Noto Naskh Arabic","Noto Sans Arabic",sans-serif'}}>
   <div style={{fontSize:25,color:gold,fontWeight:800,letterSpacing:.2,marginBottom:18}}>{item.tag}</div>
   <div style={{fontSize:index===0?78:84,lineHeight:1.55,fontWeight:900,color:ivory,textShadow:"0 6px 30px rgba(0,0,0,.72)"}}>{item.title}</div>
   <div style={{marginTop:18,fontSize:34,lineHeight:1.9,color:"#FFF9EE",fontWeight:600,textShadow:"0 3px 20px rgba(0,0,0,.8)"}}>{item.sub}</div>
   <div style={{height:3,width:progress,marginTop:26,marginLeft:"auto",background:gold,boxShadow:"0 0 22px rgba(216,182,106,.45)"}}/>
  </div>
  <div style={{position:"absolute",bottom:110,left:76,right:76,display:"flex",justifyContent:"space-between",color:ivory,fontSize:20,direction:"rtl",fontFamily:'"Noto Naskh Arabic","Noto Sans Arabic",sans-serif',opacity:fade}}>
   <span>عطاری بهشت</span><span style={{direction:"ltr",fontFamily:"Arial"}}>@attaribehesht.ir</span>
  </div>
  <Audio src={staticFile("assets/"+item.voice)} volume={1}/>
 </AbsoluteFill>;
};
export const RaziReel:React.FC=()=> <AbsoluteFill style={{background:deep}}>
 {scenes.map((item,index)=><Sequence key={item.voice} from={RAZI_DURATIONS.slice(0,index).reduce((a,b)=>a+b,0)} durationInFrames={RAZI_DURATIONS[index]}><Scene item={item} index={index} duration={RAZI_DURATIONS[index]}/></Sequence>)}
</AbsoluteFill>;
