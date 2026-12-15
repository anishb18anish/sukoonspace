import React from "react";
import AuraAudioEngine from "./AuraAudioEngine";
export type { AudioEQPreset, AuraAudioEngineProps as AuraAudioPlayerProps } from "./AuraAudioEngine";
export { EQ_PRESETS } from "./AuraAudioEngine";

export default function AuraAudioPlayer(props: any) {
  return <AuraAudioEngine {...props} />;
}
