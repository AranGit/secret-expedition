import React from "react";
import { AudioContext } from "../../src/context/AudioContext";

export const withAudioContext = (Story: any, context: any) => {
  const { args } = context;
  const { bgmVolume: paramBGM = 0.3, sfxVolume: paramSFX = 0.6 } = context.parameters;

  const activeBGM = args.bgmVolume !== undefined ? args.bgmVolume : paramBGM;
  const activeSFX = args.sfxVolume !== undefined ? args.sfxVolume : paramSFX;

  return (
    <AudioContext.Provider
      value={{
        bgmVolume: activeBGM,
        sfxVolume: activeSFX,
        setBgmVolume: (v) => console.log("[Storybook Audio] setBgmVolume:", v),
        setSfxVolume: (v) => console.log("[Storybook Audio] setSfxVolume:", v),
        playSFX: (type) => console.log("[Storybook Audio] playSFX:", type),
        playBGM: () => console.log("[Storybook Audio] playBGM"),
        stopBGM: () => console.log("[Storybook Audio] stopBGM"),
      }}
    >
      <Story />
    </AudioContext.Provider>
  );
};
