import type { Preview } from "@storybook/react";
import React from 'react';
import '../src/app/globals.css';
import { withGameContext } from './decorators/withGameContext';
import { withAudioContext } from './decorators/withAudioContext';

// Custom font classes mock since we bypass Next.js layout
const medievalFontClass = "medievalsharp-mock";
const vt323FontClass = "vt323-mock";
const silkscreenFontClass = "silkscreen-mock";

const preview: Preview = {
  parameters: {
    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/i,
      },
    },
    backgrounds: {
      default: 'dark',
      values: [
        { name: 'dark', value: '#1a1410' }, // Medieval theme background
        { name: 'light', value: '#e8dcc8' },
      ],
    },
    nextjs: {
      appDirectory: true,
      navigation: {
        pathname: '/',
        query: {},
      },
    },
  },
  decorators: [
    withAudioContext,
    withGameContext,
    (Story) => (
      <div className={`${medievalFontClass} ${vt323FontClass} ${silkscreenFontClass} h-full antialiased font-body text-primary`}>
        <style dangerouslySetInnerHTML={{__html: `
          .medievalsharp-mock { --font-display: 'MedievalSharp', cursive; }
          .vt323-mock { --font-mono: 'VT323', monospace; }
          .silkscreen-mock { --font-body: 'Silkscreen', cursive; }
          
          /* Need to load fonts via Google Fonts for Storybook since next/font is bypassed */
          @import url('https://fonts.googleapis.com/css2?family=MedievalSharp&family=Silkscreen:wght@400;700&family=VT323&display=swap');
        `}} />
        <Story />
      </div>
    ),
  ],
};

export default preview;
