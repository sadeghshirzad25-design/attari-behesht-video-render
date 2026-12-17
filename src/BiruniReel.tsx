import React from "react";
import {AbsoluteFill,Audio,OffthreadVideo,Sequence,staticFile,interpolate,spring,useCurrentFrame,useVideoConfig,Img} from "remotion";
import {BIRUNI_DURATIONS} from "./biruni-timing";
const scenes=[
 {file:"biruni-herbs-handling.mp4",voice:"biruni-voice-1.mp3",tag:"سؤال البداية",title:"یک گیاه؛ چند نام؟",sub:"چالش شناخت درست داروهای گیاهی"},
 {file:"biruni-herbs-stilllife.mp4",voice:"biruni-voice-2.mp3",tag:"ابوریحان بیرونی",title:"دانشمندی فراتر از مرزها",sub:"کنجکاوی، زبان‌شناسی و مشاهده"},
 {file:"biruni-herbs-grinding.mp4",voice:"biruni-voice-3.mp3",tag:"الصیدنه فی الطب",title:"ثبت نام داروها",sub:"فارسی، عربی، یونانی و سریانی"},
 {file:"biruni-herbs-crushing.mp4",voice:"biruni-voice-4.mp3",tag:"دانش داروشناسی",title:"فراتر از یک فهرست",sub:"شناخت مواد دارویی و گزارش ویژگی‌ها"},
 {file:"biruni-herbs-handling.mp4",voice:"biruni-voice-5.mp3",tag:"عطاری بهشت",title:"شناخت دقیق؛ انتخاب آگاهانه",sub:"نام محلی کافی نیست؛ شناسایی علمی مهم است"}
];
const gold="#D8B66A",ivory="#F5F0E5",deep="#08150E";
const Scene:React.FC<{item:typeof scenes[number];index:number;duration:number}>=({item,index,duration})=>{
 const frame=useCurrentFrame(),{fps}=useVideoConfig(),end=duration-1;
 const fade=interpolate(frame,[0,15,end-12,end],[0,1,1,0],{extrapolateLeft:"clamp",extrapolateRight:"clamp"});
 const rise=interpolate(spring({frame,fps,config:{damping:20,stiffness:78,mass:.9}}),[0,1],[46,0]);
 const zoom=interpolate(frame,[0,end],[1.04,1.14],{extrapolateRight:"clamp"});
 return <AbsoluteFill style={{background:deep}}>
 <OffthreadVideo src={staticFile("assets/"+item.file)} muted style={{width:"100%",height:"100%",objectFit:"cover",transform:"scale("+zoom+")"}}/>
 <AbsoluteFill style={{background:"linear-gradient(180deg,rgba(3,12,8,.28),rgba(3,12,8,.12) 34%,rgba(3,12,8,.95) 100%)"}}/>
 <div style={{position:"absolute",top:52,right:56,width:132,height:132,opacity:fade}}><Img src={staticFile("assets/logo.webp")} style={{width:"100%",height:"100%",objectFit:"contain"}}/></div>

 {index===2 && <div style={{position:"absolute",top:230,left:0,right:0,display:"flex",justifyContent:"center",opacity:fade,transform:"translateY("+interpolate(frame,[0,24],[28,0],{extrapolateRight:"clamp"})+"px)"}}><div style={{width:430,height:625,padding:13,background:"rgba(246,239,218,.96)",border:"1px solid "+gold,borderRadius:8,boxShadow:"0 24px 70px rgba(0,0,0,.62)",transform:"rotate(-2deg)"}}><Img src={staticFile("assets/biruni-saydana-cover.jpg")} style={{width:"100%",height:"100%",objectFit:"contain"}}/></div></div>}
 <div style={{position:"absolute",left:72,right:72,bottom:350,textAlign:"right",direction:"rtl",opacity:fade,transform:"translateY("+rise+"px)",fontFamily:'"Noto Naskh Arabic","Noto Sans Arabic",sans-serif'}}>
 <div style={{fontSize:27,color:gold,fontWeight:800,marginBottom:18}}>{item.tag}</div>
 <div style={{fontSize:index===4?61:70,lineHeight:1.5,color:ivory,fontWeight:900,textShadow:"0 5px 26px rgba(0,0,0,.8)"}}>{item.title}</div>
 <div style={{fontSize:33,lineHeight:1.8,color:"#FFF9EE",marginTop:18,fontWeight:600}}>{item.sub}</div>
 <div style={{height:4,background:gold,width:interpolate(frame,[0,end],[8,320]),marginTop:24,marginLeft:"auto"}}/>
 </div>
 <div style={{position:"absolute",bottom:106,left:70,right:70,display:"flex",justifyContent:"space-between",color:ivory,fontSize:20,direction:"rtl"}}><span>عطاری بهشت</span><span style={{fontFamily:"Arial",direction:"ltr"}}>@attaribehesht.ir</span></div>
 <Audio src={staticFile("assets/"+item.voice)} volume={1}/>
 </AbsoluteFill>
};
export const BiruniReel:React.FC=()=> <AbsoluteFill style={{background:deep}}>
 {scenes.map((item,index)=><Sequence key={item.voice} from={BIRUNI_DURATIONS.slice(0,index).reduce((a,b)=>a+b,0)} durationInFrames={BIRUNI_DURATIONS[index]}><Scene item={item} index={index} duration={BIRUNI_DURATIONS[index]}/></Sequence>)}
 </AbsoluteFill>;
