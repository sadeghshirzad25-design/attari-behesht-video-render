import React from "react";
import {AbsoluteFill,Audio,OffthreadVideo,Sequence,staticFile,interpolate,spring,useCurrentFrame,useVideoConfig,Img} from "remotion";

const scenes=[
 {file:"razi-manuscript.mp4",tag:"یک دقیقه با حکیم",title:"آیا خواندن کتاب کافی است؟",sub:"پزشکی که فقط به نوشته‌های پیشینیان بسنده نمی‌کرد."},
 {file:"razi-writing-desk.mp4",tag:"محمد زکریای رازی",title:"مشاهده؛ فراتر از نقل",sub:"آثار گذشتگان را می‌خواند و تجربه‌های خود را نیز ثبت می‌کرد."},
 {file:"razi-pen-writing.mp4",tag:"الحاوی",title:"یادداشت‌هایی که گردآوری شد",sub:"مجموعه‌ای از نقل‌های پزشکی، تجربه‌های بالینی و گزارش‌های درمانی."},
 {file:"razi-script-detail.mp4",tag:"روش کار",title:"مشاهده • ثبت • مقایسه",sub:"تجربه بیمار در کنار دیدگاه پزشکان پیشین قرار می‌گرفت."},
 {file:"razi-library.mp4",tag:"درس ماندگار رازی",title:"باید دید و سنجید",sub:"دانستن، پایان راه نیست؛ تجربه هم باید آموخته شود."}
];
const gold="#D8B66A",ivory="#F5F0E5",deep="#08150E";
const Scene:React.FC<{item:typeof scenes[number];index:number}>=({item,index})=>{
 const frame=useCurrentFrame(),{fps}=useVideoConfig();
 const enter=spring({frame,fps,config:{damping:20,stiffness:78,mass:.9}});
 const fade=interpolate(frame,[0,16,300,348],[0,1,1,0],{extrapolateLeft:"clamp",extrapolateRight:"clamp"});
 const zoom=interpolate(frame,[0,348],[1.10,1.015],{extrapolateRight:"clamp"});
 const rise=interpolate(enter,[0,1],[58,0]);
 const progress=interpolate(frame,[0,348],[0,300],{extrapolateRight:"clamp"});
 return <AbsoluteFill style={{background:deep}}>
  <OffthreadVideo src={staticFile("assets/"+item.file)} muted style={{width:"100%",height:"100%",objectFit:"cover",transform:"scale("+zoom+")"}}/>
  <AbsoluteFill style={{background:"linear-gradient(180deg,rgba(5,14,9,.10) 0%,rgba(5,14,9,.06) 34%,rgba(5,14,9,.30) 54%,rgba(4,12,8,.94) 100%)"}}/>
  <div style={{position:"absolute",top:0,left:0,right:0,height:7,background:"linear-gradient(90deg,transparent,"+gold+",transparent)"}}/>
  {index===4?<div style={{position:"absolute",top:100,left:0,right:0,display:"flex",justifyContent:"center"}}><Img src={staticFile("assets/logo.webp")} style={{width:138,height:138,objectFit:"contain",filter:"drop-shadow(0 8px 26px rgba(0,0,0,.5))"}}/></div>:null}
  <div style={{position:"absolute",left:82,right:82,bottom:330,opacity:fade,transform:"translateY("+rise+"px)",direction:"rtl",textAlign:"right",fontFamily:'"Noto Naskh Arabic","Noto Sans Arabic",sans-serif'}}>
   <div style={{fontSize:25,color:gold,fontWeight:800,letterSpacing:.2,marginBottom:18}}>{item.tag}</div>
   <div style={{fontSize:index===0?78:84,lineHeight:1.55,fontWeight:900,color:ivory,textShadow:"0 6px 30px rgba(0,0,0,.72)"}}>{item.title}</div>
   <div style={{marginTop:18,fontSize:34,lineHeight:1.9,color:"#FFF9EE",fontWeight:600,textShadow:"0 3px 20px rgba(0,0,0,.8)"}}>{item.sub}</div>
   <div style={{height:3,width:progress,marginTop:26,marginLeft:"auto",background:gold,boxShadow:"0 0 22px rgba(216,182,106,.45)"}}/>
  </div>
  <div style={{position:"absolute",bottom:110,left:76,right:76,display:"flex",justifyContent:"space-between",color:ivory,fontSize:20,direction:"rtl",fontFamily:'"Noto Naskh Arabic","Noto Sans Arabic",sans-serif',opacity:fade}}>
   <span>عطاری بهشت</span><span style={{direction:"ltr",fontFamily:"Arial"}}>@attaribehesht.ir</span>
  </div>
 </AbsoluteFill>;
};
export const RaziReel:React.FC=()=> <AbsoluteFill style={{background:deep}}>
 {scenes.map((item,index)=><Sequence key={item.file} from={index*348} durationInFrames={348}><Scene item={item} index={index}/></Sequence>)}
 <Audio src={staticFile("assets/razi-voice.mp3")} volume={1}/>
</AbsoluteFill>;
