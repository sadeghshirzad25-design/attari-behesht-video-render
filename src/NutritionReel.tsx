import React from "react";
import {AbsoluteFill,Audio,Img,OffthreadVideo,Sequence,staticFile,interpolate,useCurrentFrame,useVideoConfig} from "remotion";
import {NUTRITION_DURATIONS} from "./nutrition-timing";
const gold="#D8B66A",ivory="#F5F0E5",deep="#07130D";
const scenes=[
{file:"nutrition-food-prep.mp4",voice:"nutrition-voice-01.mp3",tag:"یک سؤال مهم",title:"هر غذایی، انتخاب سالمی نیست",sub:"هر روز غذا می‌خوریم؛ اما آیا هر چیزی به بدن ما کمک می‌کند؟"},
{file:"nutrition-manuscript.mp4",voice:"nutrition-voice-02.mp3",tag:"نگاه تاریخی",title:"تغذیه در نگاه ابن‌سینا",sub:"در کتاب قانون، تدبیر خوراک بخشی از مراقبت از تندرستی است."},
{file:"nutrition-grains.mp4",voice:"nutrition-voice-03.mp3",tag:"دانش تغذیه امروز",title:"تنوع، تعادل، اعتدال",sub:"چهار اصل مهم: کفایت، تعادل، اعتدال و تنوع غذایی."},
{file:"nutrition-legumes.mp4",voice:"nutrition-voice-04.mp3",tag:"انتخاب هوشمندانه",title:"حبوبات و غلات کامل",sub:"عدس، لوبیا، نخود، سبزیجات، میوه‌ها و غلات کامل را در الگوی غذایی متنوع بگنجانیم."},
{file:"nutrition-cooking.mp4",voice:"nutrition-voice-05.mp3",tag:"یک تغییر کاربردی",title:"از یک تغییر کوچک شروع کن",sub:"سهم سبزیجات و حبوبات را بیشتر و نمک و قند افزوده را کمتر کنیم."},
{file:"nutrition-finish.mp4",voice:"nutrition-voice-06.mp3",tag:"همراه سبک زندگی سالم",title:"عطاری بهشت",sub:"سلامتی از انتخاب‌های روزانه آغاز می‌شود."}
] as const;
const Scene:React.FC<{item:typeof scenes[number];index:number;duration:number}>=({item,index,duration})=>{
 const frame=useCurrentFrame(),{fps}=useVideoConfig(),end=duration-1;
 const fade=interpolate(frame,[0,14,end-12,end],[0,1,1,0],{extrapolateLeft:"clamp",extrapolateRight:"clamp"});
 const zoom=interpolate(frame,[0,end],[1.1,1.015],{extrapolateRight:"clamp"});
 return <AbsoluteFill style={{background:deep,overflow:"hidden"}}>
 <OffthreadVideo src={staticFile("assets/"+item.file)} muted style={{width:"100%",height:"100%",objectFit:"cover",opacity:fade,transform:"scale("+zoom+")",filter:"saturate(1.08) contrast(1.06)"}}/>
 <AbsoluteFill style={{background:"linear-gradient(180deg,rgba(3,10,7,.25),rgba(3,10,7,.05) 36%,rgba(3,10,7,.88) 100%)"}}/>
 <div style={{position:"absolute",top:54,left:62,right:62,display:"flex",justifyContent:"space-between",alignItems:"center",opacity:fade}}>
 <div style={{fontSize:20,color:ivory,fontWeight:800,direction:"rtl",fontFamily:"Noto Naskh Arabic, sans-serif"}}>یک دقیقه با عطاری بهشت فسا</div>
 <Img src={staticFile("assets/logo.webp")} style={{width:100,height:100,objectFit:"contain"}}/></div>
 <div style={{position:"absolute",left:70,right:70,bottom:280,textAlign:"right",direction:"rtl",opacity:fade,fontFamily:"Noto Naskh Arabic, sans-serif"}}>
 <div style={{color:gold,fontSize:24,fontWeight:900,marginBottom:18}}>{item.tag}</div>
 <div style={{fontSize:index===0?67:70,lineHeight:1.5,color:ivory,fontWeight:900,textShadow:"0 7px 28px rgba(0,0,0,.8)"}}>{item.title}</div>
 <div style={{fontSize:29,lineHeight:1.85,color:"#FFF9EE",fontWeight:600,marginTop:18,textShadow:"0 4px 20px rgba(0,0,0,.8)"}}>{item.sub}</div>
 <div style={{height:3,width:interpolate(frame,[0,end],[0,330],{extrapolateRight:"clamp"}),background:gold,marginTop:24,marginLeft:"auto"}}/>
 </div>
 <div style={{position:"absolute",bottom:100,left:70,right:70,display:"flex",justifyContent:"space-between",color:ivory,fontSize:18,direction:"rtl",fontFamily:"Noto Naskh Arabic, sans-serif"}}>
 <span style={{fontSize:25,fontWeight:900,textShadow:"0 3px 14px rgba(0,0,0,.9)"}}>عطاری بهشت فسا</span><span style={{direction:"ltr",fontSize:25,fontWeight:900,fontFamily:"Arial,sans-serif",textShadow:"0 3px 14px rgba(0,0,0,.9)"}}>@attaribehesht.ir</span></div>
 <Audio src={staticFile("assets/"+item.voice)} volume={1}/>
 </AbsoluteFill>
};
export const NutritionReel:React.FC=()=> <AbsoluteFill style={{background:deep}}>
 {scenes.map((item,index)=><Sequence key={item.voice} from={NUTRITION_DURATIONS.slice(0,index).reduce((a,b)=>a+b,0)} durationInFrames={NUTRITION_DURATIONS[index]}>
 <Scene item={item} index={index} duration={NUTRITION_DURATIONS[index]}/>
 </Sequence>)}
</AbsoluteFill>;
