import React from "react";
import {AbsoluteFill,Audio,Img,OffthreadVideo,Sequence,staticFile,interpolate,spring,useCurrentFrame,useVideoConfig} from "remotion";
import {SLEEP_WAKE_DURATIONS} from "./sleep-wakefulness-timing";

const gold="#D8B66A",ivory="#F5F0E5",deep="#07111B",mint="#B7C9B1";
const scenes=[
 {file:"sleep-bedroom-night.mp4",voice:"sleep-wake-voice-01.mp3",tag:"یک پرسش آشنا",title:"چرا با وجود خوابیدن، باز هم خسته‌ایم؟",sub:"شاید وقت آن رسیده کیفیت خوابمان را جدی‌تر ببینیم."},
 {file:"sleep-serene-bedroom.mp4",voice:"sleep-wake-voice-02.mp3",tag:"نگاه حکمای ایرانی",title:"خواب و بیداری؛ تعادل مهم است",sub:"ابن‌سینا در قانون از اعتدال خواب و بیداری سخن می‌گوید."},
 {file:"sleep-phone-alarm.mp4",voice:"sleep-wake-voice-03.mp3",tag:"دانش امروز",title:"بیشتر بزرگسالان به ۷ ساعت یا بیشتر نیاز دارند",sub:"خواب کافی و باکیفیت، بخشی از مراقبت روزانه از سلامت است."},
 {file:"sleep-turning-off-alarm.mp4",voice:"sleep-wake-voice-04.mp3",tag:"یک تغییر کوچک",title:"۳۰ دقیقه پیش از خواب، صفحه‌نمایش را کنار بگذار",sub:"به ذهن فرصت بده آرام شود؛ نور صفحه را به لحظه آخر شب نبر."},
 {file:"sleep-morning-light.mp4",voice:"sleep-wake-voice-05.mp3",tag:"ریتم منظم",title:"ساعت خواب و بیداری را منظم کن",sub:"اتاق آرام، تاریک و خنک؛ کافئین کمتر در ساعات پایانی روز."},
 {file:"sleep-awakening-room.mp4",voice:"sleep-wake-voice-06.mp3",tag:"همراه سبک زندگی سالم",title:"خواب بهتر، از عادت‌های کوچک شروع می‌شود",sub:"عطاری بهشت · پیشگیری راحت‌تر از درمان است"}
] as const;

const Scene:React.FC<{item:typeof scenes[number];index:number;duration:number}>=({item,index,duration})=>{
 const frame=useCurrentFrame(),{fps}=useVideoConfig(),end=duration-1;
 const enter=spring({frame:Math.max(0,frame-5),fps,config:{damping:18,stiffness:78,mass:.8}});
 const fade=interpolate(frame,[0,12,end-12,end],[0,1,1,0],{extrapolateLeft:"clamp",extrapolateRight:"clamp"});
 const zoom=interpolate(frame,[0,end],[1.12,1.015],{extrapolateRight:"clamp"});
 const drift=interpolate(frame,[0,end],[index%2===0?-20:20,index%2===0?20:-20],{extrapolateRight:"clamp"});
 const lift=interpolate(enter,[0,1],[45,0]);
 const progress=interpolate(frame,[0,end],[0,330],{extrapolateRight:"clamp"});
 return <AbsoluteFill style={{background:deep,overflow:"hidden"}}>
  {index===5?<AbsoluteFill style={{background:"radial-gradient(ellipse at 50% 36%,#35483A 0%,#15271E 48%,#07110B 100%)"}}>
    {[0,1,2].map(i=><div key={i} style={{position:"absolute",inset:130+i*65,border:"1px solid rgba(216,182,106,"+(.3-i*.06)+")",borderRadius:"50%",transform:"scale("+(1+Math.sin(frame/18+i)*.025)+")"}}/>)}
    <Img src={staticFile("assets/logo.webp")} style={{position:"absolute",top:260,left:375,width:330,height:330,objectFit:"contain",filter:"drop-shadow(0 18px 45px rgba(0,0,0,.5))"}}/>
   </AbsoluteFill>:
   <OffthreadVideo src={staticFile("assets/"+item.file)} muted startFrom={0} style={{width:"100%",height:"100%",objectFit:"cover",opacity:interpolate(frame,[0,12],[0,1],{extrapolateRight:"clamp"}),transform:"translateX("+drift+"px) scale("+zoom+")",filter:"saturate(1.04) contrast(1.07)"}}/>}
  <AbsoluteFill style={{background:"linear-gradient(180deg,rgba(3,9,17,.36) 0%,rgba(3,9,17,.06) 38%,rgba(3,9,17,.20) 55%,rgba(3,9,17,.92) 100%)"}}/>
  {index===2&&<div style={{position:"absolute",top:300,left:70,right:70,height:270,display:"flex",alignItems:"center",justifyContent:"center",gap:22,opacity:fade}}>
    <div style={{width:235,height:235,borderRadius:"50%",border:"1px solid rgba(216,182,106,.75)",display:"flex",alignItems:"center",justifyContent:"center",background:"rgba(6,20,25,.55)",boxShadow:"0 0 70px rgba(216,182,106,.12)"}}>
      <div style={{textAlign:"center",fontFamily:"Noto Naskh Arabic, sans-serif",direction:"rtl"}}><div style={{fontSize:26,color:ivory}}>بزرگسالان ۱۸ تا ۶۰ سال</div><div style={{fontSize:82,fontWeight:900,color:gold,lineHeight:1.2}}>۷+</div><div style={{fontSize:24,color:ivory}}>ساعت در شبانه‌روز</div></div>
    </div>
   </div>}
  {index===3&&<div style={{position:"absolute",top:330,left:130,right:130,display:"flex",justifyContent:"center",opacity:fade}}>
    <div style={{border:"1px solid rgba(216,182,106,.55)",borderRadius:28,background:"rgba(5,16,23,.68)",padding:"28px 42px",fontFamily:"Noto Naskh Arabic, sans-serif",direction:"rtl",textAlign:"center",boxShadow:"0 20px 60px rgba(0,0,0,.3)"}}>
      <div style={{fontSize:76,color:gold,fontWeight:900,lineHeight:1.1}}>۳۰ دقیقه</div><div style={{fontSize:27,color:ivory,marginTop:10}}>بدون صفحه‌نمایش پیش از خواب</div>
    </div>
   </div>}
  {index!==5&&<div style={{position:"absolute",top:58,left:68,right:68,display:"flex",justifyContent:"space-between",alignItems:"center",opacity:fade}}>
   <div style={{fontSize:19,color:"rgba(245,240,229,.9)",fontWeight:800,direction:"rtl",fontFamily:"Noto Naskh Arabic, sans-serif"}}>یک دقیقه با عطاری بهشت</div>
   <Img src={staticFile("assets/logo.webp")} style={{width:94,height:94,objectFit:"contain",filter:"drop-shadow(0 8px 22px rgba(0,0,0,.55))"}}/>
  </div>}
  <div style={{position:"absolute",left:72,right:72,bottom:275,textAlign:"right",direction:"rtl",opacity:fade,transform:"translateY("+lift+"px)",fontFamily:"Noto Naskh Arabic, sans-serif"}}>
   <div style={{display:"inline-flex",alignItems:"center",gap:12,color:gold,fontSize:23,fontWeight:900,marginBottom:18}}><span style={{width:32,height:2,background:gold}}/>{item.tag}</div>
   <div style={{fontSize:index===0?65:index===5?59:65,lineHeight:1.55,color:ivory,fontWeight:900,textShadow:"0 7px 28px rgba(0,0,0,.82)"}}>{item.title}</div>
   <div style={{fontSize:28,lineHeight:1.8,color:"#FFF9EE",fontWeight:600,marginTop:14,maxWidth:930,textShadow:"0 4px 20px rgba(0,0,0,.8)"}}>{item.sub}</div>
   <div style={{height:3,width:progress,background:"linear-gradient(90deg,rgba(216,182,106,.2),"+gold+")",marginTop:24,marginLeft:"auto",boxShadow:"0 0 18px rgba(216,182,106,.3)"}}/>
  </div>
  <div style={{position:"absolute",bottom:102,left:72,right:72,display:"flex",justifyContent:"space-between",alignItems:"center",color:"rgba(245,240,229,.94)",fontSize:18,direction:"rtl",fontFamily:"Noto Naskh Arabic, sans-serif",opacity:fade}}>
   <span>فسا · عطاری بهشت</span><span style={{direction:"ltr",fontFamily:"Arial,sans-serif",unicodeBidi:"isolate"}}>@attaribehesht.ir</span>
  </div>
  <div style={{position:"absolute",top:0,left:0,right:0,height:6,background:"linear-gradient(90deg,transparent,"+gold+",transparent)"}}/>
  <Audio src={staticFile("assets/"+item.voice)} volume={1}/>
 </AbsoluteFill>;
};
export const SleepWakefulnessReel:React.FC=()=> <AbsoluteFill style={{background:deep}}>
 {scenes.map((item,index)=><Sequence key={item.voice} from={SLEEP_WAKE_DURATIONS.slice(0,index).reduce((a,b)=>a+b,0)} durationInFrames={SLEEP_WAKE_DURATIONS[index]}>
  <Scene item={item} index={index} duration={SLEEP_WAKE_DURATIONS[index]}/>
 </Sequence>)}
</AbsoluteFill>;
