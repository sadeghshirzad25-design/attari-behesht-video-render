import React from "react";
import {AbsoluteFill, Audio, Img, OffthreadVideo, Sequence, staticFile, interpolate, spring, useCurrentFrame, useVideoConfig} from "remotion";
import {LIVER_DURATIONS} from "./liver-timing";

// Free footage: Pixabay liver; Pexels blood-cell and pancreas/digestive animations.
const gold="#D8B66A", ivory="#F5F0E5", green="#AFC58B", deep="#07150E";
const scenes = [
  {title:"اگر کبد نبود…", sub:"بدن چطور مواد را پردازش می‌کرد؟", tag:"یک پرسش حیاتی", speaker:"دلارا", line:"اگر کبد نبود، بدن ما چطور مواد زائد را مدیریت می‌کرد؟", mode:0, accent:"#E6B45D", footage:"liver-rotation.mp4"},
  {title:"مرکز پردازش بدن", sub:"کبد، مواد جذب‌شده و بسیاری از ترکیبات را تغییر می‌دهد.", tag:"نقش نخست", speaker:"فرید", line:"کبد فقط یک عضو نیست؛ مرکز مهمی برای پردازش مواد غذایی، داروها و ترکیباتی است که بدن باید تغییرشان دهد.", mode:1, accent:"#D8B66A", footage:"digestive-system.mp4"},
  {title:"خون از روده به کبد می‌رسد", sub:"مواد جذب‌شده، پیش از ورود به گردش عمومی، از کبد عبور می‌کنند.", tag:"مسیر خون", speaker:"دلارا", line:"خونِ رسیده از دستگاه گوارش، سرشار از مواد جذب‌شده است؛ کبد بسیاری از آن‌ها را بررسی و پردازش می‌کند.", mode:2, accent:"#AFC58B", footage:"blood-flow.mp4"},
  {title:"تنظیم و ساخت", sub:"قند، چربی، پروتئین‌های خون و چرخه اوره", tag:"کارخانه‌ای دقیق", speaker:"فرید", line:"کبد در تنظیم قند و چربی، ساخت پروتئین‌های مهم خون و تبدیل آمونیاک به اوره نقش دارد.", mode:3, accent:"#D8B66A", footage:"pancreas-digestive.mp4"},
  {title:"صفرا؛ کمک به هضم چربی", sub:"کبد صفرا می‌سازد و آن را برای استفاده در گوارش آماده می‌کند.", tag:"نقش دوم", speaker:"دلارا", line:"همچنین صفرا می‌سازد؛ مایعی که به هضم و جذب چربی‌ها کمک می‌کند.", mode:4, accent:"#AFC58B", footage:"liver-rotation.mp4"},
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
  {["مواد غذایی","داروها","قند خون","پروتئین","چربی","سموم"].map((t,i)=>{const a=f*.008+i*Math.PI/3,x=380+Math.cos(a)*245,y=300+Math.sin(a)*190;return <g key={t}><path d={`M380 300 L${x} ${y}`} stroke={accent} strokeWidth="4" strokeDasharray="8 12" strokeDashoffset={-f*2}/><circle cx={x} cy={y} r="57" fill="#10291B" stroke={i%2?green:gold} strokeWidth="3"/><text x={x} y={y+7} fill={ivory} textAnchor="middle" fontSize="25">{t}</text></g>})}
 </g>}
 {mode===2 && <g>
  <path d="M20 155 C150 155 170 255 285 280 S530 270 740 155 M20 470 C150 470 170 370 285 340 S530 350 740 470" fill="none" stroke="#8E3942" strokeWidth="34" strokeLinecap="round" opacity=".8"/>
  <path d="M20 155 C150 155 170 255 285 280 S530 270 740 155 M20 470 C150 470 170 370 285 340 S530 350 740 470" fill="none" stroke="#F0B0A3" strokeWidth="5" strokeDasharray="12 18" strokeDashoffset={-f*4}/>
  {[0,1,2,3,4,5,6,7,8].map(i=><g key={i} transform={`translate(${(f*3.5+i*95)%760} ${i%2?470:155})`}><ellipse rx="15" ry="9" fill="#F0B0A3" stroke="#7C2735" strokeWidth="3"/></g>)}
  <path d="M290 240 Q380 185 470 240 L455 370 Q380 430 305 370Z" fill="url(#organ)" stroke={gold} strokeWidth="5"/>
  <text x="380" y="555" fill={ivory} textAnchor="middle" fontSize="25">مسیر خون: روده ← کبد ← گردش عمومی</text>
 </g>}
 {mode===3 && <g>
  {["تنظیم قند","مدیریت چربی","ساخت پروتئین","تبدیل آمونیاک"].map((t,i)=>{const x=190+(i%2)*380,y=180+Math.floor(i/2)*250;return <g key={t} transform={`translate(${x} ${y}) scale(${1+Math.sin(f/8+i)*.035})`}><circle r="82" fill="#10291B" stroke={i%2?green:gold} strokeWidth="5"/><circle r="61" fill="none" stroke={accent} strokeWidth="3" strokeDasharray="7 12" transform={`rotate(${f*1.6+i*30})`}/><text y="8" textAnchor="middle" fill={ivory} fontSize="24">{t}</text><circle cx={Math.cos(f/10+i)*35} cy={Math.sin(f/10+i)*35} r="8" fill={gold}/></g>})}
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

const MotionOverlay:React.FC<{index:number;accent:string}> = ({index,accent})=>{
 const f=useCurrentFrame();
 const drift=(f*1.35)%240;
 const dots=Array.from({length:14},(_,i)=>({x:(i*191+index*113)%1080,y:(i*293+index*167)%1920,r:2+(i%3)*1.5}));
 return <svg viewBox="0 0 1080 1920" width="100%" height="100%" style={{position:"absolute",inset:0,pointerEvents:"none",opacity:.58}}>
  <defs>
   <linearGradient id="scanline" x1="0" y1="0" x2="1" y2="1"><stop stopColor={accent} stopOpacity="0"/><stop offset=".5" stopColor={accent} stopOpacity=".38"/><stop offset="1" stopColor={accent} stopOpacity="0"/></linearGradient>
  </defs>
  {index===0 && <g fill="none" stroke={accent} strokeOpacity=".3"><circle cx="540" cy="820" r={250+Math.sin(f/12)*18} strokeWidth="2" strokeDasharray="4 20" transform={`rotate(${f*.42} 540 820)`}/><circle cx="540" cy="820" r="205" strokeWidth="3" strokeDasharray="95 35" transform={`rotate(${-f*.65} 540 820)`}/><path d="M170 1120 Q540 900 910 1120" strokeWidth="3" strokeDasharray="12 18" strokeDashoffset={-f*2}/></g>}
  {index===1 && <g fill="none" stroke={accent} strokeOpacity=".34">{[0,1,2,3,4,5].map(i=><path key={i} d={`M540 800 Q${250+i*45} ${350+i*35} ${140+i*160} ${480+i*90}`} strokeWidth="2" strokeDasharray="7 18" strokeDashoffset={-f*(1+i*.25)}/>)}</g>}
  {index===2 && <g>{[0,1,2,3,4].map(i=><g key={i}><path d={`M-50 ${610+i*115} Q540 ${500+i*120} 1130 ${610+i*115}`} fill="none" stroke="url(#scanline)" strokeWidth="5" strokeDasharray="18 24" strokeDashoffset={-f*(2+i)}/><circle cx={(f*(3+i)+i*217)%1180-50} cy={610+i*115} r="9" fill="#F0B0A3" opacity=".8"/></g>)}</g>}
  {index===3 && <g fill="none" stroke={accent} strokeOpacity=".3">{[0,1,2,3].map(i=><rect key={i} x={170+i*38} y={520+i*38} width={740-i*76} height={540-i*76} rx={26+i*7} strokeWidth="2" strokeDasharray="10 20" transform={`rotate(${(i%2?1:-1)*f*.12} 540 790)`}/>)}</g>}
  {index===4 && <g fill="none" stroke={accent} strokeOpacity=".32"><path d="M540 460 C390 650 400 850 540 980 C680 850 690 650 540 460Z" strokeWidth="4" strokeDasharray="12 18" strokeDashoffset={-f*2}/><path d="M540 520 Q480 700 540 880 Q600 700 540 520Z" strokeWidth="3"/></g>}
  {index===5 && <g fill="none" stroke={accent} strokeOpacity=".28">{[0,1,2].map(i=><path key={i} d={`M170 ${580+i*90} Q540 ${280+i*130} 910 ${580+i*90}`} strokeWidth="3" strokeDasharray="8 18" strokeDashoffset={-f*(1+i*.5)}/>)}</g>}
  {dots.map((d,i)=><circle key={i} cx={d.x} cy={(d.y-drift*(i%3+1)+2100)%1920} r={d.r} fill={i%2?accent:"#F5F0E5"} opacity={.12+(i%3)*.08}/>)}
 </svg>;
};

const Scene:React.FC<{item:typeof scenes[number];index:number}> = ({item,index})=>{
 const f=useCurrentFrame(),{fps}=useVideoConfig();
 const d=LIVER_DURATIONS[index];
 const p=Math.min(1,f/Math.max(1,d-1));
 const ease=1-Math.pow(1-p,2);
 const zoom=[1.035,1.055,1.025,1.065,1.04,1.015][index]
   + ease*[.20,.17,.23,.19,.21,.12][index]
   + Math.sin(f/23+index)*.012;
 const pan=[-54,42,-62,48,-46,24][index]*(ease-.5)+Math.sin(f/31+index)*12;
 const panY=[18,-24,34,-18,28,-12][index]*(ease-.5)+Math.cos(f/27+index)*9;
 const sweep=interpolate(f,[0,12,30],[1,0,0],{extrapolateRight:"clamp"});
 const enter=spring({frame:f,fps,config:{damping:20,stiffness:100}});
 const words=[["اگر کبد نبود…","چه می‌شد؟"],["مرکز پردازش","بدن"],["از روده","تا کبد"],["تنظیم و ساخت","در هر لحظه"],["صفرا","یار هضم چربی"],["مراقبت از کبد","از امروز"]][index];
 const labels=[[""],["مواد غذایی","داروها"],["خونِ سرشار از مواد جذب‌شده"],["قند","چربی","پروتئین","اوره"],["ساخت صفرا"],["تغذیه متعادل","تحرک روزانه","مصرف آگاهانه"]][index];
 const label=labels[Math.min(labels.length-1,Math.floor(p*labels.length))];
 return <AbsoluteFill style={{background:"#07150e",color:ivory,fontFamily:'"Noto Naskh Arabic","Noto Sans Arabic",sans-serif',direction:"rtl",overflow:"hidden"}}>
  <AbsoluteFill style={{transform:`translate3d(${pan}px,${panY}px,0) scale(${zoom})`}}>
   {index===5 ? <AbsoluteFill style={{background:"radial-gradient(ellipse at 50% 38%, rgba(50,91,58,.72), rgba(7,21,14,.96) 68%)"}}/> : <OffthreadVideo src={staticFile("assets/liver/source/"+item.footage)} startFrom={[0,42,0,36,78,115][index]} muted loop style={{width:"100%",height:"100%",objectFit:"cover",objectPosition:["50% 50%","58% 46%","50% 52%","54% 50%","44% 48%","50% 54%"][index],filter:["saturate(1.05) contrast(1.06) brightness(.88)","saturate(1.16) contrast(1.1) brightness(.82)","saturate(1.2) contrast(1.12) brightness(.86)","saturate(1.08) contrast(1.12) brightness(.78)","saturate(1.22) contrast(1.08) brightness(.82)","saturate(1.0) contrast(1.08) brightness(.84)"][index]}}/>}
  </AbsoluteFill>
  <AbsoluteFill style={{background:"linear-gradient(180deg,rgba(4,15,10,.62),transparent 25%,rgba(4,15,10,.10) 48%,rgba(4,15,10,.55) 72%,rgba(4,15,10,.97) 100%)"}}/>\n  <MotionOverlay index={index} accent={item.accent}/>
  <div style={{position:"absolute",inset:0,pointerEvents:"none",opacity:sweep,background:`linear-gradient(112deg,transparent 18%,${item.accent}55 48%,transparent 72%)`,transform:`translateX(${(1-sweep)*-115}%) skewX(-12deg)`,mixBlendMode:"screen"}}/>
  <div style={{position:"absolute",top:210,left:80,right:80,display:"flex",alignItems:"center",gap:14,opacity:.82}}>
   <div style={{height:2,flex:1,background:"rgba(245,240,229,.22)"}}/>
   <div style={{fontSize:17,letterSpacing:3,color:item.accent,fontWeight:800}}>{String(index+1).padStart(2,"0")} / 06</div>
   <div style={{height:2,width:72,background:item.accent,boxShadow:`0 0 18px ${item.accent}`}}/>
  </div>
  {index<5 && <div style={{position:"absolute",top:285,left:105,right:105,height:760,opacity:.94,transform:`translate3d(${Math.sin(f/21)*12}px,${Math.cos(f/18)*10}px,0) scale(${1+Math.sin(f/15)*.035}) rotate(${Math.sin(f/27)*1.1}deg)`,filter:"drop-shadow(0 24px 48px rgba(0,0,0,.52))"}}><LiverGraphic mode={item.mode} accent={item.accent}/></div>}
  {index===5 && <div style={{position:"absolute",top:250,left:95,right:95,height:650,opacity:.98,transform:`translate3d(${Math.sin(f/22)*10}px,${Math.cos(f/19)*9}px,0) scale(${1+Math.sin(f/16)*.028})`,filter:"drop-shadow(0 24px 48px rgba(0,0,0,.5))"}}><LiverGraphic mode={5} accent={gold}/></div>}
  <div style={{position:"absolute",top:85,right:75,left:75,display:"flex",alignItems:"center",gap:18}}>
   <Img src={staticFile("assets/logo.webp")} style={{width:92,height:92,objectFit:"contain"}}/>
   <div style={{fontSize:30,fontWeight:900,color:gold,textShadow:"0 2px 10px #000"}}>عطاری بهشت فسا</div>
  </div>
  <div style={{position:"absolute",left:80,right:80,bottom:430,transform:`translate3d(0,${(1-enter)*88}px,0) scale(${.96+enter*.04})`,opacity:interpolate(f,[0,10],[0,1],{extrapolateRight:"clamp"}),textShadow:"0 4px 18px rgba(0,0,0,.85)"}}>
   <div style={{display:"inline-flex",alignItems:"center",gap:12,fontSize:23,color:gold,fontWeight:900,marginBottom:12}}><span style={{width:34,height:3,background:item.accent,boxShadow:`0 0 12px ${item.accent}`}}/>{item.tag}</div>
   <div style={{fontSize:index===0?88:76,fontWeight:900,lineHeight:1.35}}>{words[0]}</div>
   <div style={{fontSize:index===0?68:50,color:gold,fontWeight:800,lineHeight:1.45}}>{words[1]}</div>
  </div>
  {label && <div style={{position:"absolute",right:80,bottom:370,fontSize:29,color:green,fontWeight:800,opacity:Math.min(1,f/12)}}>{label}</div>}
  <div style={{position:"absolute",bottom:165,left:72,right:72,fontSize:35,fontWeight:750,lineHeight:1.58,textAlign:"center",textShadow:"0 3px 12px #000"}}>{item.line}</div>
  <div style={{position:"absolute",bottom:80,left:80,right:80,display:"flex",justifyContent:"space-between",fontSize:20,color:gold}}>
   <span>عطاری بهشت فسا</span><span style={{direction:"ltr",fontFamily:"Arial"}}>@attaribehesht.ir</span>
  </div>
  <div style={{position:"absolute",bottom:45,right:80,width:`${(index+p)/6*100}%`,height:3,background:gold}}/>
 </AbsoluteFill>;
};
export const LiverReel:React.FC=()=> <AbsoluteFill style={{background:deep}}>
 {scenes.map((item,index)=><Sequence key={item.title} from={LIVER_DURATIONS.slice(0,index).reduce((a,b)=>a+b,0)} durationInFrames={LIVER_DURATIONS[index]}><Scene item={item} index={index}/><Audio src={staticFile("assets/liver/beat-"+String(index+1).padStart(2,"0")+".mp3")} volume={1}/></Sequence>)}
</AbsoluteFill>;
export const LIVER_REEL_DURATION=LIVER_DURATIONS.reduce((a,b)=>a+b,0);
