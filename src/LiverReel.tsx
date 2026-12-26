import React from "react";
import {AbsoluteFill, Audio, Img, Sequence, staticFile, interpolate, spring, useCurrentFrame, useVideoConfig} from "remotion";
import {LIVER_DURATIONS} from "./liver-timing";

const gold="#D8B66A", ivory="#F5F0E5", green="#AFC58B", deep="#07150E";
const scenes = [
  {title:"اگر کبد نبود…", sub:"بدن چطور مواد را پردازش می‌کرد؟", tag:"یک پرسش حیاتی", speaker:"دلارا", line:"اگر کبد نبود، بدن ما چطور مواد زائد را مدیریت می‌کرد؟", mode:0, accent:"#E6B45D"},
  {title:"مرکز پردازش بدن", sub:"کبد، مواد جذب‌شده و بسیاری از ترکیبات را تغییر می‌دهد.", tag:"نقش نخست", speaker:"فرید", line:"کبد فقط یک عضو نیست؛ مرکز مهمی برای پردازش مواد غذایی، داروها و ترکیباتی است که بدن باید تغییرشان دهد.", mode:1, accent:"#D8B66A"},
  {title:"خون از روده به کبد می‌رسد", sub:"مواد جذب‌شده، پیش از ورود به گردش عمومی، از کبد عبور می‌کنند.", tag:"مسیر خون", speaker:"دلارا", line:"خونِ رسیده از دستگاه گوارش، سرشار از مواد جذب‌شده است؛ کبد بسیاری از آن‌ها را بررسی و پردازش می‌کند.", mode:2, accent:"#AFC58B"},
  {title:"تنظیم و ساخت", sub:"قند، چربی، پروتئین‌های خون و چرخه اوره", tag:"کارخانه‌ای دقیق", speaker:"فرید", line:"کبد در تنظیم قند و چربی، ساخت پروتئین‌های مهم خون و تبدیل آمونیاک به اوره نقش دارد.", mode:3, accent:"#D8B66A"},
  {title:"صفرا؛ کمک به هضم چربی", sub:"کبد صفرا می‌سازد و آن را برای استفاده در گوارش آماده می‌کند.", tag:"نقش دوم", speaker:"دلارا", line:"همچنین صفرا می‌سازد؛ مایعی که به هضم و جذب چربی‌ها کمک می‌کند.", mode:4, accent:"#AFC58B"},
  {title:"مراقبت، از انتخاب‌های روزانه", sub:"سبک زندگی متعادل؛ نه وعده‌های معجزه‌آسا", tag:"جمع‌بندی", speaker:"فرید", line:"پس مراقبت از کبد یعنی سبک زندگی متعادل، تغذیه متنوع و پرهیز از مصرف خودسرانه دارو و مکمل. عطاری بهشت فسا، همراه انتخاب آگاهانه.", mode:5, accent:"#D8B66A"}
];

const LiverGraphic:React.FC<{mode:number;accent:string}> = ({mode,accent}) => {
  const f=useCurrentFrame();
  const pulse=1+Math.sin(f/12)*.035;
  const drift=Math.sin(f/24)*12;
  const dash=-(f*3.2)%120;
  const liverPath="M 170 260 C 120 190 190 110 310 120 C 405 85 510 105 585 170 C 660 235 650 335 590 385 C 535 430 450 420 385 390 C 310 420 215 385 170 330 C 145 305 145 282 170 260 Z";
  // Each chapter gets its own visual metaphor; avoid repeating one liver illustration.
  if(mode===0) return <svg viewBox="0 0 760 620" width="100%" height="100%">
    <defs><radialGradient id="heroGlow"><stop stopColor={accent} stopOpacity=".5"/><stop offset="1" stopColor={accent} stopOpacity="0"/></radialGradient></defs>
    <circle cx="380" cy="290" r="245" fill="url(#heroGlow)"/>
    <path d="M380 70 C290 70 245 140 245 225 C245 300 285 330 300 385 L300 500 Q380 535 460 500 L460 385 C475 330 515 300 515 225 C515 140 470 70 380 70Z" fill="#163526" stroke={green} strokeWidth="4" opacity=".8"/>
    <path d="M380 160 C325 120 260 155 268 230 C278 290 345 302 380 278 C420 306 490 286 500 225 C510 150 430 122 380 160Z" fill="url(#liverFill)" stroke="#F0C48A" strokeWidth="5"/>
    <path d="M380 165 V270 M380 210 C340 185 310 195 290 220 M380 220 C420 185 460 195 480 220" fill="none" stroke="#FFE0A8" strokeWidth="6" strokeLinecap="round"/>
    {[0,1,2,3,4,5,6,7].map(i=>{const a=f*.025+i*Math.PI/4;return <g key={i}><circle cx={380+Math.cos(a)*285} cy={290+Math.sin(a)*205} r="9" fill={i%2?gold:green}/><circle cx={380+Math.cos(a)*285} cy={290+Math.sin(a)*205} r="24" fill={i%2?gold:green} opacity=".14"/></g>})}
    <text x="380" y="575" textAnchor="middle" fill={ivory} fontSize="25">یک عضو؛ صدها وظیفه حیاتی</text>
  </svg>;
  if(mode===1) return <svg viewBox="0 0 760 620" width="100%" height="100%">
    <circle cx="380" cy="285" r="90" fill="url(#liverGlow)"/><circle cx="380" cy="285" r="72" fill="#183B29" stroke={accent} strokeWidth="4"/>
    <text x="380" y="295" textAnchor="middle" fill={ivory} fontSize="28" fontWeight="bold">کبد</text>
    {["مواد غذایی","داروها","قند خون","پروتئین‌ها","چربی‌ها","ترکیبات"].map((t,i)=>{const a=f*.006+i*Math.PI/3,x=380+Math.cos(a)*245,y=285+Math.sin(a)*190;return <g key={t}><path d={`M380 285 L${x} ${y}`} stroke={accent} strokeWidth="3" strokeDasharray="7 12" strokeDashoffset={-f*2}/><circle cx={x} cy={y} r="61" fill="#10291B" stroke={i%2?green:gold} strokeWidth="3"/><text x={x} y={y+7} textAnchor="middle" fill={ivory} fontSize="22">{t}</text><circle cx={x} cy={y} r={70+Math.sin(f/8+i)*5} fill="none" stroke={accent} opacity=".24" strokeWidth="2"/></g>})}
  </svg>;
  if(mode===2) return <svg viewBox="0 0 760 620" width="100%" height="100%">
    <path d="M20 120 C150 120 170 220 285 260 S500 270 740 170 M20 500 C150 500 170 390 285 340 S520 320 740 430" fill="none" stroke="#9C3F48" strokeWidth="30" strokeLinecap="round" opacity=".65"/>
    <path d="M20 120 C150 120 170 220 285 260 S500 270 740 170 M20 500 C150 500 170 390 285 340 S520 320 740 430" fill="none" stroke="#F0A2A0" strokeWidth="4" strokeDasharray="12 18" strokeDashoffset={-f*4}/>
    <path d={liverPath} transform="translate(90 70) scale(.78)" fill="url(#liverFill)" stroke="#E8B16E" strokeWidth="5"/>
    {[0,1,2,3,4,5,6,7].map(i=><circle key={i} cx={(f*5+i*105)%740} cy={i%2?500-(f*1.4%110):120+(f*1.4%110)} r="9" fill={i%2?gold:green}/>)}
    <rect x="235" y="485" width="290" height="66" rx="33" fill="#10291B" stroke={green} strokeWidth="3"/><text x="380" y="527" fill={ivory} fontSize="25" textAnchor="middle">روده ← کبد ← گردش خون</text>
  </svg>;
  if(mode===3) return <svg viewBox="0 0 760 620" width="100%" height="100%">
    {["تنظیم قند","ساخت پروتئین","مدیریت چربی","تبدیل آمونیاک"].map((t,i)=>{const x=190+(i%2)*380,y=180+Math.floor(i/2)*250,scale=1+Math.sin(f/8+i)*.04;return <g key={t} transform={`translate(${x} ${y}) scale(${scale})`}><circle r="82" fill="#10291B" stroke={i%2?green:gold} strokeWidth="4"/><circle r="62" fill="none" stroke={accent} strokeWidth="2" strokeDasharray="5 12" transform={`rotate(${f*1.5+i*45})`}/><text y="8" textAnchor="middle" fill={ivory} fontSize="22">{t}</text><path d="M0 -120 V-90" stroke={accent} strokeWidth="4"/><circle cy={-128+Math.sin(f/6+i)*8} r="10" fill={gold}/></g>})}
    <path d="M190 180 L570 180 L570 430 L190 430Z" fill="none" stroke={ivory} strokeOpacity=".12" strokeWidth="2" strokeDasharray="5 14"/>
  </svg>;
  if(mode===4) return <svg viewBox="0 0 760 620" width="100%" height="100%">
    <path d="M270 85 C180 180 190 360 275 460 C350 540 475 515 500 430 C530 330 440 250 455 160" fill="none" stroke="#D8A77C" strokeWidth="34" strokeLinecap="round" opacity=".38"/>
    <path d="M270 85 C180 180 190 360 275 460 C350 540 475 515 500 430 C530 330 440 250 455 160" fill="none" stroke="#F1C9A6" strokeWidth="4" strokeDasharray="9 16" strokeDashoffset={-f*3}/>
    <path d="M380 70 C330 135 330 185 380 215 C430 185 430 135 380 70Z" fill="url(#liverFill)" stroke="#E8B16E" strokeWidth="4"/>
    <path d="M400 210 C360 265 360 300 400 325 C440 300 440 265 400 210Z" fill="#D9AE4C" stroke="#FFE4A1" strokeWidth="4"/>
    <path d="M400 325 C400 370 400 390 410 420" stroke={gold} strokeWidth="7" strokeDasharray="7 12" strokeDashoffset={-f*4} fill="none"/>
    {[0,1,2,3,4].map(i=><circle key={i} cx={410+(f*3+i*78)%160} cy={425+(i%2)*28} r="8" fill={gold}/>)}
    <text x="380" y="570" fill={ivory} fontSize="26" textAnchor="middle">ساخت صفرا و کمک به جذب چربی</text>
  </svg>;
  if(mode===5) return <svg viewBox="0 0 760 620" width="100%" height="100%">
    {["تغذیه متعادل","تحرک روزانه","داروی آگاهانه","خواب کافی"].map((t,i)=>{const x=190+(i%2)*380,y=185+Math.floor(i/2)*245;return <g key={t} transform={`translate(${x} ${y})`}><circle r="74" fill="#10291B" stroke={i%2?green:gold} strokeWidth="4"/><circle r={58+Math.sin(f/10+i)*4} fill="none" stroke={accent} strokeWidth="2" strokeDasharray="5 12" transform={`rotate(${f*1.2})`}/>{i===0?<g><path d="M-35 5 Q0 45 35 5Z" fill={gold}/><path d="M0 -35 V5" stroke={green} strokeWidth="5"/></g>:i===1?<g><circle cy="-20" r="12" fill={gold}/><path d="M0 -5 L-15 25 L18 40 M-12 20 L-35 45 M-8 12 L28 5" stroke={green} strokeWidth="7" fill="none" strokeLinecap="round"/></g>:i===2?<g><rect x="-32" y="-13" width="64" height="26" rx="13" fill={gold} transform="rotate(-35)"/><path d="M0 -42 V42" stroke={green} strokeWidth="3"/></g>:<g><path d="M20 -35 A42 42 0 1 0 38 25 A32 32 0 0 1 20 -35" fill={gold}/><circle cx="-28" cy="-27" r="4" fill={ivory}/></g>}<text y="105" textAnchor="middle" fill={ivory} fontSize="21">{t}</text></g>})}
  </svg>;
  return <svg viewBox="0 0 760 620" width="100%" height="100%" style={{overflow:"visible"}}>
    <defs>
      <radialGradient id="liverGlow"><stop stopColor={accent} stopOpacity=".36"/><stop offset="1" stopColor={accent} stopOpacity="0"/></radialGradient>
      <linearGradient id="liverFill" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#C97A45"/><stop offset=".48" stopColor="#8C3F2F"/><stop offset="1" stopColor="#4A241F"/></linearGradient>
      <linearGradient id="vessel" x1="0" y1="0" x2="1" y2="0"><stop stopColor="#E7B45D"/><stop offset=".5" stopColor="#F4D59A"/><stop offset="1" stopColor="#9F493E"/></linearGradient>
      <filter id="softGlow"><feGaussianBlur stdDeviation="18"/></filter>
    </defs>
    <ellipse cx="380" cy="290" rx="340" ry="260" fill="url(#liverGlow)" transform={`translate(0 ${drift})`}/>
    <circle cx="380" cy="290" r="248" fill="none" stroke={accent} strokeOpacity=".16" strokeWidth="2" strokeDasharray="4 18" transform={`rotate(${f*.12} 380 290)`}/>
    <circle cx="380" cy="290" r="210" fill="none" stroke={ivory} strokeOpacity=".08" strokeWidth="1.5"/>
    <path d={liverPath} fill="#C77B50" opacity=".22" filter="url(#softGlow)" transform={`translate(0 ${drift*.4}) scale(${pulse})`} style={{transformOrigin:"380px 270px"}}/>
    <path d={liverPath} fill="url(#liverFill)" stroke="#E8B16E" strokeWidth="5" strokeOpacity=".9" transform={`translate(0 ${drift*.4}) scale(${pulse})`} style={{transformOrigin:"380px 270px"}}/>
    <path d="M 395 150 C 370 210 365 285 390 390" fill="none" stroke="#F0C48A" strokeWidth="5" opacity=".58"/>
    <path d="M 400 240 C 455 215 520 215 580 245 M 390 270 C 325 240 260 250 210 290 M 395 300 C 460 315 500 350 540 380" fill="none" stroke="url(#vessel)" strokeWidth="12" strokeLinecap="round" opacity=".9"/>
    <path d="M 400 240 C 455 215 520 215 580 245 M 390 270 C 325 240 260 250 210 290 M 395 300 C 460 315 500 350 540 380" fill="none" stroke="#FFF0C9" strokeWidth="2" strokeDasharray="9 16" strokeDashoffset={dash} strokeLinecap="round"/>
    {[0,1,2,3,4,5,6,7,8,9].map(i=>{
      const a=f*.018+i*Math.PI/5;
      const x=380+Math.cos(a)*(155+(i%3)*25);
      const y=275+Math.sin(a)*(95+(i%2)*30);
      return <g key={i}><circle cx={x} cy={y} r={5+(i%3)} fill={i%2?gold:green} opacity=".9"/><circle cx={x} cy={y} r="13" fill={i%2?gold:green} opacity=".16"/></g>;
    })}
    {mode===1 && <g>
      {[0,1,2,3,4,5].map(i=>{const a=f*.045+i*Math.PI/3;const x=380+Math.cos(a)*285;const y=290+Math.sin(a)*205;return <g key={i}><circle cx={x} cy={y} r={13+Math.sin(f/5+i)*4} fill="none" stroke={accent} strokeWidth="3" opacity=".8"/><path d={`M ${x-22} ${y} h44 M ${x} ${y-22} v44`} stroke={ivory} strokeOpacity=".55" strokeWidth="2"/></g>})}
      <path d="M140 480 Q380 570 620 480" fill="none" stroke={accent} strokeWidth="3" strokeDasharray="8 14" strokeDashoffset={dash}/>
      <text x="380" y="555" fill={ivory} opacity=".9" textAnchor="middle" fontSize="25">پردازش و تنظیم ترکیبات</text>
    </g>}
    {mode===2 && <g fill="none" stroke={green} strokeWidth="7" strokeLinecap="round">
      <path d="M35 165 C120 165 170 205 245 245" strokeDasharray="12 16" strokeDashoffset={dash}/>
      <path d="M35 420 C120 420 170 365 235 325" strokeDasharray="12 16" strokeDashoffset={-dash}/>
      <path d="M725 285 C650 285 610 270 565 270" strokeDasharray="12 16" strokeDashoffset={dash}/>
      {[0,1,2,3,4].map(i=><circle key={i} cx={70+(f*4+i*120)%620} cy={170+i*58} r="8" fill={i%2?gold:green} stroke="none"/>)}
    </g>}
    {mode===3 && <g>{["قند","چربی","پروتئین","اوره"].map((t,i)=><g key={t} transform={`translate(${110+i*180} ${500+Math.sin(f/9+i)*8})`}><rect x="-62" y="-28" width="124" height="56" rx="28" fill="#10291B" stroke={accent} strokeWidth="2"/><text y="9" textAnchor="middle" fill={ivory} fontSize="24" fontWeight="700">{t}</text></g>)}</g>}
    {mode===4 && <g transform={`translate(580 ${420+Math.sin(f/8)*10}) scale(${1+Math.sin(f/7)*.06})`}><path d="M0 -80 C-54 -12 -56 18 0 48 C56 18 54 -12 0 -80Z" fill="#D9AE4C" stroke="#FFE4A1" strokeWidth="4"/><path d="M-20 0 Q0 15 20 0" fill="none" stroke="#FFF0C9" strokeWidth="4" opacity=".7"/><circle r="105" fill="none" stroke={accent} strokeWidth="2" strokeDasharray="6 12" transform={`rotate(${f*2})`}/></g>}
    {mode===5 && <g>
      <circle cx="380" cy="290" r={160+Math.sin(f/8)*18} fill="none" stroke={accent} strokeWidth="3" opacity=".55"/>
      <circle cx="380" cy="290" r={195+Math.sin(f/8)*18} fill="none" stroke={green} strokeWidth="2" strokeDasharray="4 16" transform={`rotate(${f*-.5} 380 290)`}/>
      <text x="380" y="535" textAnchor="middle" fontSize="25" fill={ivory}>مراقبت آگاهانه، هر روز</text>
    </g>}
  </svg>;
};

const Scene:React.FC<{item:typeof scenes[number];index:number}> = ({item,index})=>{
 const f=useCurrentFrame(),{fps}=useVideoConfig();
 const enter=spring({frame:f,fps,config:{damping:18,stiffness:76}});
 const lift=interpolate(enter,[0,1],[58,0]);
 const opacity=interpolate(f,[0,12,Math.max(14,LIVER_DURATIONS[index]-18),LIVER_DURATIONS[index]],[0,1,1,0],{extrapolateRight:"clamp"});
 const pulse=interpolate(f,[0,LIVER_DURATIONS[index]],[.88,1.12],{extrapolateRight:"clamp"})*(1+Math.sin(f/9)*.018);
 return <AbsoluteFill style={{background:"radial-gradient(ellipse at 50% 40%,#21452E 0%,#10291B 44%,#06130C 100%)",color:ivory,fontFamily:'"Noto Naskh Arabic","Noto Sans Arabic",sans-serif',direction:"rtl",overflow:"hidden"}}>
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
   <div style={{position:"absolute",left:70,right:70,top:630,height:640,transform:`translateY(${Math.sin(f/13)*16}px) scale(${pulse})`,filter:"drop-shadow(0 18px 35px rgba(0,0,0,.24))"}}><LiverGraphic mode={item.mode} accent={item.accent}/></div>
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
