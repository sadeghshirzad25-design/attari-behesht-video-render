import React from "react";
import {registerRoot, Composition} from "remotion";
import {NutritionReel} from "./NutritionReel";
import {NUTRITION_DURATIONS} from "./nutrition-timing";
const NutritionRoot: React.FC = () => <Composition id="NutritionReel" component={NutritionReel} durationInFrames={NUTRITION_DURATIONS.reduce((a,b)=>a+b,0)} fps={30} width={1080} height={1920}/>;
registerRoot(NutritionRoot);
