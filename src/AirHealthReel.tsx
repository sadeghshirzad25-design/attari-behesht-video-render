import React from "react";
import {AbsoluteFill,Audio,Img,Sequence,staticFile,interpolate,spring,useCurrentFrame,useVideoConfig} from "remotion";
import {AIR_HEALTH_DURATIONS} from "./air-health-timing";

const gold="#D8B66A",cream="#F5F0E5",green="#0A1B12",mint="#B9D5B5";
const scenes=[
 {voice:"air-health-voice-01.mp3",tag:"یک سؤال ساده",title:"هوایی که نفس می‌کشیم، چقدر پاک است؟",sub:"کیفیت هوا، بخشی از مراقبت روزمره ماست.",kind:"window"},
 {voice:"air-health-voice-02.mp3",tag:"نگاه طب ایرانی",title:"هوا؛ یکی از شش رکن ضروری",sub:"در سنت پزشکی ایرانی، هوا در کنار خوراک، خواب و حرکت اهمیت دارد.",kind:"six"},
 {voice:"air-health-voice-03.mp3",tag:"دانش امروز",title:"هوای مانده را جابه‌جا کن",sub:"تهویه مناسب می‌تواند به کاهش تجمع آلاینده‌های داخل خانه کمک کند.",kind:"flow"},
 {voice:"air-health-voice-04.mp3",tag:"اما یک نکته مهم",title:"هر هوای بیرونی، هوای پاک نیست",sub:"اگر آلودگی یا گردوغبار بالاست، پنجره را بی‌محابا باز نکن.",kind:"haze"},
 {voice:"air-health-voice-05.mp3",tag:"سه عادت کوچک",title:"دود را کم کن؛ تهویه را جدی بگیر",sub:"دود سیگار را حذف کن، هنگام آشپزی هود را روشن کن و شرایط هوا را بسنج.",kind:"habits"},
 {voice:"air-health-voice-06.mp3",tag:"عطاری بهشت",title:"هوای پاک؛ انتخابی آگاهانه",sub:"پیشگیری راحت‌تر از درمان است.",kind:"brand"}
] as const;

const AirParticles:React.FC<{frame:number;count?:number;warm?:boolean}>=({frame,count=24,warm=false})=><>
 {Array.from({length:count},(_,i)=>{
   const x=((i*47+frame*(warm?1.45:2.2))%1120)-20;
   const y=280+((i*83+Math.sin(frame/18+i)*28)%1120);
   const r=2+(i%4)*1.35;
   return <div key={i} style={{position:"absolute",left:x,top:y,width:r,height:r,borderRadius:"50%",background:warm?"rgba(216,182,106,.72)":"rgba(190,222,202,.78)",boxShadow:"0 0 14px rgba(190,222,202,.45)",opacity:.22+(i%5)*.12}}/>;
 })}
</>;

const WindowVisual:React.FC<{frame:number;kind:string}>=({frame,kind})=>{
 const breeze=Math.sin(frame/15)*14;
 return <div style={{position:"absolute",left:90,right:90,top:300,height:760,perspective:1000}}>
  <div style={{position:"absolute",inset:0,borderRadius:38,background:"linear-gradient(135deg,rgba(236,242,223,.17),rgba(39,86,61,.1))",border:"2px solid rgba(216,182,106,.58)",boxShadow:"0 35px 100px rgba(0,0,0,.45),inset 0 0 55px rgba(225,238,213,.12)",transform:"rotateY(-7deg) rotateX(2deg)"}}>
   <div style={{position:"absolute",inset:18,borderRadius:24,background:kind==="haze"?"linear-gradient(150deg,#777D70,#B6A98B 58%,#657564)":"linear-gradient(150deg,#9EC9B0,#D4D9B2 48%,#557A55)",overflow:"hidden"}}>
    <div style={{position:"absolute",left:"8%",right:"8%",bottom:0,height:"38%",background:"linear-gradient(0deg,#243D2D,#4D7351)",clipPath:"polygon(0 100%,0 55%,18% 30%,33% 55%,52% 10%,68% 52%,84% 25%,100% 57%,100% 100%)"}}/>
    {kind!=="haze"&&[0,1,2,3,4,5].map(i=><div key={i} style={{position:"absolute",bottom:190+(i%3)*28,left:80+i*130,width:18,height:220,background:"linear-gradient(90deg,#294A34,#64845B)",borderRadius:"50% 50% 8% 8%",transform:"rotate("+Math.sin(frame/20+i)*7+"deg)"}}/>)}
    {kind==="haze"&&<div style={{position:"absolute",inset:0,background:"linear-gradient(90deg,rgba(105,92,82,.38),rgba(190,177,153,.5))",backdropFilter:"blur(4px)"}}/>}
    <div style={{position:"absolute",top:0,bottom:0,left:"49%",width:12,background:"linear-gradient(90deg,rgba(248,243,220,.8),rgba(67,93,74,.55))"}}/>
    <div style={{position:"absolute",left:0,right:0,top:"49%",height:12,background:"rgba(239,232,206,.68)"}}/>
   </div>
   <div style={{position:"absolute",top:0,bottom:0,left:"49%",width:18,background:"linear-gradient(90deg,#D8C99F,#6D755D,#E9DFC0)",boxShadow:"0 0 18px rgba(0,0,0,.25)"}}/>
   <div style={{position:"absolute",top:"49%",left:0,right:0,height:18,background:"linear-gradient(180deg,#E8DDBE,#69745F,#D9CDAE)"}}/>
  </div>
  {[0,1,2].map(i=><div key={i} style={{position:"absolute",left:20+i*14,top:70,width:82,height:680,borderRadius:"45% 8% 8% 45%",background:"linear-gradient(90deg,rgba(237,225,192,.07),rgba(220,211,183,.22),rgba(255,249,226,.06))",filter:"blur(1px)",transform:"skewY("+(-4+i*3)+"deg) translateX("+breeze+"px)",boxShadow:"inset -8px 0 25px rgba(255,255,255,.06)"}}/>)}
  <div style={{position:"absolute",bottom:-28,left:0,right:0,height:38,borderRadius:10,background:"linear-gradient(180deg,#D8C79F,#6B6B50,#D8C79F)",boxShadow:"0 24px 36px rgba(0,0,0,.32)"}}/>
 </div>
};

const SixVisual:React.FC<{frame:number}>=({frame})=>{
 const labels=["هوا","خوراک","حرکت","آرامش","خواب","تعادل"];
 return <div style={{position:"absolute",left:80,right:80,top:340,height:680,display:"flex",alignItems:"center",justifyContent:"center"}}>
  <div style={{position:"absolute",width:430,height:430,borderRadius:"50%",border:"1px solid rgba(216,182,106,.32)",boxShadow:"0 0 100px rgba(216,182,106,.1)",transform:"rotate("+frame*.12+"deg)"}}/>
  <div style={{position:"absolute",width:310,height:310,borderRadius:"50%",border:"1px dashed rgba(216,182,106,.45)",transform:"rotate(-"+frame*.18+"deg)"}}/>
  <div style={{position:"absolute",width:205,height:205,borderRadius:"50%",background:"radial-gradient(circle at 35% 30%,#D6E3C7,#66886A 55%,#1A3A28)",boxShadow:"0 24px 70px rgba(0,0,0,.42),inset 0 0 30px rgba(255,255,255,.18)",display:"flex",alignItems:"center",justifyContent:"center",color:cream,fontSize:46,fontWeight:900,direction:"rtl",fontFamily:"Noto Naskh Arabic, sans-serif"}}>هوا</div>
  {labels.map((label,i)=>{const a=-Math.PI/2+i*Math.PI/3;const active=i===0;const x=340+Math.cos(a)*245;const y=340+Math.sin(a)*245;return <div key={label} style={{position:"absolute",left:x-78,top:y-58,width:156,height:116,borderRadius:24,display:"flex",alignItems:"center",justifyContent:"center",background:active?"linear-gradient(145deg,rgba(216,182,106,.95),rgba(138,105,48,.9))":"linear-gradient(145deg,rgba(26,56,39,.94),rgba(6,20,13,.92))",border:"1px solid "+(active?"#F3D99B":"rgba(216,182,106,.42)"),boxShadow:"0 18px 48px rgba(0,0,0,.32)",color:active?green:cream,fontSize:29,fontWeight:900,direction:"rtl",fontFamily:"Noto Naskh Arabic, sans-serif",transform:"scale("+(active?1+Math.sin(frame/12)*.035:1)+")"}}>{label}</div>})}
 </div>
};

const FlowVisual:React.FC<{frame:number}>=({frame})=><div style={{position:"absolute",left:90,right:90,top:350,height:650}}>
 <div style={{position:"absolute",left:120,right:120,top:100,bottom:80,borderRadius:32,border:"2px solid rgba(216,182,106,.5)",background:"linear-gradient(145deg,rgba(214,231,210,.12),rgba(12,35,22,.36))",boxShadow:"0 30px 80px rgba(0,0,0,.35)",transform:"perspective(900px) rotateY(-8deg)"}}>
  <div style={{position:"absolute",left:35,right:35,top:35,bottom:35,border:"1px solid rgba(230,237,215,.24)",borderRadius:20}}/>
  <div style={{position:"absolute",left:90,right:90,top:180,height:2,background:"rgba(216,182,106,.48)"}}/>
  <div style={{position:"absolute",left:120,top:70,width:190,height:90,borderRadius:14,background:"linear-gradient(145deg,rgba(216,182,106,.28),rgba(216,182,106,.04))",border:"1px solid rgba(216,182,106,.42)"}}/>
  <div style={{position:"absolute",right:70,bottom:90,width:150,height:220,borderRadius:"12px 12px 0 0",background:"linear-gradient(180deg,rgba(170,202,170,.28),rgba(67,112,78,.1))",border:"1px solid rgba(190,222,202,.4)"}}/>
 </div>
 {[0,1,2,3].map(i=><div key={i} style={{position:"absolute",left:-30,top:170+i*105,width:760,height:3,borderRadius:10,background:"linear-gradient(90deg,transparent,rgba(183,222,196,.95),rgba(216,182,106,.7),transparent)",filter:"drop-shadow(0 0 8px rgba(183,222,196,.8))",transform:"translateX("+((frame*3+i*180)%280-120)+"px) rotate("+(-5+i*3)+"deg)",opacity:.8}}/>)}
 <AirParticles frame={frame} count={34}/>
 <div style={{position:"absolute",right:12,top:20,color:mint,fontSize:22,fontWeight:800,direction:"rtl",fontFamily:"Noto Naskh Arabic, sans-serif"}}>هوای تازه وارد می‌شود</div>
 <div style={{position:"absolute",left:8,bottom:35,color:gold,fontSize:22,fontWeight:800,direction:"rtl",fontFamily:"Noto Naskh Arabic, sans-serif"}}>هوای مانده خارج می‌شود</div>
</div>;

const HabitsVisual:React.FC<{frame:number}>=({frame})=><div style={{position:"absolute",left:75,right:75,top:365,height:630,display:"flex",flexDirection:"column",justifyContent:"center",gap:26}}>
 {[
  {n:"۱",title:"دود سیگار؛ نه در خانه",desc:"منبع دود را حذف کن",symbol:"×"},
  {n:"۲",title:"هنگام آشپزی، هود را روشن کن",desc:"دود و بخار را به بیرون هدایت کن",symbol:"↗"},
  {n:"۳",title:"پیش از باز کردن پنجره، هوا را بسنج",desc:"در روز آلوده، ورود هوای بیرون را محدود کن",symbol:"✓"}
 ].map((item,i)=><div key={item.n} style={{display:"flex",alignItems:"center",gap:24,padding:"24px 28px",borderRadius:26,background:"linear-gradient(115deg,rgba(25,55,38,.96),rgba(6,19,12,.92))",border:"1px solid rgba(216,182,106,.44)",boxShadow:"0 18px 45px rgba(0,0,0,.28)",transform:"translateX("+interpolate(frame,[0,35],[i%2?35:-35,0],{extrapolateRight:"clamp"})+"px)",opacity:interpolate(frame,[0,10+i*6],[0,1],{extrapolateRight:"clamp"})}}>
  <div style={{width:86,height:86,borderRadius:24,display:"flex",alignItems:"center",justifyContent:"center",background:"linear-gradient(145deg,#D8B66A,#8C6B38)",color:green,fontSize:48,fontWeight:900}}>{item.symbol}</div>
  <div style={{flex:1,direction:"rtl",textAlign:"right",fontFamily:"Noto Naskh Arabic, sans-serif"}}>
   <div style={{fontSize:31,color:cream,fontWeight:900,lineHeight:1.5}}>{item.title}</div>
   <div style={{fontSize:22,color:"#C8D8C6",marginTop:5}}>{item.desc}</div>
  </div>
 </div>)}
</div>;

const Scene:React.FC<{item:typeof scenes[number];index:number;duration:number}>=({item,index,duration})=>{
 const frame=useCurrentFrame(),{fps}=useVideoConfig();
 const enter=spring({frame:Math.max(0,frame-5),fps,config:{damping:18,stiffness:80,mass:.8}});
 const fade=interpolate(frame,[0,12,duration-12,duration],[0,1,1,0],{extrapolateLeft:"clamp",extrapolateRight:"clamp"});
 const lift=interpolate(enter,[0,1],[55,0]);
 return <AbsoluteFill style={{background:green,overflow:"hidden"}}>
  <AbsoluteFill style={{background:"radial-gradient(ellipse at 50% 38%,rgba(63,110,73,.42),transparent 58%),linear-gradient(155deg,#0C2116,#06130C 65%,#0B1B12)"}}/>
  <AirParticles frame={frame} count={22} warm={index===1}/>
  {item.kind==="window"&&<WindowVisual frame={frame} kind="window"/>}
  {item.kind==="haze"&&<WindowVisual frame={frame} kind="haze"/>}
  {item.kind==="six"&&<SixVisual frame={frame}/>}
  {item.kind==="flow"&&<FlowVisual frame={frame}/>}
  {item.kind==="habits"&&<HabitsVisual frame={frame}/>}
  {item.kind==="brand"&&<div style={{position:"absolute",top:350,left:0,right:0,display:"flex",justifyContent:"center",alignItems:"center",flexDirection:"column"}}>
   <div style={{width:260,height:260,borderRadius:"50%",background:"radial-gradient(circle at 35% 28%,#F3E6BD,#D8B66A 42%,#6B744A 78%,#183321)",boxShadow:"0 30px 100px rgba(216,182,106,.25),inset 0 0 40px rgba(255,255,255,.22)",display:"flex",alignItems:"center",justifyContent:"center",transform:"scale("+(1+Math.sin(frame/18)*.025)+")"}}>
    <Img src={staticFile("assets/logo.webp")} style={{width:190,height:190,objectFit:"contain"}}/>
   </div>
   <div style={{marginTop:45,color:gold,fontSize:25,letterSpacing:3,fontWeight:800,fontFamily:"Arial,sans-serif"}}>ATTARI BEHESHT</div>
  </div>}
  <div style={{position:"absolute",top:58,left:70,right:70,display:"flex",justifyContent:"space-between",alignItems:"center",opacity:fade}}>
   <div style={{fontSize:18,color:"rgba(245,240,229,.76)",fontWeight:700,direction:"rtl",fontFamily:"Noto Naskh Arabic, sans-serif"}}>یک دقیقه با عطاری بهشت</div>
   <Img src={staticFile("assets/logo.webp")} style={{width:92,height:92,objectFit:"contain",filter:"drop-shadow(0 8px 20px rgba(0,0,0,.4))"}}/>
  </div>
  <div style={{position:"absolute",left:70,right:70,bottom:275,textAlign:"right",direction:"rtl",opacity:fade,transform:"translateY("+lift+"px)",fontFamily:"Noto Naskh Arabic, sans-serif"}}>
   <div style={{display:"inline-flex",alignItems:"center",gap:12,color:gold,fontSize:23,fontWeight:900,marginBottom:18}}><span style={{width:30,height:2,background:gold}}/>{item.tag}</div>
   <div style={{fontSize:index===0?65:74,lineHeight:1.48,color:cream,fontWeight:900,textShadow:"0 8px 30px rgba(0,0,0,.58)"}}>{item.title}</div>
   <div style={{fontSize:29,lineHeight:1.85,color:"#E6E8D9",fontWeight:600,marginTop:15,maxWidth:900}}>{item.sub}</div>
  </div>
  <div style={{position:"absolute",bottom:100,left:72,right:72,display:"flex",justifyContent:"space-between",alignItems:"center",color:"rgba(245,240,229,.82)",fontSize:17,direction:"rtl",fontFamily:"Noto Naskh Arabic, sans-serif"}}>
   <span>فسا · عطاری بهشت</span><span style={{fontFamily:"Arial,sans-serif",direction:"ltr"}}>@attaribehesht.ir</span>
  </div>
  <div style={{position:"absolute",top:0,left:0,right:0,height:6,background:"linear-gradient(90deg,transparent,"+gold+",transparent)"}}/>
  <Audio src={staticFile("assets/"+item.voice)} volume={1}/>
 </AbsoluteFill>;
};

export const AirHealthReel:React.FC=()=> <AbsoluteFill style={{background:green}}>
 {scenes.map((item,index)=><Sequence key={item.voice} from={AIR_HEALTH_DURATIONS.slice(0,index).reduce((a,b)=>a+b,0)} durationInFrames={AIR_HEALTH_DURATIONS[index]}><Scene item={item} index={index} duration={AIR_HEALTH_DURATIONS[index]}/></Sequence>)}
</AbsoluteFill>;
