import React from "react";
import {interpolate, spring} from "remotion";

type Props = {index: number; frame: number; fps: number};
const gold = "#D8B66A";
const ivory = "#F5F0E5";
const font = '"Noto Naskh Arabic", "Noto Sans Arabic", sans-serif';

const card: React.CSSProperties = {
  flex: 1, minWidth: 0, padding: "25px 28px", borderRadius: 24,
  background: "linear-gradient(145deg, rgba(17,38,27,.88), rgba(5,17,11,.76))",
  border: "1px solid rgba(216,182,106,.52)",
  boxShadow: "0 22px 70px rgba(0,0,0,.32), inset 0 1px 0 rgba(255,255,255,.08)",
  backdropFilter: "blur(18px)", color: ivory, direction: "rtl",
  fontFamily: font, textAlign: "right"
};
const label: React.CSSProperties = {color: gold, fontSize: 20, fontWeight: 800, letterSpacing: .2, marginBottom: 10};
const headline: React.CSSProperties = {color: ivory, fontSize: 34, lineHeight: 1.5, fontWeight: 900};

export const EditorialMotion: React.FC<Props> = ({index, frame, fps}) => {
  const entrance = spring({frame: Math.max(0, frame - 7), fps, config: {damping: 17, stiffness: 92, mass: .72}});
  const opacity = interpolate(frame, [0, 9, 76, 90], [0, 1, 1, 0], {extrapolateLeft: "clamp", extrapolateRight: "clamp"});
  const lift = interpolate(entrance, [0, 1], [42, 0]);
  const pulse = 1 + Math.sin(frame / 7) * .035;
  const common: React.CSSProperties = {position: "absolute", top: "39%", left: 76, right: 76, zIndex: 3,
    display: "flex", alignItems: "center", justifyContent: "center", gap: 18,
    opacity, transform: `translateY(${lift}px)`, pointerEvents: "none"};

  return <div style={common}>
    {index === 0 && <div style={{width: "100%", textAlign: "center", direction: "rtl", fontFamily: font}}>
      <div style={{display: "inline-flex", alignItems: "center", gap: 15, padding: "20px 34px", borderRadius: 999,
        background: "rgba(8,23,15,.78)", border: "1px solid rgba(216,182,106,.55)",
        boxShadow: "0 18px 55px rgba(0,0,0,.3)", color: ivory, transform: `scale(${pulse})`}}>
        <span style={{width: 12, height: 12, borderRadius: 20, background: gold, boxShadow: "0 0 24px rgba(216,182,106,.9)"}}/>
        <span style={{fontSize: 31, fontWeight: 900}}>دو بیماری؛ دو الگوی متفاوت</span>
      </div>
      <div style={{height: 2, width: 300, margin: "18px auto 0", background: "linear-gradient(90deg,transparent,"+gold+",transparent)"}}/>
    </div>}
    {index === 1 && <div style={{display: "flex", width: "100%", gap: 18, direction: "rtl"}}>
      <div style={{...card, transform: `translateX(${(1-entrance)*34}px)`}}>
        <div style={label}>سرماخوردگی</div><div style={headline}>اغلب تدریجی</div>
        <div style={{height: 5, marginTop: 18, borderRadius: 8, background: "linear-gradient(90deg,rgba(216,182,106,.18),"+gold+")", transformOrigin: "right", transform: `scaleX(${entrance})`}}/>
      </div>
      <div style={{...card, transform: `translateX(${(1-entrance)*-34}px)`}}>
        <div style={label}>آنفولانزا</div><div style={headline}>معمولاً ناگهانی‌تر</div>
        <div style={{height: 5, marginTop: 18, borderRadius: 8, background: "linear-gradient(90deg,rgba(216,182,106,.18),"+gold+")", transformOrigin: "right", transform: `scaleX(${entrance})`}}/>
      </div>
    </div>}
    {index === 2 && <div style={{display: "flex", justifyContent: "center", gap: 16, width: "100%", direction: "rtl"}}>
      {["سرفه", "آبریزش بینی", "گلودرد"].map((item, i) => {
        const badgeIn = spring({frame: Math.max(0, frame - 9 - i * 6), fps, config: {damping: 14, stiffness: 110, mass: .62}});
        const breathe = 1 + Math.sin((frame + i * 9) / 10) * .018;
        return <div key={item} style={{padding: "24px 24px", minWidth: 188, textAlign: "center",
          borderRadius: 24, background: "linear-gradient(145deg,rgba(18,39,28,.94),rgba(5,17,11,.84))",
          border: "1px solid rgba(216,182,106,.62)", color: ivory, fontFamily: font, fontSize: 28, fontWeight: 900,
          boxShadow: "0 20px 58px rgba(0,0,0,.34), inset 0 1px 0 rgba(255,255,255,.1)",
          opacity: badgeIn, transform: `translateY(${(1-badgeIn)*34}px) scale(${(.92+badgeIn*.08)*breathe})`}}>
          <span style={{display: "block", width: 11, height: 11, borderRadius: 20, margin: "0 auto 13px", background: gold,
            boxShadow: `0 0 ${12 + Math.sin(frame/7+i)*5}px rgba(216,182,106,.8)`}}/>{item}
        </div>;
      })}
    </div>}
    {index === 3 && <div style={{position:"absolute",inset:-520,display:"flex",alignItems:"center",justifyContent:"center",overflow:"hidden",
      background:"radial-gradient(ellipse at 50% 48%,rgba(36,79,51,.74),rgba(8,24,16,.22) 46%,transparent 72%)"}}>
      {[0,1,2].map(i=><div key={i} style={{position:"absolute",width:560+i*190,height:560+i*190,borderRadius:"50%",
        border:"1px solid rgba(216,182,106,"+(.25-i*.055)+")",transform:`rotate(${frame*(i%2===0?0.18:-0.12)+i*28}deg) scale(${1+Math.sin(frame/16+i)*.025})`,
        boxShadow:"0 0 42px rgba(216,182,106,.055)"}}/>)}
      <div style={{...card,position:"relative",zIndex:2,flex:"0 1 900px",padding:"54px 58px",display:"flex",alignItems:"center",justifyContent:"space-between",gap:42,
        borderRadius:34,background:"linear-gradient(135deg,rgba(18,47,31,.96),rgba(5,19,12,.94))",
        boxShadow:"0 34px 100px rgba(0,0,0,.52),inset 0 1px 0 rgba(255,255,255,.12)"}}>
        <div style={{flex:"1 1 auto"}}>
          <div style={{...label,fontSize:24,marginBottom:16}}>مراقبت حمایتی</div>
          <div style={{...headline,fontSize:54,lineHeight:1.55}}>استراحت و مایعات</div>
          <div style={{marginTop:18,color:"rgba(245,240,229,.9)",fontSize:25,lineHeight:1.9}}>
            در روزهای بیماری، بدن به استراحت و دریافت مایعات کافی نیاز دارد.
          </div>
          <div style={{display:"flex",gap:12,marginTop:26,flexWrap:"wrap"}}>
            {["آب کافی","استراحت","ماندن در خانه"].map((x,i)=><span key={x} style={{padding:"11px 18px",borderRadius:99,
              border:"1px solid rgba(216,182,106,.48)",background:"rgba(216,182,106,.08)",fontSize:20,color:ivory,
              transform:`translateY(${Math.sin(frame/8+i)*4}px)`}}>{x}</span>)}
          </div>
        </div>
        <div style={{position:"relative",width:210,height:290,flex:"0 0 210px",display:"flex",alignItems:"center",justifyContent:"center",
          transform:`translateY(${Math.sin(frame/10)*7}px) rotate(${Math.sin(frame/17)*1.5}deg)`}}>
          <div style={{position:"absolute",width:230,height:230,borderRadius:"50%",border:"1px solid rgba(216,182,106,.26)",
            boxShadow:"0 0 60px rgba(216,182,106,.13)",transform:`scale(${1+Math.sin(frame/13)*.045})`}}/>
          <div style={{position:"absolute",top:42,left:52,width:108,height:178,border:"4px solid rgba(245,240,229,.88)",
            borderTop:"0",borderRadius:"8px 8px 34px 34px",overflow:"hidden",
            background:"linear-gradient(120deg,rgba(255,255,255,.18),rgba(255,255,255,.02) 42%,rgba(216,182,106,.12))",
            boxShadow:"inset 0 0 25px rgba(255,255,255,.1),0 22px 50px rgba(0,0,0,.34)"}}>
            <div style={{position:"absolute",left:0,right:0,bottom:0,height:`${54+Math.sin(frame/9)*4}%`,
              background:"linear-gradient(180deg,rgba(240,202,123,.56),rgba(177,111,43,.9))",borderTop:"2px solid rgba(255,237,192,.78)"}}/>
            {[0,1,2].map(i=><div key={i} style={{position:"absolute",top:14+i*18,left:18+i*24,width:3,height:42,
              borderRadius:99,background:"rgba(255,247,225,.72)",opacity:.75-i*.14,
              transform:`translateY(${-frame*.55-i*8}px) rotate(${(i-1)*12}deg)`}}/>)}
          </div>
          <div style={{position:"absolute",top:24,left:84,width:42,height:18,borderRadius:"50%",
            background:"rgba(216,182,106,.18)",filter:"blur(10px)",transform:`translateY(${Math.sin(frame/7)*10}px)`}}/>
          {[0,1,2,3].map(i=><div key={i} style={{position:"absolute",left:18+i*46,top:220+(i%2)*18,width:25,height:12,
            borderRadius:"100% 0 100% 0",background:"linear-gradient(135deg,#B7C58B,#476B45)",
            transform:`rotate(${i%2?34:-28}deg) translateY(${Math.sin(frame/8+i)*5}px)`,opacity:.9}}/>)}
        </div>
      </div>
    </div>}
    {index === 4 && <div style={{...card, width: "100%", maxWidth: 820, margin: "0 auto", textAlign: "center", borderColor: "rgba(216,182,106,.72)"}}>
      <div style={{display: "inline-flex", alignItems: "center", justifyContent: "center", width: 42, height: 42, borderRadius: 50,
        border: "1px solid "+gold, color: gold, fontSize: 27, fontWeight: 900, marginBottom: 10, transform: `scale(${pulse})`}}>!</div>
      <div style={label}>در این گروه‌ها پیگیری زودهنگام مهم است</div>
      <div style={{display: "flex", justifyContent: "center", gap: 12, flexWrap: "wrap"}}>
        {["سالمندان", "بارداری", "بیماری زمینه‌ای"].map(x => <span key={x} style={{padding: "10px 18px", borderRadius: 99,
          border: "1px solid rgba(216,182,106,.42)", color: ivory, fontSize: 23, fontWeight: 800}}>{x}</span>)}
      </div>
      <div style={{marginTop: 18, padding: "12px 18px", borderRadius: 14, background: "linear-gradient(90deg,rgba(112,35,27,.82),rgba(78,24,20,.9))",
        border: "1px solid rgba(255,210,190,.35)", color: "#FFF3EC", fontSize: 21, fontWeight: 900}}>
        تنگی نفس یا درد قفسه سینه؟ کمک پزشکی فوری.
      </div>
    </div>}
    {index === 5 && <div style={{display: "flex", alignItems: "center", justifyContent: "center", gap: 34, width: "100%", direction: "rtl"}}>
      <div style={{...card, flex: "1 1 560px", padding: "30px 34px"}}>
        <div style={label}>در عطاری بهشت</div>
        <div style={headline}>گیاهان را آگاهانه انتخاب کنیم</div>
        <div style={{marginTop: 12, color: "rgba(245,240,229,.9)", fontSize: 22, lineHeight: 1.8}}>
          نوشیدنی گرم می‌تواند همراه مراقبت روزمره باشد؛ نه جایگزین تشخیص و درمان.
        </div>
        <div style={{display: "flex", gap: 10, flexWrap: "wrap", marginTop: 20}}>
          {["نوشیدنی گرم", "انتخاب آگاهانه", "بدون ادعای درمان"].map((x, i) => <span key={x} style={{padding: "9px 15px", borderRadius: 99,
            border: "1px solid rgba(216,182,106,.48)", color: ivory, fontSize: 18, fontWeight: 800,
            background: "rgba(216,182,106,.08)", transform: `translateY(${Math.sin(frame/9+i)*3}px)`}}>{x}</span>)}
        </div>
      </div>
      <div style={{position: "relative", width: 230, height: 280, flex: "0 0 230px", transform: `translateY(${Math.sin(frame/12)*6}px)`}}>
        <div style={{position: "absolute", right: 9, top: 96, width: 54, height: 62, border: `9px solid ${gold}`,
          borderLeft: 0, borderRadius: "0 28px 28px 0", opacity: .9, transform: `rotate(${Math.sin(frame/15)*3}deg)`}}/>
        <div style={{position: "absolute", top: 88, left: 22, width: 166, height: 148, overflow: "hidden",
          borderRadius: "16px 16px 48px 48px", border: "3px solid rgba(245,240,229,.78)",
          background: "linear-gradient(135deg,rgba(245,240,229,.28),rgba(216,182,106,.08) 48%,rgba(10,35,21,.58))",
          boxShadow: "inset 0 0 26px rgba(245,240,229,.16),0 25px 60px rgba(0,0,0,.38)", backdropFilter: "blur(8px)"}}>
          <div style={{position: "absolute", left: 0, right: 0, bottom: 0, height: `${54+Math.sin(frame/11)*2}%`,
            background: "linear-gradient(180deg,rgba(216,182,106,.52),rgba(153,91,36,.88))", borderTop: "2px solid rgba(255,230,174,.72)"}}/>
          <div style={{position: "absolute", left: 0, right: 0, top: 22, height: 2, background: "rgba(255,239,202,.24)"}}/>
        </div>
        <div style={{position: "absolute", left: 4, right: 4, top: 232, height: 17, borderRadius: "50%",
          background: "linear-gradient(180deg,rgba(245,240,229,.78),rgba(216,182,106,.3))", boxShadow: "0 12px 25px rgba(0,0,0,.3)"}}/>
        {[0,1,2].map(i => <div key={i} style={{position: "absolute", top: `${36-i*11}px`, left: `${67+i*29}px`, width: 22, height: 38,
          borderLeft: "3px solid rgba(245,240,229,.76)", borderRadius: "50%", opacity: .72-i*.12,
          transform: `translateY(${Math.sin(frame/7+i*2)*8}px) rotate(${(i-1)*13+Math.sin(frame/10+i)*5}deg) scaleX(${.8+Math.sin(frame/8+i)*.12})`}}/>)}
        {[0,1,2,3].map(i => <span key={i} style={{position: "absolute", left: `${8+i*12}%`, top: `${150+(i%2)*30}px`, width: 34, height: 17,
          borderRadius: "100% 0 100% 0", background: "linear-gradient(135deg,#A9B77D,#34583B)",
          boxShadow: "0 5px 12px rgba(0,0,0,.24)", transform: `rotate(${i%2===0?-34:28}deg) translateY(${Math.sin(frame/9+i)*7}px)`}}/>)}
      </div>
    </div>}
  </div>;
};
