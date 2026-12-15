import React from "react";
import {EditorialMotion} from "./EditorialMotion";
import {AbsoluteFill,Audio,Img,OffthreadVideo,Sequence,staticFile,interpolate,spring,useCurrentFrame,useVideoConfig} from "remotion";
const defaultClips=[
{file:"pexels-7234465.mp4",kicker:"عطر میوه‌های زمستانی",title:"به تازه؛ فراتر از مربا",sub:"یک نوشیدنی ساده و خوش‌عطر برای روزهای سرد.",spoken:"به تازه فقط برای مربا نیست.",tag:"به تازه"},
{file:"pexels-7525923.mp4",kicker:"یک ترکیب ساده",title:"به تازه و آب داغ",sub:"چند برش به تازه را با آب داغ دم کنید.",spoken:"با عطر طبیعی و طعمی دل‌نشین،",tag:"دم‌آوری"},
{file:"pexels-6095594.mp4",kicker:"زمان بدهید تا عطر آزاد شود",title:"چند دقیقه صبر کنید",sub:"دمای آب و زمان دم‌آوری، طعم نهایی را تغییر می‌دهد.",spoken:"برای عطر بهتر، فرصت دم‌کشیدن بدهید.",tag:"عطر"},
{file:"pexels-5480206.mp4",kicker:"یک نکته مهم",title:"خوراکی است، نه دارو",sub:"برای درمان بیماری، به نوشیدنی‌ها تکیه نکنید.",spoken:"در مصرف خوراکی هم آگاهانه آگاهی کنید",tag:"انتخاب"},
{file:"pexels-5480208.mp4",kicker:"پیش از آماده‌سازی",title:"به را بشویید و دانه‌ها را جدا کنید",sub:"از میوه سالم و مناسب مصرف خوراکی استفاده کنید.",spoken:"یک یادآوری:",tag:"نکته"},
{file:"pexels-5480231.mp4",kicker:"برای انتخابی آگاهانه‌تر",title:"عطاری بهشت",sub:"برای انتخابی آگاهانه‌تر، کنار شماییم.",spoken:"نوشیدنی دل‌چسب؛ نه درمان بیماری.",tag:"همراه شما"}];
const gold="#D8B66A",ivory="#F5F0E5",deep="#0A1710";
const rtl={fontFamily:'"Noto Naskh Arabic", "Noto Sans Arabic", sans-serif',direction:"rtl" as const,textAlign:"right" as const};
const Scene:React.FC<{item:typeof defaultClips[number];index:number}>=({item,index})=>{
 const frame=useCurrentFrame(),{fps}=useVideoConfig();
 const enter=spring({frame,fps,config:{damping:19,stiffness:88,mass:.85}});
 const opacity=interpolate(frame,[0,12,72,90],[0,1,1,0],{extrapolateLeft:"clamp",extrapolateRight:"clamp"});
 const lift=interpolate(enter,[0,1],[66,0]),zoom=interpolate(frame,[0,90],[1.13,1.035]);
 const line=interpolate(frame,[0,45,90],[0,260,330],{extrapolateLeft:"clamp",extrapolateRight:"clamp"});
 const glow=interpolate(frame,[0,45,90],[.15,.42,.12],{extrapolateLeft:"clamp",extrapolateRight:"clamp"});
 const logoSize=index===5?142:92;
 return <AbsoluteFill>
 <OffthreadVideo src={staticFile("assets/"+item.file)} muted startFrom={0} style={{width:"100%",height:"100%",objectFit:"cover",transform:"scale("+zoom+")"}}/>
 <AbsoluteFill style={{background:"linear-gradient(180deg,rgba(5,16,10,.64) 0%,rgba(5,16,10,.05) 34%,rgba(5,16,10,.20) 52%,rgba(4,13,8,.94) 100%)"}}/>
 <AbsoluteFill style={{background:"radial-gradient(ellipse at 50% 62%,rgba(216,182,106,"+glow+"),transparent 62%)"}}/>
 <EditorialMotion index={index} frame={frame} fps={fps}/>
 <div style={{position:"absolute",top:82,left:76,right:76,display:"flex",alignItems:"center",justifyContent:"space-between",color:ivory,...rtl}}>
  <div style={{display:"flex",alignItems:"center",gap:14}}>
   <Img src={staticFile("assets/logo.webp")} style={{width:logoSize,height:logoSize,objectFit:"contain",flexShrink:0}}/>
   <div><div style={{fontSize:29,fontWeight:900,lineHeight:1.35}}>عطاری بهشت</div><div style={{fontSize:13,opacity:.72}}>انتخاب آگاهانه، زندگی سالم</div></div>
  </div>
  <div style={{display:"flex",alignItems:"center",gap:12,fontSize:18,fontWeight:700}}><span style={{color:gold}}>۰{index+1}</span><span style={{width:34,height:1,background:"rgba(245,240,229,.55)"}}/><span style={{opacity:.72}}>۰۶</span></div>
 </div>
 <div style={{position:"absolute",top:190,left:76,right:76,height:1,background:"rgba(245,240,229,.30)"}}/>
 <div style={{position:"absolute",top:224,left:76,right:76,display:"flex",justifyContent:"flex-end",opacity,...rtl}}><span style={{borderRight:"3px solid "+gold,paddingRight:16,color:ivory,fontSize:22,fontWeight:700}}>{item.kicker}</span></div>
 <div style={{position:"absolute",left:76,right:76,bottom:275,opacity,transform:"translateY("+lift+"px)",...rtl}}>
  <div style={{display:"inline-flex",alignItems:"center",gap:10,marginBottom:20,color:gold,fontSize:17,fontWeight:800}}><span style={{width:24,height:1,background:gold}}/><span>{item.tag}</span></div>
  <div style={{fontSize:index===5?96:79,lineHeight:1.42,fontWeight:900,color:ivory,textShadow:"0 6px 30px rgba(0,0,0,.48)",maxWidth:920}}>{item.title}</div>
  <div style={{marginTop:18,fontSize:30,lineHeight:1.85,color:"rgba(250,246,236,.96)",fontWeight:500,maxWidth:870,textShadow:"0 3px 18px rgba(0,0,0,.45)"}}>{item.sub}</div>
  <div style={{marginTop:30,width:line,height:3,background:"linear-gradient(90deg,rgba(216,182,106,.12),"+gold+")",marginLeft:"auto"}}/>
 </div>
 <div style={{position:"absolute",bottom:166,left:82,right:82,display:"flex",justifyContent:"center",opacity,transform:"translateY("+interpolate(enter,[0,1],[18,0])+"px)"}}><div style={{maxWidth:900,padding:"13px 28px",borderRadius:18,background:"rgba(7,19,12,.66)",border:"1px solid rgba(216,182,106,.48)",boxShadow:"0 10px 36px rgba(0,0,0,.22)",color:ivory,fontSize:27,lineHeight:1.75,fontWeight:700,textAlign:"center",direction:"rtl",fontFamily:'"Noto Naskh Arabic", "Noto Sans Arabic", sans-serif'}}>{item.spoken}</div></div>\n <div style={{position:"absolute",bottom:96,left:76,right:76,display:"flex",justifyContent:"space-between",alignItems:"center",color:"rgba(245,240,229,.92)",fontSize:17,...rtl}}>
  <span>فسا · بلوار صاحب‌الزمان</span><span style={{direction:"ltr",fontFamily:"Arial,sans-serif",letterSpacing:1.2,fontSize:16}}>0917 555 0040</span><span style={{direction:"ltr",fontFamily:"Arial,sans-serif",letterSpacing:1.2,fontSize:14}}>ATTARI BEHESHT</span>
 </div>
 <div style={{position:"absolute",top:260,right:30,bottom:260,width:1,background:"rgba(216,182,106,.48)"}}/>
 <div style={{position:"absolute",top:260,right:21,width:19,height:19,borderRadius:20,border:"1px solid "+gold,background:"rgba(216,182,106,.18)"}}/>
 <div style={{position:"absolute",bottom:260,right:21,width:19,height:19,borderRadius:20,border:"1px solid "+gold,background:"rgba(216,182,106,.18)"}}/>
 <div style={{position:"absolute",top:0,left:0,right:0,height:7,background:"linear-gradient(90deg,transparent,"+gold+",transparent)",opacity:.95}}/>
 <div style={{position:"absolute",bottom:0,left:0,right:0,height:5,background:"linear-gradient(90deg,transparent,rgba(216,182,106,.7),transparent)"}}/>
 </AbsoluteFill>;
};
export const AttariReel:React.FC<{scenes?:typeof defaultClips;voiceover?:string}>=({scenes=defaultClips,voiceover="assets/voiceover.mp3"})=> <AbsoluteFill style={{background:deep}}>
 {scenes.map((item,index)=><Sequence key={item.file} from={index*120} durationInFrames={120}><Scene item={item} index={index}/></Sequence>)}
 <Audio src={staticFile(voiceover)} volume={1}/>
</AbsoluteFill>;