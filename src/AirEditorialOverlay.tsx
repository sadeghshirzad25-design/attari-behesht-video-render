import React from "react";
import {interpolate, spring} from "remotion";

type Props={index:number;frame:number;fps:number};
const gold="#D8B66A", ivory="#F5F0E5", mint="#AFC6A0";
const font='"Noto Naskh Arabic","Noto Sans Arabic",sans-serif';
const line="1px solid rgba(216,182,106,.48)";
const label:React.CSSProperties={fontFamily:font,color:gold,fontSize:19,fontWeight:900,direction:"rtl",textShadow:"0 3px 14px rgba(0,0,0,.7)"};
const glass:React.CSSProperties={background:"linear-gradient(135deg,rgba(5,18,12,.72),rgba(7,22,15,.32))",border:"1px solid rgba(216,182,106,.42)",borderRadius:22,boxShadow:"0 18px 48px rgba(0,0,0,.24)",backdropFilter:"blur(9px)"};

export const AirEditorialOverlay:React.FC<Props>=({index,frame,fps})=>{
 const intro=spring({frame:Math.max(0,frame-7),fps,config:{damping:18,stiffness:90,mass:.72}});
 const opacity=interpolate(frame,[0,12],[0,1],{extrapolateLeft:"clamp",extrapolateRight:"clamp"});
 const drift=Math.sin(frame/18), pulse=1+Math.sin(frame/12)*.035;
 const root:React.CSSProperties={position:"absolute",left:58,right:58,top:index===5?710:285,zIndex:4,opacity,transform:"translateY("+(1-intro)*26+"px)",pointerEvents:"none"};
 const particle=(i:number,top:number)=>({position:"absolute" as const,left:(i*97+frame*(1.1+i*.08))%900,top:top+Math.sin(frame/9+i)*13,width:5+(i%3)*2,height:5+(i%3)*2,borderRadius:99,background:i%2?mint:gold,opacity:.35+(i%4)*.12,boxShadow:"0 0 15px rgba(216,182,106,.55)"});
 return <div style={root}>
  {index===0&&<div style={{height:320,position:"relative"}}>
   <div style={{position:"absolute",right:20,top:5,...label}}>ذرات معلق در هوای شهر</div>
   <div style={{position:"absolute",right:18,top:52,width:260,height:220,...glass,display:"flex",alignItems:"center",justifyContent:"center"}}>
    {[0,1,2].map(i=><div key={i} style={{position:"absolute",width:110+i*48,height:110+i*48,borderRadius:"50%",border:"1px solid rgba(216,182,106,"+(.58-i*.13)+")",transform:"scale("+(pulse+i*.025)+") rotate("+frame*(i%2?-.25:.18)+"deg)"}}/>)}
    <div style={{textAlign:"center",fontFamily:font,direction:"rtl",zIndex:2}}><div style={{fontSize:18,color:ivory}}>کیفیت هوا</div><div style={{fontSize:31,color:gold,fontWeight:900}}>نامرئی، اما مهم</div></div>
   </div>
   <div style={{position:"absolute",left:320,right:10,top:92,height:150,borderBottom:"1px solid rgba(216,182,106,.42)",borderRight:"1px solid rgba(216,182,106,.2)"}}>
    {Array.from({length:18},(_,i)=><span key={i} style={particle(i,20+(i%5)*24)}/>)}
    <div style={{position:"absolute",right:10,top:8,...label,color:ivory,fontSize:17}}>ذرات و دود در محیط</div>
    {[0,1,2,3].map(i=><div key={i} style={{position:"absolute",left:12+i*62,bottom:0,width:26,height:28+i*23,background:"linear-gradient(180deg,rgba(216,182,106,.65),rgba(216,182,106,.04))",borderTop:"2px solid "+gold,transform:"scaleY("+(0.82+Math.sin(frame/8+i)*.12)+")",transformOrigin:"bottom"}}/>)}
   </div>
   <div style={{position:"absolute",left:325,bottom:8,fontFamily:font,direction:"rtl",fontSize:17,color:"rgba(245,240,229,.86)"}}>آلودگی همیشه با چشم دیده نمی‌شود</div>
  </div>}
  {index===1&&<div style={{height:320,position:"relative",display:"flex",alignItems:"center",justifyContent:"center"}}>
   <div style={{position:"absolute",width:270,height:270,borderRadius:"50%",border:"1px solid rgba(216,182,106,.42)",transform:"rotate("+frame*.12+"deg) scale("+pulse+")"}}/>
   <div style={{position:"absolute",width:210,height:210,borderRadius:"50%",border:"1px dashed rgba(216,182,106,.36)",transform:"rotate("+(-frame*.16)+"deg)"}}/>
   <div style={{...glass,width:150,height:150,borderRadius:"50%",display:"grid",placeItems:"center",textAlign:"center",fontFamily:font,color:gold,fontSize:31,fontWeight:900}}>ستهٔ< br/>ضروریه</div>
   {["هوا","خوراک","حرکت","خواب","دفع","حالات روانی"].map((x,i)=>{const a=(Math.PI*2*i/6)-Math.PI/2+frame*.003;const r=142;return <div key={x} style={{position:"absolute",left:"calc(50% + "+Math.cos(a)*r+"px - 55px)",top:"calc(50% + "+Math.sin(a)*r+"px - 23px)",width:110,textAlign:"center",padding:"9px 5px",borderRadius:99,...glass,fontFamily:font,fontSize:18,fontWeight:900,color:i===0?gold:ivory,transform:"scale("+(i===0?1.05:1)+")"}}>{x}</div>})}
   <div style={{position:"absolute",bottom:0,left:0,right:0,textAlign:"center",...label,color:ivory}}>شش رکن در تدبیر تندرستی</div>
  </div>}
  {index===2&&<div style={{height:300,position:"relative"}}>
   <div style={{position:"absolute",right:16,top:0,...label}}>پیش از تهویه، کیفیت هوای بیرون را بسنج</div>
   <div style={{position:"absolute",left:20,right:20,top:82,height:130,display:"flex",alignItems:"center",justifyContent:"space-between"}}>
    <div style={{...glass,width:230,padding:"18px 12px",textAlign:"center",fontFamily:font,color:"#E8A68A",fontSize:25,fontWeight:900}}>هوای بیرون</div>
    <div style={{flex:1,height:70,position:"relative",margin:"0 14px"}}>
     {[0,1,2,3].map(i=><div key={i} style={{position:"absolute",left:0,right:0,top:8+i*17,height:2,background:"linear-gradient(90deg,transparent,"+(i%2?mint:gold)+",transparent)",transform:"translateX("+Math.sin(frame/5+i)*25+"px)",opacity:.85}}/>)}
     <div style={{position:"absolute",left:"50%",top:17,color:gold,fontSize:34,transform:"translateX(-50%)"}}>⇢</div>
    </div>
    <div style={{...glass,width:230,padding:"18px 12px",textAlign:"center",fontFamily:font,color:mint,fontSize:25,fontWeight:900}}>فضای خانه</div>
   </div>
   <div style={{position:"absolute",left:70,right:70,bottom:12,display:"flex",justifyContent:"center",gap:12}}>
    {Array.from({length:16},(_,i)=><span key={i} style={{width:5,height:5,borderRadius:99,background:i%3?gold:mint,opacity:.35+Math.abs(Math.sin(frame/8+i))*.55,transform:"translateY("+Math.sin(frame/7+i)*8+"px)"}}/>)}
   </div>
  </div>}
  {index===3&&<div style={{height:310,position:"relative"}}>
   <div style={{position:"absolute",right:16,top:0,...label}}>مسیر ورود و خروج هوا</div>
   <div style={{position:"absolute",left:80,right:80,top:62,height:195,...glass,display:"flex",alignItems:"center",justifyContent:"space-around"}}>
    <div style={{width:150,height:120,border:"2px solid rgba(216,182,106,.75)",borderRadius:14,display:"grid",placeItems:"center",fontFamily:font,fontSize:24,fontWeight:900,color:ivory}}>ورودی</div>
    <div style={{flex:1,height:90,position:"relative",margin:"0 18px"}}>
     {[0,1,2,3].map(i=><div key={i} style={{position:"absolute",left:0,right:0,top:10+i*22,height:2,background:"linear-gradient(90deg,transparent,"+gold+",transparent)",transform:"translateX("+Math.sin(frame/6+i)*22+"px)"}}/>)}
     <div style={{position:"absolute",right:0,top:24,fontSize:28,color:gold}}>➜</div>
    </div>
    <div style={{width:150,height:120,border:"2px solid rgba(175,198,160,.8)",borderRadius:14,display:"grid",placeItems:"center",fontFamily:font,fontSize:24,fontWeight:900,color:ivory}}>خروجی</div>
   </div>
   <div style={{position:"absolute",bottom:0,left:0,right:0,textAlign:"center",...label,color:ivory}}>جریان هوا باید مسیر داشته باشد</div>
  </div>}
  {index===4&&<div style={{height:300,position:"relative"}}>
   <div style={{position:"absolute",right:16,top:0,...label}}>هنگام آشپزی، آلاینده‌ها را خارج کن</div>
   <div style={{position:"absolute",left:90,right:90,top:58,height:205,display:"flex",alignItems:"center",justifyContent:"center",gap:30}}>
    <div style={{width:220,height:142,position:"relative",...glass,display:"grid",placeItems:"center"}}>
     <div style={{position:"absolute",top:20,left:34,right:34,height:30,borderTop:"9px solid rgba(216,182,106,.85)",borderLeft:"3px solid rgba(216,182,106,.65)",borderRight:"3px solid rgba(216,182,106,.65)",transform:"perspective(90px) rotateX(-15deg)"}}/>
     <div style={{fontFamily:font,color:ivory,fontSize:26,fontWeight:900,marginTop:38}}>هود خروجی</div>
    </div>
    <div style={{width:120,height:160,position:"relative"}}>
     {[0,1,2,3,4].map(i=><div key={i} style={{position:"absolute",left:12+i*20,top:110-i*15,width:3,height:34,borderRadius:99,background:"rgba(245,240,229,.78)",opacity:.65-i*.07,transform:"translateY("+Math.sin(frame/7+i)*12+"px) rotate("+(i-2)*9+"deg)"}}/>)}
     <div style={{position:"absolute",bottom:0,left:0,right:0,textAlign:"center",fontFamily:font,color:gold,fontSize:17}}>بخار و دود</div>
    </div>
   </div>
  </div>}
  {index===5&&<div style={{height:170,display:"flex",alignItems:"center",justifyContent:"center"}}>
   <div style={{...glass,padding:"22px 40px",textAlign:"center",fontFamily:font}}>
    <div style={{fontSize:18,color:gold,fontWeight:900}}>روایت کوتاه از یک اصل مهم تندرستی</div>
    <div style={{fontSize:29,color:ivory,fontWeight:900,marginTop:8}}>هوای بهتر، انتخابی آگاهانه</div>
    <div style={{width:200,height:2,background:"linear-gradient(90deg,transparent,"+gold+",transparent)",margin:"14px auto 0"}}/>
   </div>
  </div>}
 </div>;
};
