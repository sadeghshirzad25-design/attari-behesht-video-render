import React from "react";
import {AbsoluteFill, interpolate, useCurrentFrame} from "remotion";

const gold = "#D9B96E";
const cream = "#F6F0E3";
const mint = "#A9C6A0";
const deep = "#091810";
const font = '"Noto Naskh Arabic", "Noto Sans Arabic", sans-serif';
const clamp = {extrapolateLeft:"clamp" as const, extrapolateRight:"clamp" as const};
const fade = (f:number,a:number,b:number) => interpolate(f,[a,a+12,b-12,b],[0,1,1,0],clamp);

const Dust:React.FC<{f:number}> = ({f}) => <g>{Array.from({length:34},(_,i)=>{
 const x=(i*173+Math.sin(f/28+i)*28)%1080, y=(i*97-f*(.35+i%3*.12)+1500)%1920;
 return <circle key={i} cx={x} cy={y} r={i%5===0?3:1.7} fill={i%4===0?gold:mint} opacity={.18+.22*Math.sin(f/19+i)**2}/>;
})}</g>;

const LungScene:React.FC<{f:number}> = ({f}) => {
 const pulse=1+Math.sin(f/11)*.025;
 return <svg viewBox="0 0 1080 900" width="100%" height="100%">
  <defs>
   <radialGradient id="organ"><stop stopColor="#C8D8B8" stopOpacity=".85"/><stop offset=".55" stopColor="#648B69"/><stop offset="1" stopColor="#183C2A"/></radialGradient>
   <linearGradient id="tube" x2="0" y2="1"><stop stopColor="#F4E9C9"/><stop offset="1" stopColor="#B9C9A5"/></linearGradient>
   <filter id="glow"><feGaussianBlur stdDeviation="22"/></filter>
  </defs>
  <ellipse cx="540" cy="470" rx="390" ry="340" fill={gold} opacity=".12" filter="url(#glow)"/>
  <g transform={`translate(540 460) scale(${pulse}) translate(-540 -460)`}>
   <path d="M500 90V340L420 430M580 90V340L660 430" fill="none" stroke="url(#tube)" strokeWidth="40" strokeLinecap="round"/>
   <path d="M500 330L540 380L580 330" fill="none" stroke={gold} strokeWidth="12"/>
   <path d="M425 390C320 315 190 400 155 565C110 770 280 880 405 780C480 720 475 535 425 390Z" fill="url(#organ)" stroke={gold} strokeWidth="5"/>
   <path d="M655 390C760 315 890 400 925 565C970 770 800 880 675 780C600 720 605 535 655 390Z" fill="url(#organ)" stroke={gold} strokeWidth="5"/>
   <g fill="none" strokeLinecap="round">
    <path d="M540 375L420 490L330 620L265 745M540 375L660 490L750 620L815 745" stroke={cream} strokeWidth="18"/>
    <path d="M420 490L300 525M420 490L455 625M660 490L780 525M660 490L625 625M330 620L235 660M330 620L375 735M750 620L845 660M750 620L705 735" stroke={mint} strokeWidth="10"/>
   </g>
  </g>
  {Array.from({length:20},(_,i)=>{const t=(f*2.6+i*51)%650;return <circle key={i} cx={540+Math.sin(i*2.4)*160} cy={170+t} r={i%3+3} fill={i%2?gold:"#E4F0D9"} opacity={.3+.6*Math.sin(t/650*Math.PI)}/>;})}
 </svg>;
};

const AlveoliScene:React.FC<{f:number}> = ({f}) => <svg viewBox="0 0 1080 900" width="100%" height="100%">
 <defs><radialGradient id="sac"><stop stopColor="#F4D9B8"/><stop offset=".58" stopColor="#C88E70"/><stop offset="1" stopColor="#70433A"/></radialGradient><filter id="soft"><feGaussianBlur stdDeviation="16"/></filter></defs>
 <path d="M540 80C540 220 540 250 540 360" stroke={cream} strokeWidth="26" fill="none" strokeLinecap="round"/>
 <path d="M540 340C400 400 330 460 250 560M540 340C680 400 750 460 830 560" stroke={gold} strokeWidth="14" fill="none" strokeLinecap="round"/>
 {Array.from({length:18},(_,i)=>{const side=i%2===0?-1:1;const x=540+side*(180+(i%5)*72);const y=430+Math.floor(i/2)*58+(i%3)*23;const r=55+(i%3)*9;return <g key={i}><circle cx={x} cy={y} r={r+14} fill="#D9B96E" opacity=".12" filter="url(#soft)"/><circle cx={x} cy={y} r={r} fill="url(#sac)" stroke="#E8CDAE" strokeWidth="4"/><path d={`M${x-r*.5} ${y-r*.1}Q${x} ${y-r*.65} ${x+r*.48} ${y-r*.12}`} fill="none" stroke="#FFF0D7" strokeWidth="5" opacity=".4"/></g>;})}
 {Array.from({length:14},(_,i)=>{const t=(f*3+i*47)%480;return <circle key={i} cx={270+(i*83)%550} cy={260+t} r="7" fill={i%2?gold:"#DDF4D5"} opacity=".8"/>;})}
 </svg>;

const ExchangeScene:React.FC<{f:number}> = ({f}) => <svg viewBox="0 0 1080 900" width="100%" height="100%">
 <defs><linearGradient id="vessel"><stop stopColor="#7E3435"/><stop offset=".5" stopColor="#C96D5C"/><stop offset="1" stopColor="#6B3037"/></linearGradient><filter id="shine"><feGaussianBlur stdDeviation="12"/></filter></defs>
 <path d="M80 470C260 290 820 650 1000 430" stroke="url(#vessel)" strokeWidth="82" fill="none" strokeLinecap="round"/>
 <path d="M80 470C260 290 820 650 1000 430" stroke="#F1B1A0" strokeWidth="3" fill="none" opacity=".65"/>
 {Array.from({length:20},(_,i)=>{const t=(f*4+i*53)%900;const x=90+t;const y=470+Math.sin((x-80)/920*Math.PI*2)*115;return <g key={i}><circle cx={x} cy={y} r="13" fill="#F2B0A1" opacity=".8"/><circle cx={x} cy={y} r="23" fill="#F2B0A1" opacity=".13" filter="url(#shine)"/></g>;})}
 {Array.from({length:9},(_,i)=>{const x=250+i*75;const y=270+Math.sin(i*1.8)*65;const t=(f*2+i*67)%170;return <g key={i}><path d={`M${x} ${y+80}L${x+Math.sin(t/170*Math.PI)*22} ${y+170}`} stroke={gold} strokeWidth="3" strokeDasharray="7 12" opacity=".8"/><circle cx={x+Math.sin(t/170*Math.PI)*22} cy={y+170} r="8" fill="#DFF4D5"/></g>;})}
 </svg>;

const SceneText:React.FC<{f:number}> = ({f}) => {
 const scenes=[
  {a:0,b:86,k:"تنفس، آغاز یک سفر",h:"هر نفس چه مسیری را طی می‌کند؟",p:"از نای تا عمیق‌ترین بخش‌های ریه"},
  {a:86,b:176,k:"ایستگاه اول",h:"هوا در شاخه‌های تنفسی پخش می‌شود",p:"نای به نایژه‌ها و سپس نایژک‌های باریک‌تر تقسیم می‌شود."},
  {a:176,b:266,k:"ایستگاه دوم",h:"کیسه‌های هوایی؛ نقطه تبادل",p:"در آلوئول‌ها، اکسیژن و دی‌اکسیدکربن میان هوا و خون جابه‌جا می‌شوند."},
  {a:266,b:360,k:"دانش سلامت · عطاری بهشت",h:"بدن، با نظمی شگفت‌انگیز",p:"شناخت بدن، نخستین قدم مراقبت آگاهانه از سلامتی است."}
 ];
 const s=scenes.find(x=>f>=x.a&&f<x.b)!; const op=fade(f,s.a,s.b);
 return <div style={{position:"absolute",left:78,right:78,bottom:180,textAlign:"center",direction:"rtl",opacity:op,transform:`translateY(${(1-op)*24}px)`}}>
  <div style={{fontSize:25,color:gold,fontWeight:700,letterSpacing:1}}>{s.k}</div>
  <div style={{fontSize:47,fontWeight:900,lineHeight:1.5,marginTop:8,textShadow:"0 3px 20px #000"}}>{s.h}</div>
  <div style={{fontSize:27,color:"#E1E6D9",lineHeight:1.8,marginTop:10}}>{s.p}</div>
 </div>;
};

export const AttariMotionDemo:React.FC = () => {
 const f=useCurrentFrame();
 const scene1=fade(f,0,86), scene2=fade(f,86,176), scene3=fade(f,176,266);
 const ending=fade(f,266,360);
 const sceneOpacity=[scene1,scene2,scene3];
 return <AbsoluteFill style={{background:"radial-gradient(ellipse at 50% 42%,#31533B 0%,#142C20 48%,#06120B 100%)",color:cream,fontFamily:font,overflow:"hidden"}}>
  <svg style={{position:"absolute",inset:0,width:"100%",height:"100%"}} viewBox="0 0 1080 1920" preserveAspectRatio="none"><Dust f={f}/></svg>
  <div style={{position:"absolute",top:72,left:72,right:72,display:"flex",justifyContent:"space-between",alignItems:"center",color:gold,fontSize:22,letterSpacing:2}}>
   <span>ATTARI BEHESHT</span><span style={{direction:"rtl",letterSpacing:0}}>دانش سلامت · به زبان ساده</span>
  </div>
  <div style={{position:"absolute",top:180,left:20,right:20,height:930}}>
   <div style={{position:"absolute",inset:0,opacity:sceneOpacity[0],transform:`scale(${.96+scene1*.04})`}}><LungScene f={f}/></div>
   <div style={{position:"absolute",inset:0,opacity:sceneOpacity[1],transform:`scale(${.94+scene2*.06}) translateY(${(1-scene2)*30}px)`}}><AlveoliScene f={f}/></div>
   <div style={{position:"absolute",inset:0,opacity:sceneOpacity[2],transform:`scale(${.95+scene3*.05})`}}><ExchangeScene f={f}/></div>
  </div>
  <SceneText f={f}/>
  <div style={{position:"absolute",top:1200,left:110,right:110,height:2,background:"linear-gradient(90deg,transparent,rgba(217,185,110,.65),transparent)"}}/>
  <div style={{position:"absolute",bottom:75,left:70,right:70,textAlign:"center",direction:"rtl",opacity:ending}}>
   <div style={{fontSize:43,color:gold,fontWeight:900}}>عطاری بهشت</div>
   <div style={{fontSize:23,marginTop:8}}>با مراجعه به عطاری بهشت، شروع سبک زندگی سالم</div>
   <div style={{fontSize:19,marginTop:10,color:"#D8DFD2",direction:"ltr"}}>@attaribehesht.ir</div>
  </div>
  <div style={{position:"absolute",inset:42,border:"1px solid rgba(217,185,110,.25)",borderRadius:32,pointerEvents:"none"}}/>
 </AbsoluteFill>;
};
