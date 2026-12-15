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
      {["تب", "بدن‌درد", "خستگی شدید"].map((item, i) => <div key={item} style={{padding: "22px 28px", minWidth: 190, textAlign: "center",
        borderRadius: 22, background: "linear-gradient(145deg,rgba(18,39,28,.9),rgba(5,17,11,.78))",
        border: "1px solid rgba(216,182,106,.52)", color: ivory, fontFamily: font, fontSize: 29, fontWeight: 900,
        boxShadow: "0 18px 55px rgba(0,0,0,.28)", transform: `translateY(${Math.sin((frame+i*8)/8)*7}px) scale(${.94+entrance*.06})`}}>
        <span style={{display: "block", width: 10, height: 10, borderRadius: 20, margin: "0 auto 12px", background: gold, boxShadow: "0 0 20px rgba(216,182,106,.75)"}}/>{item}
      </div>)}
    </div>}
    {index === 3 && <div style={{display: "flex", alignItems: "center", justifyContent: "center", gap: 26, width: "100%"}}>
      <div style={{...card, flex: "0 1 560px", display: "flex", alignItems: "center", gap: 24}}>
        <div style={{width: 76, height: 104, border: "3px solid rgba(216,182,106,.9)", borderTop: "0", borderRadius: "8px 8px 24px 24px",
          background: "linear-gradient(180deg,rgba(216,182,106,.08),rgba(216,182,106,.34))", position: "relative", overflow: "hidden",
          transform: `translateY(${Math.sin(frame/8)*5}px)`}}>
          <div style={{position: "absolute", left: 0, right: 0, bottom: 0, height: `${38+Math.sin(frame/9)*5}%`,
            background: "linear-gradient(180deg,rgba(216,182,106,.28),rgba(216,182,106,.72))"}}/>
        </div>
        <div><div style={label}>مراقبت حمایتی</div><div style={headline}>استراحت + مایعات</div></div>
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
    </div>}
  </div>;
};
