import React from "react";
import {AbsoluteFill, Audio, OffthreadVideo, Sequence, staticFile, interpolate, useCurrentFrame, useVideoConfig} from "remotion";

const scenes = [
  {file:"manuscript.mp4", kicker:"میراث پزشکی ایران", title:"ابن‌سینا؛ سه اصل برای حفظ تندرستی", sub:"نگاهی تاریخی به آموزه‌های کتاب قانون"},
  {file:"walking.mp4", kicker:"اصل نخست", title:"حرکتِ متناسب", sub:"فعالیت متناسب با توان بدن؛ نه بی‌تحرکی و نه افراط."},
  {file:"food.mp4", kicker:"اصل دوم", title:"خوراکِ سنجیده", sub:"توجه به کیفیت و اندازهٔ خوراک و نوشیدنی."},
  {file:"sleep.mp4", kicker:"اصل سوم", title:"نظمِ خواب و بیداری", sub:"خواب منظم، بخشی از تدبیر زندگی روزانه."},
  {file:"manuscript.mp4", kicker:"عطاری بهشت", title:"میراث حکیمان؛ نگاهی آگاهانه", sub:"بازخوانی تاریخی است؛ نه نسخهٔ درمانی امروزی."}
];

const gold = "#D8B66A";
const sleepScene = (file:string) => file === "sleep.mp4";
const ivory = "#F5F0E5";
const font = '"Noto Naskh Arabic", "Noto Sans Arabic", sans-serif';

const Scene: React.FC<{item: typeof scenes[number]; index:number}> = ({item,index}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const duration = 180;
  const fade = interpolate(frame,[0,18,duration-18,duration],[0,1,1,0],{extrapolateLeft:"clamp",extrapolateRight:"clamp"});
  const zoom = interpolate(frame,[0,duration],[1.08,1.0],{extrapolateRight:"clamp"});
  const rise = interpolate(frame,[0,30],[36,0],{extrapolateRight:"clamp"});
  return <AbsoluteFill style={{background:"#08150E"}}>
    <OffthreadVideo src={staticFile("assets/"+item.file)} muted style={{width:"100%",height:"100%",objectFit:"cover",transform:`scale(${zoom})`,filter:sleepScene(item.file)?"brightness(1.28) saturate(1.08)":"none"}}/>
    <AbsoluteFill style={{background:sleepScene(item.file)?"linear-gradient(180deg,rgba(4,13,8,.05) 0%,rgba(4,13,8,.02) 35%,rgba(4,13,8,.58) 100%)":"linear-gradient(180deg,rgba(4,13,8,.16) 0%,rgba(4,13,8,.08) 35%,rgba(4,13,8,.86) 100%)"}}/>
    <div style={{position:"absolute",top:0,left:0,right:0,height:7,background:`linear-gradient(90deg,transparent,${gold},transparent)`}}/>
    <div style={{position:"absolute",top:88,left:72,right:72,textAlign:"center",direction:"rtl",fontFamily:font,color:ivory,opacity:fade}}>
      <span style={{display:"inline-block",padding:"12px 25px",border:"1px solid rgba(216,182,106,.65)",borderRadius:99,background:"rgba(8,23,15,.55)",fontSize:26,fontWeight:800,color:gold}}>{item.kicker}</span>
    </div>
    <div style={{position:"absolute",left:78,right:78,bottom:360,textAlign:"center",direction:"rtl",fontFamily:font,opacity:fade,transform:`translateY(${rise}px)`}}>
      <div style={{fontSize:index===0?72:86,lineHeight:1.5,fontWeight:900,color:ivory,textShadow:"0 5px 30px rgba(0,0,0,.65)"}}>{item.title}</div>
      <div style={{margin:"24px auto 0",maxWidth:1040,fontSize:34,lineHeight:1.9,color:"#FFF9EE",fontWeight:600,textShadow:"0 3px 18px rgba(0,0,0,.7)"}}>{item.sub}</div>
      <div style={{height:3,width:260,margin:"32px auto 0",background:gold,boxShadow:"0 0 24px rgba(216,182,106,.5)"}}/>
    </div>
    <div style={{position:"absolute",bottom:118,left:75,right:75,display:"flex",justifyContent:"space-between",alignItems:"center",fontFamily:font,color:ivory,fontSize:20,direction:"rtl",opacity:fade}}>
      <span>عطاری بهشت</span><span style={{direction:"ltr",fontFamily:"Arial"}}>@attaribehesht.ir</span>
    </div>
  </AbsoluteFill>;
};

export const IbnSinaReel: React.FC = () => <AbsoluteFill style={{background:"#08150E"}}>
  {scenes.map((item,index)=><Sequence key={item.file+index} from={index*180} durationInFrames={180}><Scene item={item} index={index}/></Sequence>)}
  <Audio src={staticFile("assets/ibn-sina-voice.mp3")} volume={1}/>
</AbsoluteFill>;
