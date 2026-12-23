import React from "react";
import {AbsoluteFill,Audio,Img,OffthreadVideo,Sequence,staticFile,interpolate,spring,useCurrentFrame,useVideoConfig} from "remotion";
import {LIVER_DURATIONS} from "./liver-timing";

const gold="#D8B66A", ivory="#F5F0E5", sage="#C4D9B8", deep="#07130D";
const scenes=[
 {file:"liver-body-organs.mp4",voice:"liver-voice-01.mp3",tag:"پالایشگاه زنده بدن",title:"اگر کبد نبود…؟",sub:"اندامی که شبانه‌روز بی‌وقفه کار می‌کند.",kind:0},
 {file:"liver-blood-cells.mp4",voice:"liver-voice-02.mp3",tag:"فراتر از یک فیلتر",title:"پردازش و ذخیره مواد غذایی",sub:"کبد در تنظیم قند و چربی خون هم نقش دارد.",kind:1},
 {file:"liver-blood-vessel.mp4",voice:"liver-voice-03.mp3",tag:"یک تبدیل حیاتی",title:"آمونیاک به اوره تبدیل می‌شود",sub:"کبد آمونیاک را به اوره تبدیل می‌کند؛ کلیه‌ها اوره را دفع می‌کنند.",kind:2},
 {file:null,voice:"liver-voice-04.mp3",tag:"مسیر طلایی صفرا",title:"صفرا به هضم چربی کمک می‌کند",sub:"از کبد، از راه مجاری صفراوی، به روده باریک.",kind:3},
 {file:"liver-medicine-caution.mp4",voice:"liver-voice-05.mp3",tag:"باور نادرست را بشناسیم",title:"دمنوش، جایگزین کبد نیست",sub:"هیچ محصولی سم‌زدایی تضمینی یا جایگزینی عملکرد کبد را ثابت نمی‌کند.",kind:4},
 {file:"liver-balanced-food.mp4",voice:"liver-voice-06.mp3",tag:"مراقبت روزانه",title:"تغذیه متعادل",sub:"انتخاب‌های متنوع و متعادل، بخشی از مراقبت عمومی بدن‌اند.",kind:5},
 {file:"liver-walking.mp4",voice:"liver-voice-07.mp3",tag:"تحرک و آگاهی",title:"فعالیت بدنی؛ مصرف مسئولانه دارو",sub:"از مصرف خودسرانه دارو و مکمل پرهیز کن.",kind:6}
] as const;

const LiverGraphic:React.FC<{kind:number;frame:number}>=({kind,frame})=>{
 const pulse=.5+.5*Math.sin(frame/13);
 if(kind===0) return <svg viewBox="0 0 900 700" style={{position:"absolute",width:"94%",height:"54%",top:"12%",left:"3%"}}>
  <defs><radialGradient id="liverAura"><stop offset="0%" stopColor={gold} stopOpacity=".25"/><stop offset="100%" stopColor={gold} stopOpacity="0"/></radialGradient></defs>
  <ellipse cx="450" cy="340" rx="340" ry="280" fill="url(#liverAura)"/>
  <path d="M450 80 C360 35 260 95 255 185 C210 250 245 330 310 350 C320 435 395 465 450 425 C505 465 580 435 590 350 C655 330 690 250 645 185 C640 95 540 35 450 80Z" fill="rgba(196,217,184,.045)" stroke={sage} strokeWidth="4"/>
  <path d="M335 285 C350 205 450 180 535 215 C605 245 620 330 565 375 C525 410 465 390 430 405 C380 425 310 380 335 285Z" fill="rgba(145,76,45,.46)" stroke={gold} strokeWidth="6"/>
  <path d="M430 240 C445 275 445 320 430 405 M435 300 C385 290 360 265 345 245 M445 310 C495 280 540 270 575 250 M430 335 C395 350 370 370 355 390 M450 340 C490 350 525 370 555 395" fill="none" stroke="#E8C78A" strokeWidth="5" strokeLinecap="round" opacity=".85"/>
  <path d="M450 230 C455 180 480 155 510 140 M450 230 C420 185 395 160 365 150" fill="none" stroke={sage} strokeWidth="5" strokeDasharray="9 10" strokeDashoffset={-frame*2}/>
  <circle cx="450" cy="315" r={9+4*pulse} fill={gold}/>
  <text x="450" y="545" fill={ivory} fontSize="30" textAnchor="middle" fontFamily="Noto Sans Arabic">کبد؛ مرکز پردازش مواد</text>
 </svg>;
 if(kind===1) return <svg viewBox="0 0 900 700" style={{position:"absolute",width:"92%",height:"50%",top:"14%",left:"4%"}}>
  <path d="M250 290 C280 180 420 150 545 190 C665 230 665 355 565 405 C480 450 350 430 285 375 C250 345 240 320 250 290Z" fill="rgba(145,76,45,.28)" stroke={gold} strokeWidth="5"/>
  {Array.from({length:18},(_,i)=>{const x=280+(i*53)%330,y=225+(i*71)%150;return <g key={i}><path d={`M450 315 Q${x} ${y-25} ${x+24} ${y+12}`} fill="none" stroke={i%2?gold:sage} strokeWidth="3" opacity=".7"/><circle cx={x} cy={y} r={5+(i%3)*2} fill={i%2?gold:sage} opacity={pulse}/></g>})}
  <path d="M175 230 C235 230 250 265 295 280 M175 355 C235 355 250 330 295 320" fill="none" stroke={sage} strokeWidth="6" strokeDasharray="10 10" strokeDashoffset={-frame*2}/>
  <path d="M620 260 L750 220 M620 350 L750 395" stroke={gold} strokeWidth="4" strokeDasharray="8 9"/>
  <text x="450" y="520" fill={ivory} fontSize="30" textAnchor="middle" fontFamily="Noto Sans Arabic">پردازش • ذخیره • تنظیم</text>
 </svg>;
 if(kind===2) return <svg viewBox="0 0 900 700" style={{position:"absolute",width:"96%",height:"55%",top:"12%",left:"2%"}}>
  <defs><linearGradient id="ureaFlow" x1="0" y1="0" x2="1" y2="0"><stop stopColor="#D8B66A"/><stop offset="1" stopColor="#C4D9B8"/></linearGradient></defs>
  <g transform={`translate(0 ${Math.sin(frame/14)*5})`}>
   <path d="M105 300 C155 225 270 225 325 300 C270 375 155 375 105 300Z" fill="rgba(145,76,45,.34)" stroke={gold} strokeWidth="5"/>
   <path d="M390 300 L500 300 M470 270 L500 300 L470 330" fill="none" stroke="url(#ureaFlow)" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" strokeDasharray="12 10" strokeDashoffset={-frame*3}/>
   <path d="M585 240 C535 255 535 345 585 360 C620 380 650 350 660 330 C710 340 750 300 730 260 C710 220 650 210 625 235 C610 225 595 230 585 240Z" fill="rgba(196,217,184,.13)" stroke={sage} strokeWidth="5"/>
   <path d="M610 270 Q645 290 675 270 M610 315 Q645 335 675 315" fill="none" stroke={gold} strokeWidth="4"/>
   <text x="215" y="440" fill={ivory} fontSize="28" textAnchor="middle" fontFamily="Noto Sans Arabic">کبد</text>
   <text x="445" y="245" fill={gold} fontSize="26" textAnchor="middle" fontFamily="Noto Sans Arabic">اوره</text>
   <text x="645" y="440" fill={ivory} fontSize="28" textAnchor="middle" fontFamily="Noto Sans Arabic">کلیه‌ها</text>
  </g>
  <text x="450" y="535" fill={sage} fontSize="27" textAnchor="middle" fontFamily="Noto Sans Arabic">آمونیاک ← تبدیل در کبد ← دفع اوره توسط کلیه</text>
 </svg>;
 if(kind===3) return <svg viewBox="0 0 900 700" style={{position:"absolute",width:"96%",height:"55%",top:"12%",left:"2%"}}>
  <path d="M250 250 C260 130 400 105 515 155 C620 205 635 325 560 385 C485 440 350 410 285 360 C255 335 240 290 250 250Z" fill="rgba(145,76,45,.38)" stroke={gold} strokeWidth="5"/>
  <path d="M420 350 C425 410 440 430 465 460 C480 485 500 485 510 460 C530 425 545 405 550 370" fill="none" stroke="#E5B85F" strokeWidth="10" strokeLinecap="round"/>
  <path d="M485 460 C470 500 460 525 455 545" fill="none" stroke="#E5B85F" strokeWidth="8" strokeDasharray="8 8" strokeDashoffset={-frame*2}/>
  <path d="M455 545 C395 540 365 580 390 615 C420 650 490 650 520 615 C545 580 515 540 455 545Z" fill="rgba(196,217,184,.12)" stroke={sage} strokeWidth="5"/>
  <circle cx="485" cy="460" r={8+3*pulse} fill={gold}/>
  <text x="450" y="95" fill={ivory} fontSize="30" textAnchor="middle" fontFamily="Noto Sans Arabic">کبد</text>
  <text x="595" y="475" fill={gold} fontSize="26" textAnchor="middle" fontFamily="Noto Sans Arabic">مجرای صفرا</text>
  <text x="450" y="680" fill={ivory} fontSize="27" textAnchor="middle" fontFamily="Noto Sans Arabic">صفرا به هضم و جذب چربی کمک می‌کند</text>
 </svg>;
 if(kind===4) return <svg viewBox="0 0 900 700" style={{position:"absolute",width:"90%",height:"50%",top:"14%",left:"5%"}}>
  <rect x="250" y="180" width="160" height="245" rx="18" fill="rgba(216,182,106,.16)" stroke={gold} strokeWidth="5"/>
  <rect x="275" y="145" width="110" height="42" rx="8" fill="#D8B66A" opacity=".8"/>
  {Array.from({length:5},(_,i)=><path key={i} d={`M270 ${225+i*34} L390 ${225+i*34}`} stroke={ivory} strokeWidth="3" opacity=".6"/>)}
  <path d="M500 180 L650 425 M650 180 L500 425" stroke="#D98C73" strokeWidth="14" strokeLinecap="round"/>
  <circle cx="575" cy="300" r="155" fill="none" stroke="#D98C73" strokeWidth="4" strokeDasharray="10 13" strokeDashoffset={-frame*2}/>
  <text x="450" y="535" fill={ivory} fontSize="30" textAnchor="middle" fontFamily="Noto Sans Arabic">«سم‌زدایی تضمینی» ادعای قابل اتکا نیست</text>
 </svg>;
 if(kind===5) return <svg viewBox="0 0 900 700" style={{position:"absolute",width:"86%",height:"44%",top:"18%",left:"7%"}}>
  <circle cx="450" cy="310" r="180" fill="none" stroke={gold} strokeWidth="3" strokeDasharray="8 12" strokeDashoffset={-frame*1.6}/>
  <circle cx="450" cy="310" r="132" fill="rgba(196,217,184,.08)" stroke={sage} strokeWidth="4"/>
  <path d="M360 310 Q405 210 470 285 T550 315 Q500 415 430 390 T360 310Z" fill="rgba(196,217,184,.24)" stroke={sage} strokeWidth="4"/>
  {Array.from({length:9},(_,i)=><circle key={i} cx={365+(i*37)%175} cy={260+(i*59)%110} r="7" fill={i%2?gold:sage} opacity={pulse}/>)}
  <text x="450" y="555" fill={ivory} fontSize="30" textAnchor="middle" fontFamily="Noto Sans Arabic">تنوع غذایی و تعادل</text>
 </svg>;
 if(kind===6) return <svg viewBox="0 0 900 700" style={{position:"absolute",width:"85%",height:"44%",top:"18%",left:"7%"}}>
  <circle cx="450" cy="280" r="165" fill="none" stroke={gold} strokeWidth="3" strokeDasharray="7 13" strokeDashoffset={-frame*2}/>
  <path d="M450 145 L450 275 L385 365 M450 275 L530 360 M450 275 L465 430" fill="none" stroke={sage} strokeWidth="14" strokeLinecap="round" strokeLinejoin="round"/>
  <circle cx="450" cy="100" r="34" fill={gold}/>
  <path d="M450 160 L390 230 M450 160 L520 225" stroke={gold} strokeWidth="12" strokeLinecap="round"/>
  <circle cx="450" cy="275" r={9+4*pulse} fill={ivory}/>
  <text x="450" y="535" fill={ivory} fontSize="30" textAnchor="middle" fontFamily="Noto Sans Arabic">تحرک • پرهیز از خوددرمانی • مشورت</text>
 </svg>;
 return null;
};

const Scene:React.FC<{item:typeof scenes[number];index:number;duration:number}>=({item,index,duration})=>{
 const frame=useCurrentFrame(),{fps}=useVideoConfig(),end=duration-1;
 const enter=spring({frame,fps,config:{damping:20,stiffness:82,mass:.9}});
 const opacity=interpolate(frame,[0,12,end-12,end],[0,1,1,0],{extrapolateLeft:"clamp",extrapolateRight:"clamp"});
 const zoom=interpolate(frame,[0,end],[1.10,1.025],{extrapolateRight:"clamp"});
 const rise=interpolate(enter,[0,1],[42,0]);
 return <AbsoluteFill style={{background:deep,overflow:"hidden"}}>
  {item.file&&<OffthreadVideo src={staticFile("assets/"+item.file)} muted startFrom={0} style={{width:"100%",height:"100%",objectFit:"cover",transform:"scale("+zoom+")",filter:"saturate(1.05) contrast(1.08)"}}/>}
  <AbsoluteFill style={{background:"linear-gradient(180deg,rgba(3,10,7,.54),rgba(3,10,7,.22) 38%,rgba(3,10,7,.92) 100%)"}}/>
  <AbsoluteFill style={{background:"radial-gradient(ellipse at 50% 40%,rgba(216,182,106,.15),transparent 62%)"}}/>
  <LiverGraphic kind={item.kind} frame={frame}/>
  <div style={{position:"absolute",top:58,right:66,opacity:.98}}>
   <Img src={staticFile("assets/logo.webp")} style={{width:142,height:142,objectFit:"contain",filter:"drop-shadow(0 8px 24px rgba(0,0,0,.5))"}}/>
  </div>
  <div style={{position:"absolute",left:72,right:72,bottom:275,direction:"rtl",textAlign:"right",opacity,transform:"translateY("+rise+"px)",fontFamily:'"Noto Naskh Arabic","Noto Sans Arabic",sans-serif'}}>
   <div style={{fontSize:24,color:gold,fontWeight:900,marginBottom:16}}>{item.tag}</div>
   <div style={{fontSize:index===0?68:58,lineHeight:1.45,color:ivory,fontWeight:900,textShadow:"0 6px 28px rgba(0,0,0,.7)"}}>{item.title}</div>
   <div style={{fontSize:29,lineHeight:1.8,color:"#FFF9EE",fontWeight:600,marginTop:16,textShadow:"0 4px 22px rgba(0,0,0,.65)"}}>{item.sub}</div>
  </div>
  <div style={{position:"absolute",bottom:96,left:65,right:65,display:"flex",justifyContent:"space-between",alignItems:"center",color:ivory,fontSize:26,direction:"rtl",fontWeight:900,fontFamily:'"Noto Naskh Arabic","Noto Sans Arabic",sans-serif'}}>
   <span>عطاری بهشت</span><span style={{direction:"ltr",fontFamily:"Arial",fontSize:21,fontWeight:500}}>@attaribehesht.ir</span>
  </div>
  <Audio src={staticFile("assets/"+item.voice)} volume={1}/>
 </AbsoluteFill>;
};

export const LiverReel:React.FC=()=> {
 const brandFrames=60;
 let offset=0;
 const parts=scenes.map((item,index)=>{const from=offset;const duration=LIVER_DURATIONS[index];offset+=duration;return <Sequence key={item.voice} from={from} durationInFrames={duration}><Scene item={item} index={index} duration={duration}/></Sequence>;});
 return <AbsoluteFill style={{background:deep}}>
  {parts}
  <Sequence from={offset} durationInFrames={brandFrames}>
   <AbsoluteFill style={{background:deep,justifyContent:"center",alignItems:"center"}}>
    <div style={{position:"absolute",inset:0,background:"radial-gradient(ellipse at 50% 42%,rgba(216,182,106,.14),transparent 58%)"}}/>
    <Img src={staticFile("assets/logo.webp")} style={{width:250,height:250,objectFit:"contain",marginBottom:26}}/>
    <div style={{fontFamily:'"Noto Naskh Arabic","Noto Sans Arabic",sans-serif',fontSize:68,fontWeight:900,color:gold,direction:"rtl"}}>عطاری بهشت</div>
    <div style={{fontFamily:'"Noto Naskh Arabic","Noto Sans Arabic",sans-serif',fontSize:34,color:ivory,marginTop:24,direction:"rtl"}}>همراه سبک زندگی سالم</div>
    <div style={{fontFamily:"Arial",fontSize:25,color:ivory,marginTop:26}}>@attaribehesht.ir</div>
   </AbsoluteFill>
  </Sequence>
 </AbsoluteFill>;
};
export const LIVER_TOTAL_FRAMES=()=>LIVER_DURATIONS.reduce((a,b)=>a+b,0)+60;

// Liver editorial review: local composition entry.
