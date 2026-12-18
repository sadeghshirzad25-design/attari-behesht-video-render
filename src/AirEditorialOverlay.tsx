import React from "react";
import {interpolate, spring} from "remotion";

type Props={index:number;frame:number;fps:number};
const gold="#D8B66A", ivory="#F5F0E5", font='"Noto Naskh Arabic","Noto Sans Arabic",sans-serif';
const panel:React.CSSProperties={background:"linear-gradient(145deg,rgba(8,24,16,.88),rgba(4,13,9,.72))",border:"1px solid rgba(216,182,106,.55)",borderRadius:26,boxShadow:"0 24px 70px rgba(0,0,0,.34),inset 0 1px 0 rgba(255,255,255,.1)",backdropFilter:"blur(15px)",color:ivory,fontFamily:font,direction:"rtl"};
export const AirEditorialOverlay:React.FC<Props>=({index,frame,fps})=>{
 const enter=spring({frame:Math.max(0,frame-8),fps,config:{damping:17,stiffness:88,mass:.75}});
 const opacity=interpolate(frame,[0,10],[0,1],{extrapolateLeft:"clamp",extrapolateRight:"clamp"});
 const rise=(1-enter)*38, pulse=1+Math.sin(frame/10)*.025;
 const common:React.CSSProperties={position:"absolute",left:76,right:76,top:index===5?720:300,zIndex:4,opacity,transform:"translateY("+rise+"px)",pointerEvents:"none"};
 const dots=(count:number)=>Array.from({length:count},(_,i)=><span key={i} style={{width:7+(i%3)*3,height:7+(i%3)*3,borderRadius:99,background:gold,opacity:.22+(i%4)*.16,position:"absolute",left:(i*71+frame*1.6)%820,top:(i*47+Math.sin(frame/12+i)*22)%270,boxShadow:"0 0 18px rgba(216,182,106,.55)"}}/>);
 return <div style={common}>
  {index===0&&<div style={{height:350,position:"relative",overflow:"hidden",borderRadius:28,border:"1px solid rgba(216,182,106,.45)",background:"linear-gradient(110deg,rgba(5,15,10,.88),rgba(7,22,15,.5))",boxShadow:"0 28px 80px rgba(0,0,0,.32)"}}>
   {dots(24)}
   <div style={{position:"absolute",right:28,top:24,color:gold,fontSize:19,fontWeight:900,fontFamily:font}}>کیفیت هوای محیط</div>
   <div style={{position:"absolute",right:30,top:70,fontFamily:font,direction:"rtl",fontSize:35,fontWeight:900,color:ivory}}>هر نفس، بخشی از زندگی</div>
   <div style={{position:"absolute",left:28,bottom:25,width:230,height:170,borderLeft:"1px solid rgba(216,182,106,.5)",borderBottom:"1px solid rgba(216,182,106,.5)"}}>
    {[0,1,2,3,4].map(i=><div key={i} style={{position:"absolute",bottom:0,left:12+i*42,width:22,height:32+i*21,background:"linear-gradient(180deg,rgba(216,182,106,.55),rgba(216,182,106,.08))",borderTop:"2px solid "+gold,transform:"scaleY("+(.82+Math.sin(frame/8+i)*.12)+")",transformOrigin:"bottom"}}/>)}
   </div>
   <div style={{position:"absolute",left:295,bottom:42,textAlign:"right",fontFamily:font,direction:"rtl"}}>
    <div style={{fontSize:17,color:"rgba(245,240,229,.7)"}}>آلودگی محیط</div><div style={{fontSize:30,color:"#F1C58A",fontWeight:900}}>قابل مشاهده نیست همیشه</div>
   </div>
  </div>}
  {index===1&&<div style={{...panel,padding:"25px 28px",display:"flex",alignItems:"center",gap:22}}>
   <div style={{flex:"0 0 190px",height:190,position:"relative",display:"grid",placeItems:"center"}}>
    {[0,1,2].map(i=><div key={i} style={{position:"absolute",inset:10+i*18,border:"1px solid rgba(216,182,106,"+(.58-i*.13)+")",borderRadius:"50%",transform:"rotate("+frame*(i%2?-.18:.14)+"deg) scale("+pulse+")"}}/>)}
    <div style={{fontSize:31,fontWeight:900,color:gold}}>هوا</div>
   </div>
   <div style={{flex:1,textAlign:"right"}}>
    <div style={{fontSize:20,color:gold,fontWeight:900}}>ستهٔ ضروریه</div>
    <div style={{fontSize:31,lineHeight:1.6,fontWeight:900,marginTop:8}}>شش رکن در تدبیر تندرستی</div>
    <div style={{display:"flex",gap:8,flexWrap:"wrap",marginTop:14}}>{["هوا","خوراک و نوشیدنی","حرکت و سکون","خواب و بیداری","دفع و احتباس","حالات روانی"].map((x,i)=><span key={x} style={{padding:"8px 12px",borderRadius:99,border:"1px solid "+(i===0?gold:"rgba(245,240,229,.25)"),background:i===0?"rgba(216,182,106,.16)":"rgba(255,255,255,.035)",fontSize:17,fontWeight:800}}>{x}</span>)}</div>
   </div>
  </div>}
  {index===2&&<div style={{display:"flex",alignItems:"center",gap:16}}>
   <div style={{...panel,flex:1,padding:"22px 18px",textAlign:"center"}}>
    <div style={{fontSize:18,color:"#E8A68A",fontWeight:900}}>بیرون</div><div style={{fontSize:29,fontWeight:900,marginTop:10}}>هوای آلوده</div><div style={{height:5,marginTop:18,borderRadius:8,background:"linear-gradient(90deg,#9A5141,#E5A17E)"}}/>
   </div>
   <div style={{width:115,textAlign:"center",color:gold,fontSize:40,fontWeight:900,transform:"translateX("+Math.sin(frame/5)*7+"px)"}}>⇢</div>
   <div style={{...panel,flex:1,padding:"22px 18px",textAlign:"center"}}>
    <div style={{fontSize:18,color:gold,fontWeight:900}}>داخل خانه</div><div style={{fontSize:29,fontWeight:900,marginTop:10}}>هوای پاک‌تر</div><div style={{height:5,marginTop:18,borderRadius:8,background:"linear-gradient(90deg,#567D55,#B8C78C)"}}/>
   </div>
   <div style={{position:"absolute",top:150,right:0,left:0,textAlign:"center",fontFamily:font,color:ivory,fontSize:17}}>پیش از باز کردن پنجره، شاخص کیفیت هوا را بررسی کن</div>
  </div>}
  {index===3&&<div style={{...panel,padding:"24px 30px",position:"relative",overflow:"hidden"}}>
   <div style={{fontSize:20,color:gold,fontWeight:900}}>تهویهٔ هوشمندانه</div>
   <div style={{display:"flex",alignItems:"center",justifyContent:"space-around",height:190,marginTop:8}}>
    <div style={{width:130,height:130,border:"2px solid rgba(216,182,106,.65)",borderRadius:18,display:"grid",placeItems:"center",fontSize:24,fontWeight:900}}>ورودی</div>
    <div style={{flex:1,position:"relative",height:90,margin:"0 18px"}}>
     {[0,1,2].map(i=><div key={i} style={{position:"absolute",left:0,right:0,top:12+i*27,height:2,background:"linear-gradient(90deg,transparent,"+gold+",transparent)",transform:"translateX("+Math.sin(frame/6+i)*22+"px)",opacity:.9}}/>)}
     <div style={{position:"absolute",right:0,top:23,fontSize:30,color:gold}}>➜</div>
    </div>
    <div style={{width:130,height:130,border:"2px solid rgba(216,182,106,.65)",borderRadius:18,display:"grid",placeItems:"center",fontSize:24,fontWeight:900}}>خروجی</div>
   </div>
   <div style={{textAlign:"center",fontSize:19,color:"rgba(245,240,229,.88)"}}>جریان هوا باید مسیر داشته باشد؛ کیفیت هوای ورودی هم مهم است.</div>
  </div>}
  {index===4&&<div style={{...panel,padding:"24px 28px",display:"flex",alignItems:"center",gap:24}}>
   <div style={{width:140,height:140,borderRadius:"50%",border:"2px solid "+gold,display:"grid",placeItems:"center",fontSize:56,color:gold,transform:"rotate("+Math.sin(frame/8)*4+"deg)"}}>↑</div>
   <div style={{flex:1}}>
    <div style={{fontSize:20,color:gold,fontWeight:900}}>هنگام آشپزی</div>
    <div style={{fontSize:32,fontWeight:900,marginTop:8}}>هود را روشن کن</div>
    <div style={{fontSize:20,lineHeight:1.7,marginTop:8,color:"rgba(245,240,229,.9)"}}>بخار و آلاینده‌های پخت‌وپز را به بیرون هدایت کن؛ دود سیگار را هم وارد خانه نکن.</div>
   </div>
  </div>}
  {index===5&&<div style={{...panel,padding:"26px 30px",textAlign:"center",background:"linear-gradient(135deg,rgba(7,22,14,.86),rgba(7,22,14,.48))"}}>
   <div style={{fontSize:18,color:gold,fontWeight:900,letterSpacing:1}}>روایت کوتاه از یک اصل مهم تندرستی</div>
   <div style={{fontSize:29,fontWeight:900,marginTop:10}}>هوای بهتر، انتخابی آگاهانه</div>
   <div style={{width:220,height:2,background:"linear-gradient(90deg,transparent,"+gold+",transparent)",margin:"16px auto"}}/>
   <div style={{fontSize:19,color:ivory}}>همراه سبک زندگی سالم</div>
  </div>}
 </div>;
};
