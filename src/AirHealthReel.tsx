import React from "react";
import {AbsoluteFill,Audio,Img,OffthreadVideo,Sequence,staticFile,interpolate,spring,useCurrentFrame,useVideoConfig} from "remotion";
import {AIR_HEALTH_DURATIONS} from "./air-health-timing";

const gold="#D8B66A",ivory="#F5F0E5",deep="#07130D";
const scenes=[
 {file:"air-pollution-city.mp4",voice:"air-health-voice-01.mp3",tag:"یک سؤال مهم",title:"هوایی که نفس می‌کشیم، چقدر پاک است؟",sub:"گاهی آلودگی درست پشت پنجرهٔ ماست."},
 {file:"air-clean-interior-plants.mp4",voice:"air-health-voice-02.mp3",tag:"نگاه طب ایرانی",title:"هوا؛ یکی از ارکان ضروری تندرستی",sub:"در ستهٔ ضروریه، کیفیت هوا بخشی از تدبیر زندگی است."},
 {file:"air-opening-window.mp4",voice:"air-health-voice-03.mp3",tag:"تهویهٔ هوشمندانه",title:"پنجره را هوشمندانه باز کن",sub:"در روزهای آلوده یا پرگردوغبار، هوای بیرون می‌تواند کیفیت هوای خانه را بدتر کند."},
 {file:"air-ventilation-fan.mp4",voice:"air-health-voice-04.mp3",tag:"جریان هوای درست",title:"تهویه فقط باز کردن پنجره نیست",sub:"زمان مناسب و کیفیت هوای ورودی، هر دو اهمیت دارند."},
 {file:"air-cooking-steam.mp4",voice:"air-health-voice-05.mp3",tag:"یک عادت روزمره",title:"دود و بخار را در خانه نگه ندار",sub:"هنگام آشپزی از هود یا خروجی تهویه استفاده کن."},
 {file:"air-fresh-home-plants.mp4",voice:"air-health-voice-06.mp3",tag:"همراه سبک زندگی سالم",title:"عطاری بهشت",sub:"پیشگیری راحت‌تر از درمان است."}
] as const;

const Scene:React.FC<{item:typeof scenes[number];index:number;duration:number}>=({item,index,duration})=>{
 const frame=useCurrentFrame(),{fps}=useVideoConfig(),end=duration-1;
 const enter=spring({frame:Math.max(0,frame-5),fps,config:{damping:19,stiffness:82,mass:.82}});
 const fade=interpolate(frame,[0,14,end-12,end],[0,1,1,0],{extrapolateLeft:"clamp",extrapolateRight:"clamp"});
 const zoom=interpolate(frame,[0,end],[1.14,1.035],{extrapolateRight:"clamp"});
 const drift=interpolate(frame,[0,end],[index%2===0?-22:22,index%2===0?22:-22],{extrapolateRight:"clamp"});
 const sceneIn=interpolate(frame,[0,12],[0,1],{extrapolateRight:"clamp"});
 const lift=interpolate(enter,[0,1],[52,0]);
 const progress=interpolate(frame,[0,end],[0,330],{extrapolateRight:"clamp"});
 return <AbsoluteFill style={{background:deep,overflow:"hidden"}}>
  {item.file?<OffthreadVideo src={staticFile("assets/"+item.file)} muted startFrom={0}
   style={{width:"100%",height:"100%",objectFit:"cover",opacity:sceneIn,transform:"translateX("+drift+"px) scale("+zoom+")",filter:"saturate(1.08) contrast(1.06)"}}/>:
   <AbsoluteFill style={{background:"radial-gradient(ellipse at 50% 35%,#294632 0%,#102318 44%,#06100A 100%)"}}>
    <div style={{position:"absolute",inset:100,border:"1px solid rgba(216,182,106,.35)",borderRadius:"50%",transform:"scale("+(1+Math.sin(frame/18)*.025)+")",boxShadow:"0 0 90px rgba(216,182,106,.10)"}}/>
    <div style={{position:"absolute",inset:155,border:"1px solid rgba(216,182,106,.22)",borderRadius:"50%",transform:"scale("+(1+Math.sin(frame/18+1)*.025)+")"}}/>
    <div style={{position:"absolute",top:310,left:0,right:0,display:"flex",justifyContent:"center"}}>
     <Img src={staticFile("assets/logo.webp")} style={{width:300,height:300,objectFit:"contain",filter:"drop-shadow(0 18px 45px rgba(0,0,0,.5))"}}/>
    </div>
   </AbsoluteFill>}
  <AbsoluteFill style={{background:"linear-gradient(180deg,rgba(3,10,7,.28) 0%,rgba(3,10,7,.04) 34%,rgba(3,10,7,.22) 53%,rgba(3,10,7,.91) 100%)"}}/>
  <AbsoluteFill style={{pointerEvents:"none",opacity:fade}}>
   {index===0&&<div style={{position:"absolute",top:300,left:70,right:70,display:"flex",justifyContent:"center"}}>
    <div style={{padding:"22px 30px",border:"1px solid rgba(216,182,106,.62)",borderRadius:24,background:"rgba(7,19,13,.72)",backdropFilter:"blur(12px)",boxShadow:"0 24px 70px rgba(0,0,0,.32)",direction:"rtl",fontFamily:"Noto Naskh Arabic, sans-serif",color:ivory,textAlign:"center",transform:"translateY("+Math.sin(frame/12)*7+"px)"}}>
     <div style={{fontSize:19,color:gold,fontWeight:900}}>کیفیت هوای محیط</div><div style={{fontSize:34,fontWeight:900,marginTop:8}}>هر نفس، بخشی از زندگی</div>
     <div style={{display:"flex",justifyContent:"center",gap:9,marginTop:16}}>{[0,1,2,3,4,5,6].map(i=><span key={i} style={{width:22,height:7,borderRadius:8,background:i<5?"rgba(216,182,106,.85)":"rgba(245,240,229,.22)"}}/>)}</div>
    </div></div>}
   {index===1&&<div style={{position:"absolute",top:280,left:72,right:72,display:"flex",justifyContent:"center"}}>
    <div style={{width:520,padding:"24px 30px",border:"1px solid rgba(216,182,106,.55)",borderRadius:20,background:"linear-gradient(135deg,rgba(13,31,21,.82),rgba(7,17,12,.64))",boxShadow:"0 24px 70px rgba(0,0,0,.32)",textAlign:"center",direction:"rtl",fontFamily:"Noto Naskh Arabic, sans-serif"}}>
     <div style={{fontSize:20,color:gold,fontWeight:900}}>ستهٔ ضروریه</div><div style={{fontSize:31,color:ivory,fontWeight:900,marginTop:8}}>هوا · خوراک · حرکت · خواب</div>
     <div style={{height:2,width:180,margin:"18px auto 0",background:"linear-gradient(90deg,transparent,"+gold+",transparent)"}}/>
    </div></div>}
   {index===2&&<div style={{position:"absolute",top:280,left:90,right:90,height:130,display:"flex",alignItems:"center",justifyContent:"center",gap:18}}>
    <div style={{padding:"16px 24px",borderRadius:18,background:"rgba(91,37,26,.76)",border:"1px solid rgba(255,215,185,.48)",color:"#FFF2E8",fontSize:23,fontWeight:900,direction:"rtl"}}>هوای آلوده</div>
    <div style={{display:"flex",gap:7,alignItems:"center"}}>{[0,1,2,3].map(i=><div key={i} style={{width:24,height:3,background:gold,opacity:.8,transform:"translateX("+Math.sin(frame/6+i)*5+"px)"}}/>)}</div>
    <div style={{padding:"16px 24px",borderRadius:18,background:"rgba(8,24,16,.78)",border:"1px solid rgba(216,182,106,.55)",color:ivory,fontSize:23,fontWeight:900,direction:"rtl"}}>داخل خانه</div>
   </div>}
   {index===3&&<div style={{position:"absolute",top:270,left:85,right:85,height:170,border:"1px solid rgba(216,182,106,.38)",borderRadius:26,background:"rgba(7,19,13,.52)",display:"flex",alignItems:"center",justifyContent:"space-evenly",boxShadow:"0 20px 60px rgba(0,0,0,.25)"}}>
    {[0,1,2].map(i=><div key={i} style={{width:150,height:54,borderTop:"3px solid "+gold,borderRadius:"50%",transform:"rotate("+(-8+i*8)+"deg) translateX("+Math.sin(frame/7+i)*10+"px)",opacity:.8-i*.12,filter:"drop-shadow(0 0 10px rgba(216,182,106,.5))"}}/>)}
    <div style={{position:"absolute",bottom:18,color:ivory,fontSize:21,fontWeight:800,direction:"rtl",fontFamily:"Noto Naskh Arabic, sans-serif"}}>ورود و خروج هوای حساب‌شده</div>
   </div>}
   {index===4&&<div style={{position:"absolute",top:280,left:80,right:80,display:"flex",justifyContent:"center"}}>
    <div style={{padding:"20px 32px",borderRadius:20,border:"1px solid rgba(216,182,106,.55)",background:"rgba(7,19,13,.72)",display:"flex",alignItems:"center",gap:20,direction:"rtl",fontFamily:"Noto Naskh Arabic, sans-serif"}}>
     <div style={{width:58,height:58,borderRadius:"50%",border:"2px solid "+gold,display:"grid",placeItems:"center",color:gold,fontSize:30}}>↑</div>
     <div><div style={{fontSize:25,color:ivory,fontWeight:900}}>هود و خروجی تهویه</div><div style={{fontSize:18,color:"rgba(245,240,229,.8)",marginTop:5}}>دود را از فضای خانه خارج کن</div></div>
    </div></div>}
   {index===5&&<div style={{position:"absolute",top:300,left:0,right:0,display:"flex",justifyContent:"center",opacity:.98}}>
    <div style={{width:330,height:330,borderRadius:"50%",border:"1px solid rgba(216,182,106,.72)",background:"radial-gradient(circle,rgba(7,19,13,.82),rgba(7,19,13,.18))",display:"grid",placeItems:"center",boxShadow:"0 20px 70px rgba(0,0,0,.35),0 0 55px rgba(216,182,106,.13)"}}>
     <Img src={staticFile("assets/logo.webp")} style={{width:250,height:250,objectFit:"contain",filter:"drop-shadow(0 12px 28px rgba(0,0,0,.55))"}}/>
    </div>
   </div>}
  </AbsoluteFill>
  <div style={{position:"absolute",top:58,left:68,right:68,display:"flex",justifyContent:"space-between",alignItems:"center",opacity:fade}}>
   <div style={{fontSize:19,color:"rgba(245,240,229,.88)",fontWeight:800,direction:"rtl",fontFamily:"Noto Naskh Arabic, sans-serif"}}>یک دقیقه با عطاری بهشت</div>
   <Img src={staticFile("assets/logo.webp")} style={{width:94,height:94,objectFit:"contain",filter:"drop-shadow(0 8px 22px rgba(0,0,0,.55))"}}/>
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
