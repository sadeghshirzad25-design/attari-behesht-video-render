import React from "react";
import {registerRoot} from "remotion";
import {Composition} from "remotion";
import {AttariReel} from "./Root";
import {IbnSinaReel} from "./IbnSinaReel";
import {RaziReel} from "./RaziReel";
import {IranMedicineReel} from "./IranMedicineReel";
import {IRAN_MEDICINE_DURATIONS} from "./iran-medicine-timing";
import {BiruniReel} from "./BiruniReel";
import {BIRUNI_DURATIONS} from "./biruni-timing";
import {JORJANI_DURATIONS} from "./jorjani-timing";
import {JorjaniReel} from "./JorjaniReel";
import {RAZI_DURATIONS} from "./razi-timing";
import {AirHealthReel} from "./AirHealthReel";
import {AIR_HEALTH_DURATIONS} from "./air-health-timing";
import {SleepWakefulnessReel} from "./SleepWakefulnessReel";
import {NutritionReel} from "./NutritionReel";
import {NUTRITION_DURATIONS} from "./nutrition-timing";
import {SLEEP_WAKE_DURATIONS} from "./sleep-wakefulness-timing";
import {LiverReel,LIVER_TOTAL_FRAMES} from "./LiverReel";
import {LIVER_DURATIONS} from "./liver-timing";
const RemotionRoot:React.FC=()=> <>
  <Composition id="AttariReel" component={AttariReel} durationInFrames={720} fps={30} width={1080} height={1920}/>
  <Composition id="IbnSinaReel" component={IbnSinaReel} durationInFrames={900} fps={30} width={1080} height={1920}/>
  <Composition id="RaziReel" component={RaziReel} durationInFrames={RAZI_DURATIONS.reduce((a,b)=>a+b,0)} fps={30} width={1080} height={1920}/>
  <Composition id="JorjaniReel" component={JorjaniReel} durationInFrames={JORJANI_DURATIONS.reduce((a,b)=>a+b,0)} fps={30} width={1080} height={1920}/>
  <Composition id="IranMedicineReel" component={IranMedicineReel} durationInFrames={IRAN_MEDICINE_DURATIONS.reduce((a,b)=>a+b,0)} fps={30} width={1080} height={1920}/>
  <Composition id="BiruniReel" component={BiruniReel} durationInFrames={BIRUNI_DURATIONS.reduce((a,b)=>a+b,0)} fps={30} width={1080} height={1920}/>
  <Composition id="AirHealthReel" component={AirHealthReel} durationInFrames={AIR_HEALTH_DURATIONS.reduce((a,b)=>a+b,0)} fps={30} width={1080} height={1920}/>
  <Composition id="SleepWakefulnessReel" component={SleepWakefulnessReel} durationInFrames={SLEEP_WAKE_DURATIONS.reduce((a,b)=>a+b,0)} fps={30} width={1080} height={1920}/>
  <Composition id="NutritionReel" component={NutritionReel} durationInFrames={NUTRITION_DURATIONS.reduce((a,b)=>a+b,0)} fps={30} width={1080} height={1920}/>
  <Composition id="LiverReel" component={LiverReel} durationInFrames={LIVER_DURATIONS.reduce((a,b)=>a+b,0)+60} fps={30} width={1080} height={1920}/>
</>;
registerRoot(RemotionRoot);
