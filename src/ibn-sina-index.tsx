import React from "react";
import {Composition, registerRoot} from "remotion";
import {IbnSinaReel} from "./IbnSinaReel";

const IbnSinaRoot: React.FC = () => (
  <Composition
    id="IbnSinaReel"
    component={IbnSinaReel}
    durationInFrames={900}
    fps={30}
    width={1080}
    height={1920}
  />
);

registerRoot(IbnSinaRoot);
