import React from "react";
import {AbsoluteFill,Audio,Img,OffthreadVideo,Sequence,staticFile,interpolate,spring,useCurrentFrame,useVideoConfig} from "remotion";
import {AIR_HEALTH_DURATIONS} from "./air-health-timing";
import {AirEditorialOverlay} from "./AirEditorialOverlay";

const gold="#D8B66A",ivory="#F5F0E5",deep="#07130D";
const scenes=[
 {file:"air-pollution-city.mp4",voice:"air-health-voice-01.mp3",tag:"یک سؤال مهم",title:"هوایی که نفس می‌کشیم، چقدر پاک است؟",sub:"گاهی آلودگی درست پشت پنجرهٔ ماست."},
 {file:"air-health-manuscript.mp4",voice:"air-health-voice-02.mp3",tag:"نگاه طب ایرانی",title:"هوا؛ یکی از ارکان ضروری تندرستی",sub:"در ستهٔ ضروریه، کیفیت هوا بخشی از تدبیر زندگی است."},
 {file:"air-polluted-window-view.mp4",voice:"air-health-voice-03.mp3",tag:"تهویهٔ هوشمندانه",title:"پیش از باز کردن پنجره، مکث کن",sub:"در روزهای آلوده یا پرگردوغبار، هوای بیرون می‌تواند کیفیت هوای خانه را بدتر کند."},
 {file:"air-fresh-window.mp4",voice:"air-health-voice-04.mp3",tag:"جریان هوای درست",title:"تهویه فقط باز کردن پنجره نیست",sub:"زمان مناسب و کیفیت هوای ورودی، هر دو اهمیت دارند."},
 {file:"air-cooking-steam.mp4",voice:"air-health-voice-05.mp3",tag:"یک عادت روزمره",title:"دود و بخار را در خانه نگه ندار",sub:"هنگام آشپزی از هود یا خروجی تهویه استفاده کن."},
 {file:"",voice:"air-health-voice-06.mp3",tag:"همراه سبک زندگی سالم",title:"عطاری بهشت",sub:"پیشگیری راحت‌تر از درمان است."}
] as const;

const Scene:React.FC<{item:typeof scenes[number];index:number;duration:number}>=({item,index,duration})=>{
 const frame=useCurrentFrame(),{fps}=useVideoConfig(),end=duration-1;
 const enter=spring({frame:Math.max(0,frame-5),fps,config:{damping:19,stiffness:82,mass:.82}});
 const fade=interpolate(frame,[0,14,end-12,end],[0,1,1,0],{extrapolateLeft:"clamp",extrapolateRight:"clamp"});
 const zoom=interpolate(frame,[0,end],[1.10,1.015],{extrapolateRight:"clamp"});
 const drift=interpolate(frame,[0,end],[index%2===0?-18:18,index%2===0?18:-18],{extrapolateRight:"clamp"});
 const sceneIn=interpolate(frame,[0,12],[0,1],{extrapolateRight:"clamp"});
 const lift=interpolate(enter,[0,1],[52,0]);
 const progress=interpolate(frame,[0,end],[0,330],{extrapolateRight:"clamp"});
 return <AbsoluteFill style={{background:deep,overflow:"hidden"}}>
  {item.file?<OffthreadVideo src={staticFile("assets/"+item.file)} muted startFrom={0}
   style={{width:"100%",height:"100%",objectFit:"cover",opacity:sceneIn,transform:"translateX("+drift+"px) scale("+zoom+")",filter:"saturate(1.10) contrast(1.08)"}}/>:
   <AbsoluteFill style={{background:"radial-gradient(ellipse at 50% 35%,#294632 0%,#102318 44%,#06100A 100%)"}}>
    <div style={{position:"absolute",inset:100,border:"1px solid rgba(216,182,106,.35)",borderRadius:"50%",transform:"scale("+(1+Math.sin(frame/18)*.025)+")",boxShadow:"0 0 90px rgba(216,182,106,.10)"}}/>
    <div style={{position:"absolute",inset:155,border:"1px solid rgba(216,182,106,.22)",borderRadius:"50%",transform:"scale("+(1+Math.sin(frame/18+1)*.025)+")"}}/>
    <div style={{position:"absolute",top:245,left:0,right:0,display:"flex",justifyContent:"center"}}>
     <Img src={staticFile("assets/logo.webp")} style={{width:330,height:330,objectFit:"contain",filter:"drop-shadow(0 18px 45px rgba(0,0,0,.5))"}}/>
    </div>
   </AbsoluteFill>}
  <AbsoluteFill style={{background:"linear-gradient(180deg,rgba(3,10,7,.28) 0%,rgba(3,10,7,.04) 34%,rgba(3,10,7,.22) 53%,rgba(3,10,7,.91) 100%)"}}/>
  <AirEditorialOverlay index={index} frame={frame} fps={fps}/>
  <div style={{position:"absolute",top:58,left:68,right:68,display:"flex",justifyContent:"space-between",alignItems:"center",opacity:fade}}>
   <div style={{fontSize:19,color:"rgba(245,240,229,.88)",fontWeight:800,direction:"rtl",fontFamily:"Noto Naskh Arabic, sans-serif"}}>یک دقیقه با عطاری بهشت</div>
   {index!==5&&<Img src={staticFile("assets/logo.webp")} style={{width:94,height:94,objectFit:"contain",filter:"drop-shadow(0 8px 22px rgba(0,0,0,.55))"}}/>}
  </div>
  <div style={{position:"absolute",left:72,right:72,bottom:275,textAlign:"right",direction:"rtl",opacity:fade,transform:"translateY("+lift+"px)",fontFamily:"Noto Naskh Arabic, sans-serif"}}>
   <div style={{display:"inline-flex",alignItems:"center",gap:12,color:gold,fontSize:23,fontWeight:900,marginBottom:18}}>
    <span style={{width:32,height:2,background:gold}}/>{item.tag}
   </div>
   <div style={{fontSize:index===0?66:index===5?65:70,lineHeight:1.52,color:ivory,fontWeight:900,textShadow:"0 7px 28px rgba(0,0,0,.78)"}}>{item.title}</div>
   <div style={{fontSize:29,lineHeight:1.85,color:"#FFF9EE",fontWeight:600,marginTop:16,maxWidth:930,textShadow:"0 4px 20px rgba(0,0,0,.8)"}}>{item.sub}</div>
   <div style={{height:3,width:progress,background:"linear-gradient(90deg,rgba(216,182,106,.2),"+gold+")",marginTop:25,marginLeft:"auto",boxShadow:"0 0 18px rgba(216,182,106,.3)"}}/>
  </div>
  <div style={{position:"absolute",bottom:102,left:72,right:72,display:"flex",justifyContent:"space-between",alignItems:"center",color:"rgba(245,240,229,.94)",fontSize:18,direction:"rtl",fontFamily:"Noto Naskh Arabic, sans-serif",opacity:fade}}>
   <span>فسا · عطاری بهشت</span><span style={{direction:"ltr",fontFamily:"Arial,sans-serif",unicodeBidi:"isolate"}}>@attaribehesht.ir</span>
  </div>
  <div style={{position:"absolute",top:0,left:0,right:0,height:6,background:"linear-gradient(90deg,transparent,"+gold+",transparent)"}}/>
  <Audio src={staticFile("assets/"+item.voice)} volume={1}/>
 </AbsoluteFill>;
};

export const AirHealthReel:React.FC=()=> <AbsoluteFill style={{background:deep}}>
 {scenes.map((item,index)=><Sequence key={item.voice} from={AIR_HEALTH_DURATIONS.slice(0,index).reduce((a,b)=>a+b,0)} durationInFrames={AIR_HEALTH_DURATIONS[index]}>
  <Scene item={item} index={index} duration={AIR_HEALTH_DURATIONS[index]}/>
 </Sequence>)}
</AbsoluteFill>;

// Production pass 3: distinct, topic-matched Pexels footage per narrated scene.

// Trigger render after fixing synchronized asset generation.
