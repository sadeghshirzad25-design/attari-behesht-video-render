import React from "react";
import {AbsoluteFill,Audio,OffthreadVideo,Sequence,staticFile,interpolate,spring,useCurrentFrame,useVideoConfig} from "remotion";
const clips=[
{file:"pexels-7234465.mp4",kicker:"طبیعت، با جزئیات",title:"سلامتی از دل طبیعت",sub:"هر انتخاب خوب، با شناخت آغاز می‌شود."},
{file:"pexels-7525923.mp4",kicker:"دانشِ پیش از مصرف",title:"گیاه را بشناسیم",sub:"کیفیت، روش آماده‌سازی و مقدار مصرف مهم‌اند."},
{file:"pexels-6095594.mp4",kicker:"آیین آرامِ دم‌آوری",title:"از گیاه تا دمنوش",sub:"جزئیات کوچک، تجربه‌ای متفاوت می‌سازند."},
{file:"pexels-5480206.mp4",kicker:"انتخاب آگاهانه",title:"با حوصله انتخاب کنید",sub:"نیاز بدن و شرایط هر فرد یکسان نیست."},
{file:"pexels-5480208.mp4",kicker:"میراث طبیعت",title:"ساده، اصیل، آگاهانه",sub:"طبیعت الهام‌بخش است؛ شناخت، راهنمای ماست."},
{file:"pexels-5480231.mp4",kicker:"همراه شما در فسا",title:"عطاری بهشت",sub:"برای انتخابی آگاهانه‌تر، کنار شماییم."}
];
const gold="#D8B66A",ivory="#F5F0E5";
const rtl={fontFamily:'"Noto Naskh Arabic", "Noto Sans Arabic", sans-serif',direction:"rtl" as const,textAlign:"right" as const};
const Scene:React.FC<{item:typeof clips[number];index:number}>=({item,index})=>{
 const frame=useCurrentFrame(),{fps}=useVideoConfig();
 const enter=spring({frame,fps,config:{damping:18,stiffness:95,mass:.8}});
 const opacity=interpolate(frame,[0,10,76,90],[0,1,1,0],{extrapolateLeft:"clamp",extrapolateRight:"clamp"});
 const lift=interpolate(enter,[0,1],[58,0]);
 const zoom=interpolate(frame,[0,90],[1.09,1]);
 return <AbsoluteFill>
  <OffthreadVideo src={staticFile("assets/"+item.file)} muted startFrom={0} style={{width:"100%",height:"100%",objectFit:"cover",transform:"scale("+zoom+")"}}/>
  <AbsoluteFill style={{background:"linear-gradient(180deg,rgba(7,18,12,.48),rgba(7,18,12,.04) 36%,rgba(5,14,9,.18) 54%,rgba(4,13,8,.91))"}}/>
  <AbsoluteFill style={{background:"linear-gradient(110deg,rgba(11,28,19,.24),transparent 58%,rgba(10,20,14,.18))"}}/>
  <div style={{position:"absolute",top:112,left:84,right:84,display:"flex",alignItems:"center",justifyContent:"space-between",color:ivory,...rtl}}>
   <div style={{fontSize:24,fontWeight:800}}>عطاری بهشت</div>
   <div style={{display:"flex",gap:12,alignItems:"center",fontSize:17,opacity:.9,direction:"ltr"}}><span>FIELD NOTES</span><span style={{width:34,height:1,background:gold}}/><span>0{index+1}/06</span></div>
  </div>
  <div style={{position:"absolute",top:202,left:84,right:84,height:1,background:"rgba(245,240,229,.36)"}}/>
  <div style={{position:"absolute",top:230,left:84,right:84,display:"flex",justifyContent:"flex-end",opacity,...rtl}}>
   <span style={{borderRight:"3px solid "+gold,paddingRight:15,color:ivory,fontSize:21,fontWeight:700}}>{item.kicker}</span>
  </div>
  <div style={{position:"absolute",left:84,right:84,bottom:260,opacity,transform:"translateY("+lift+"px)",...rtl}}>
   {index===5&&<div style={{width:74,height:4,background:gold,marginBottom:26,marginLeft:"auto"}}/>}
   <div style={{fontSize:index===5?92:76,lineHeight:1.35,fontWeight:900,color:ivory,textShadow:"0 5px 28px rgba(0,0,0,.36)",maxWidth:900}}>{item.title}</div>
   <div style={{marginTop:22,fontSize:31,lineHeight:1.8,color:"rgba(250,246,236,.94)",fontWeight:500,maxWidth:850}}>{item.sub}</div>
   <div style={{marginTop:34,width:interpolate(frame,[0,42,90],[0,210,270],{extrapolateLeft:"clamp",extrapolateRight:"clamp"}),height:2,background:gold}}/>
  </div>
  <div style={{position:"absolute",bottom:104,left:84,right:84,display:"flex",justifyContent:"space-between",alignItems:"center",color:"rgba(245,240,229,.82)",fontSize:17,...rtl}}>
   <span>فسا · بلوار صاحب‌الزمان</span><span style={{direction:"ltr",fontFamily:"Arial,sans-serif",letterSpacing:2}}>ATTARI BEHESHT</span>
  </div>
  <div style={{position:"absolute",top:280,right:34,bottom:280,width:1,background:"rgba(216,182,106,.55)"}}/>
  <div style={{position:"absolute",top:280,right:25,width:19,height:19,borderRadius:20,border:"1px solid "+gold,background:"rgba(216,182,106,.15)"}}/>
  <div style={{position:"absolute",bottom:280,right:25,width:19,height:19,borderRadius:20,border:"1px solid "+gold,background:"rgba(216,182,106,.15)"}}/>
  <div style={{position:"absolute",top:0,left:0,right:0,height:9,background:"linear-gradient(90deg,transparent,"+gold+",transparent)",opacity:.9}}/>
 </AbsoluteFill>;
};
export const AttariReel:React.FC=()=> <AbsoluteFill style={{background:"#0A1710"}}>
 {clips.map((item,index)=><Sequence key={item.file} from={index*90} durationInFrames={90}><Scene item={item} index={index}/></Sequence>)}
 <Audio src={staticFile("assets/voiceover.mp3")} volume={1}/>
</AbsoluteFill>;
