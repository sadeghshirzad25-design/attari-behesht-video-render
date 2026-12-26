import React from "react";
import {AbsoluteFill, Audio, Img, OffthreadVideo, Sequence, staticFile, interpolate, spring, useCurrentFrame, useVideoConfig} from "remotion";
import {LIVER_DURATIONS} from "./liver-timing";

const gold="#D8B66A", ivory="#F5F0E5", green="#AFC58B", deep="#07150E";
const scenes = [
  {title:"اگر کبد نبود…", sub:"بدن چطور مواد را پردازش می‌کرد؟", tag:"یک پرسش حیاتی", speaker:"دلارا", line:"اگر کبد نبود، بدن ما چطور مواد زائد را مدیریت می‌کرد؟", mode:0, accent:"#E6B45D", footage:"liver-rotation.mp4"},
  {title:"مرکز پردازش بدن", sub:"کبد، مواد جذب‌شده و بسیاری از ترکیبات را تغییر می‌دهد.", tag:"نقش نخست", speaker:"فرید", line:"کبد فقط یک عضو نیست؛ مرکز مهمی برای پردازش مواد غذایی، داروها و ترکیباتی است که بدن باید تغییرشان دهد.", mode:1, accent:"#D8B66A", footage:"liver-rotation.mp4"},
  {title:"خون از روده به کبد می‌رسد", sub:"مواد جذب‌شده، پیش از ورود به گردش عمومی، از کبد عبور می‌کنند.", tag:"مسیر خون", speaker:"دلارا", line:"خونِ رسیده از دستگاه گوارش، سرشار از مواد جذب‌شده است؛ کبد بسیاری از آن‌ها را بررسی و پردازش می‌کند.", mode:2, accent:"#AFC58B", footage:"digestive-system.mp4"},
  {title:"تنظیم و ساخت", sub:"قند، چربی، پروتئین‌های خون و چرخه اوره", tag:"کارخانه‌ای دقیق", speaker:"فرید", line:"کبد در تنظیم قند و چربی، ساخت پروتئین‌های مهم خون و تبدیل آمونیاک به اوره نقش دارد.", mode:3, accent:"#D8B66A", footage:"liver-rotation.mp4"},
  {title:"صفرا؛ کمک به هضم چربی", sub:"کبد صفرا می‌سازد و آن را برای استفاده در گوارش آماده می‌کند.", tag:"نقش دوم", speaker:"دلارا", line:"همچنین صفرا می‌سازد؛ مایعی که به هضم و جذب چربی‌ها کمک می‌کند.", mode:4, accent:"#AFC58B", footage:"digestive-system.mp4"},
  {title:"مراقبت، از انتخاب‌های روزانه", sub:"سبک زندگی متعادل؛ نه وعده‌های معجزه‌آسا", tag:"جمع‌بندی", speaker:"فرید", line:"پس مراقبت از کبد یعنی سبک زندگی متعادل، تغذیه متنوع و پرهیز از مصرف خودسرانه دارو و مکمل. عطاری بهشت فسا، همراه انتخاب آگاهانه.", mode:5, accent:"#D8B66A", footage:"liver-rotation.mp4"}
];

const LiverGraphic:React.FC<{mode:number;accent:string}> = ({mode,accent}) => {
 const f=useCurrentFrame();
 const pulse=1+Math.sin(f/9)*.045;
 const gold="#D8B66A", ivory="#F5F0E5", green="#AFC58B";
 const node=(x:number,y:number,r:number,i:number)=><g key={i}><circle cx={x} cy={y} r={r+8} fill={i%2?gold:green} opacity=".12"/><circle cx={x} cy={y} r={r} fill={i%2?"#B66B42":"#315D42"} stroke={i%2?gold:green} strokeWidth="4"/></g>;
 return <svg viewBox="0 0 760 620" width="100%" height="100%">
 <defs>
  <radialGradient id="lgGlow"><stop stopColor={accent} stopOpacity=".34"/><stop offset="1" stopColor={accent} stopOpacity="0"/></radialGradient>
  <linearGradient id="organ" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#D18A55"/><stop offset="1" stopColor="#71362D"/></linearGradient>
 </defs>
 <ellipse cx="380" cy="300" rx="340" ry="260" fill="url(#lgGlow)"/>
 {mode===0 && <g transform={`translate(0 ${Math.sin(f/13)*8}) scale(${pulse})`} style={{transformOrigin:"380px 300px"}}>
  <path d="M380 65 C285 65 235 135 245 225 L280 345 L280 505 Q380 540 480 505 L480 345 L515 225 C525 135 475 65 380 65Z" fill="#163526" stroke={green} strokeWidth="5"/>
  <path d="M380 175 C320 125 255 170 270 245 C285 310 345 315 380 285 C425 320 495 285 500 225 C505 155 430 135 380 175Z" fill="url(#organ)" stroke={gold} strokeWidth="5"/>
  <path d="M380 180 V285 M380 225 C335 195 305 210 285 240 M380 230 C425 195 460 210 480 240" fill="none" stroke="#FFE4B1" strokeWidth="7" strokeLinecap="round"/>
  <text x="380" y="575" fill={ivory} fontSize="26" textAnchor="middle">یک عضو؛ صدها وظیفه حیاتی</text>
 </g>}
 {mode===1 && <g>
  <circle cx="380" cy="300" r="95" fill="#173B29" stroke={gold} strokeWidth="5"/>
  <text x="380" y="310" textAnchor="middle" fill={ivory} fontSize="34" fontWeight="bold">کبد</text>
  {["مواد غذایی","داروها","قند خون","پروتئین","چربی","سموم"].map((t,i)=>{const a=f*.008+i*Math.PI/3,x=380+Math.cos(a)*245,y=300+Math.sin(a)*190;return <g key={t}><path d={`M380 300 L${x} ${y}`} stroke={accent} strokeWidth="4" strokeDasharray="8 12" strokeDashoffset={-f*2}/><circle cx={x} cy={y} r="57" fill="#10291B" stroke={i%2?green:gold} strokeWidth="3"/><text x={x} y={y+7} fill={ivory} textAnchor="middle" fontSize="21">{t}</text></g>})}
 </g>}
 {mode===2 && <g>
  <path d="M20 155 C150 155 170 255 285 280 S530 270 740 155 M20 470 C150 470 170 370 285 340 S530 350 740 470" fill="none" stroke="#8E3942" strokeWidth="34" strokeLinecap="round" opacity=".8"/>
  <path d="M20 155 C150 155 170 255 285 280 S530 270 740 155 M20 470 C150 470 170 370 285 340 S530 350 740 470" fill="none" stroke="#F0B0A3" strokeWidth="5" strokeDasharray="12 18" strokeDashoffset={-f*4}/>
  {[0,1,2,3,4,5,6,7,8].map(i=><g key={i} transform={`translate(${(f*3.5+i*95)%760} ${i%2?470:155})`}><ellipse rx="15" ry="9" fill="#F0B0A3" stroke="#7C2735" strokeWidth="3"/></g>)}
  <path d="M290 240 Q380 185 470 240 L455 370 Q380 430 305 370Z" fill="url(#organ)" stroke={gold} strokeWidth="5"/>
  <text x="380" y="555" fill={ivory} textAnchor="middle" fontSize="25">مسیر خون: روده ← کبد ← گردش عمومی</text>
 </g>}
 {mode===3 && <g>
  {["تنظیم قند","مدیریت چربی","ساخت پروتئین","تبدیل آمونیاک"].map((t,i)=>{const x=190+(i%2)*380,y=180+Math.floor(i/2)*250;return <g key={t} transform={`translate(${x} ${y}) scale(${1+Math.sin(f/8+i)*.035})`}><circle r="82" fill="#10291B" stroke={i%2?green:gold} strokeWidth="5"/><circle r="61" fill="none" stroke={accent} strokeWidth="3" strokeDasharray="7 12" transform={`rotate(${f*1.6+i*30})`}/><text y="8" textAnchor="middle" fill={ivory} fontSize="21">{t}</text><circle cx={Math.cos(f/10+i)*35} cy={Math.sin(f/10+i)*35} r="8" fill={gold}/></g>})}
 </g>}
 {mode===4 && <g>
  <path d="M380 75 C280 175 275 340 350 460 Q390 510 430 460 C505 340 480 175 380 75Z" fill="#8A503A" stroke={gold} strokeWidth="5"/>
  <path d="M380 125 C340 220 350 300 380 345 C420 285 425 220 380 125Z" fill="#D9AE4C" stroke="#FFE4A1" strokeWidth="4"/>
  <path d="M380 345 C380 390 410 415 455 430" fill="none" stroke={green} strokeWidth="8" strokeDasharray="9 13" strokeDashoffset={-f*4}/>
  <path d="M455 430 C540 445 590 490 650 500" fill="none" stroke={gold} strokeWidth="7" strokeDasharray="8 14" strokeDashoffset={-f*3}/>
  {[0,1,2,3,4,5].map(i=><circle key={i} cx={470+(f*2+i*34)%175} cy={430+(i%2)*35} r="8" fill={gold}/>)}
  <text x="380" y="570" fill={ivory} fontSize="26" textAnchor="middle">صفرا؛ کمک به هضم و جذب چربی</text>
 </g>}
 {mode===5 && <g>
  {["تغذیه متعادل","تحرک روزانه","داروی آگاهانه","خواب کافی"].map((t,i)=>{const x=190+(i%2)*380,y=180+Math.floor(i/2)*250;return <g key={t} transform={`translate(${x} ${y})`}><circle r="76" fill="#10291B" stroke={i%2?green:gold} strokeWidth="5"/><circle r="57" fill="none" stroke={accent} strokeWidth="3" strokeDasharray="6 12" transform={`rotate(${f*1.4})`}/>{i===0?<path d="M-35 5 Q0 45 35 5 M0 -38 V5" fill="none" stroke={green} strokeWidth="8" strokeLinecap="round"/>:i===1?<path d="M0 -35 V-5 L-22 25 M0 -5 L28 22 M-22 25 L-38 48 M28 22 L48 45" stroke={gold} strokeWidth="8" fill="none" strokeLinecap="round"/>:i===2?<g><rect x="-32" y="-13" width="64" height="26" rx="13" fill={gold} transform="rotate(-35)"/><path d="M0 -42 V42" stroke={green} strokeWidth="3"/></g>:<path d="M20 -35 A42 42 0 1 0 38 25 A32 32 0 0 1 20 -35" fill={gold}/>}<text y="108" textAnchor="middle" fill={ivory} fontSize="21">{t}</text></g>})}
 </g>}
 </svg>;
};

const Scene:React.FC<{item:typeof scenes[number];index:number}> = ({item,index})=>{
 const f=useCurrentFrame(),{fps}=useVideoConfig();
 const enter=spring({frame:f,fps,config:{damping:18,stiffness:76}});
 const lift=interpolate(enter,[0,1],[58,0]);
 const opacity=interpolate(f,[0,12,Math.max(14,LIVER_DURATIONS[index]-18),LIVER_DURATIONS[index]],[0,1,1,0],{extrapolateRight:"clamp"});
 const pulse=interpolate(f,[0,LIVER_DURATIONS[index]],[.88,1.12],{extrapolateRight:"clamp"})*(1+Math.sin(f/9)*.018);
 return <AbsoluteFill style={{background:"#06130C",color:ivory,fontFamily:'"Noto Naskh Arabic","Noto Sans Arabic",sans-serif',direction:"rtl",overflow:"hidden"}}>
   <OffthreadVideo src={staticFile("assets/liver/source/"+item.footage)} muted loop style={{position:"absolute",inset:0,width:"100%",height:"100%",objectFit:"cover",opacity:.78,filter:"saturate(.82) contrast(1.12) brightness(.66)"}} />
   <div style={{position:"absolute",inset:0,background:"linear-gradient(180deg,rgba(3,12,8,.78) 0%,rgba(3,12,8,.14) 34%,rgba(3,12,8,.08) 58%,rgba(3,12,8,.84) 100%),radial-gradient(ellipse at center,transparent 28%,rgba(0,0,0,.42) 100%)"}} />
   <svg viewBox="0 0 1080 1920" preserveAspectRatio="none" style={{position:"absolute",inset:0,width:"100%",height:"100%",opacity:.72,pointerEvents:"none"}}>
     <defs><radialGradient id="cinemaGlow"><stop stopColor={item.accent} stopOpacity=".24"/><stop offset="1" stopColor={item.accent} stopOpacity="0"/></radialGradient><linearGradient id="beam"><stop stopColor={item.accent} stopOpacity="0"/><stop offset=".5" stopColor={item.accent} stopOpacity=".22"/><stop offset="1" stopColor={item.accent} stopOpacity="0"/></linearGradient></defs>
     <ellipse cx="540" cy="930" rx={390+Math.sin(f/17)*28} ry={590+Math.cos(f/21)*36} fill="url(#cinemaGlow)"/>
     {[0,1,2].map(i=><ellipse key={i} cx="540" cy="940" rx={250+i*105+Math.sin(f/19+i)*18} ry={360+i*150} fill="none" stroke={item.accent} strokeOpacity={.12-i*.025} strokeWidth="2" strokeDasharray={i===0?"4 20":"2 34"} transform={`rotate(${f*(i%2?-.12:.16)+i*24} 540 940)`}/>)}
     {[...Array(30)].map((_,i)=>{const x=(i*173+Math.sin(f/22+i)*42)%1080,y=(i*311+f*(.35+i%3*.12))%1920;return <circle key={i} cx={x} cy={y} r={1.5+(i%3)} fill={i%4?ivory:item.accent} opacity={.18+((i%5)*.07)}/>})}
     <path d={`M${-200+f*7} 1580 L${160+f*7} 1220`} stroke="url(#beam)" strokeWidth="5"/>
   </svg>
   <div style={{position:"absolute",inset:0,opacity:.32,background:"radial-gradient(ellipse at 50% 55%,rgba(216,182,106,.18),transparent 58%),linear-gradient(135deg,transparent 35%,rgba(0,0,0,.24))"}}/>
   <div style={{position:"absolute",top:64,left:72,right:72,display:"flex",alignItems:"center",justifyContent:"space-between",zIndex:4}}>
     <div style={{display:"flex",alignItems:"center",gap:18}}><Img src={staticFile("assets/logo.webp")} style={{width:104,height:104,objectFit:"contain"}}/><div><div style={{fontSize:28,fontWeight:900,color:gold}}>عطاری بهشت فسا</div><div style={{fontSize:17,color:"rgba(245,240,229,.7)",marginTop:4}}>روایت دانایی و طبیعت</div></div></div>
     <div style={{fontSize:17,color:"rgba(245,240,229,.7)",letterSpacing:1}}>LIVER / 0{index+1}</div>
   </div>
   <div style={{position:"absolute",top:250,left:76,right:76,textAlign:"center",transform:`translateY(${lift}px)`,opacity}}>
     <div style={{fontSize:20,color:item.accent,fontWeight:900,marginBottom:14}}>{item.tag}</div>
     <div style={{fontSize:index===0?78:68,lineHeight:1.5,fontWeight:900,textShadow:"0 8px 26px rgba(0,0,0,.4)"}}>{item.title}</div>
     <div style={{width:190,height:3,margin:"18px auto",background:`linear-gradient(90deg,transparent,${item.accent},transparent)`}}/>
     <div style={{fontSize:27,lineHeight:1.8,color:"rgba(245,240,229,.88)",maxWidth:850,margin:"0 auto",transform:`translateY(${Math.sin(f/8)*5}px)`}}>{item.sub}</div>
   </div>
   <div style={{position:"absolute",left:70,right:70,top:630,height:640,transform:`translateY(${Math.sin(f/13)*18}px) scale(${pulse}) rotate(${Math.sin(f/24+index)*.65}deg)`,filter:"drop-shadow(0 24px 48px rgba(0,0,0,.38))"}}><LiverGraphic mode={item.mode} accent={item.accent}/></div>
   <div style={{position:"absolute",left:76,right:76,bottom:260,textAlign:"center",padding:"18px 22px",background:"linear-gradient(90deg,rgba(7,22,14,.04),rgba(7,22,14,.72),rgba(7,22,14,.04))",borderTop:"1px solid rgba(216,182,106,.42)",borderBottom:"1px solid rgba(216,182,106,.28)",opacity:interpolate(f,[0,10],[0,1],{extrapolateRight:"clamp"})}}>
     <div style={{fontSize:21,color:item.accent,fontWeight:900,marginBottom:7}}>{item.speaker}</div>
     <div style={{fontSize:30,fontWeight:800,lineHeight:1.85,textShadow:"0 3px 12px rgba(0,0,0,.55)"}}>{item.line}</div>
   </div>
   <div style={{position:"absolute",bottom:90,left:78,right:78,display:"flex",justifyContent:"space-between",alignItems:"center",fontSize:19,color:"rgba(245,240,229,.9)"}}>
     <span>عطاری بهشت فسا</span><span style={{direction:"ltr",fontFamily:"Arial,sans-serif",fontSize:18}}>@attaribehesht.ir</span>
   </div>
   <div style={{position:"absolute",top:0,left:0,right:0,height:7,background:`linear-gradient(90deg,transparent,${gold},transparent)`}}/>
 </AbsoluteFill>;
};

export const LiverReel:React.FC=()=> <AbsoluteFill style={{background:deep}}>
 {scenes.map((item,index)=><Sequence key={item.title} from={LIVER_DURATIONS.slice(0,index).reduce((a,b)=>a+b,0)} durationInFrames={LIVER_DURATIONS[index]}><Scene item={item} index={index}/><Audio src={staticFile("assets/liver/beat-"+String(index+1).padStart(2,"0")+".mp3")} volume={1}/></Sequence>)}
</AbsoluteFill>;
export const LIVER_REEL_DURATION=LIVER_DURATIONS.reduce((a,b)=>a+b,0);
