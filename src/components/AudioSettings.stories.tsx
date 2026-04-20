import type { Meta, StoryObj } from '@storybook/react';
import { AudioSettings } from './AudioSettings';

const meta = {
  title: 'Settings/AudioSettings',
  component: AudioSettings,
  parameters: {
    layout: 'centered',
  },
  argTypes: {
    bgmVolume: { control: { type: 'range', min: 0, max: 1, step: 0.1 }, description: 'Background Music Volume' },
    sfxVolume: { control: { type: 'range', min: 0, max: 1, step: 0.1 }, description: 'Sound Effects Volume' },
  },
} satisfies Meta<typeof AudioSettings>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Interactive: Story = {
  args: {
    bgmVolume: 0.3,
    sfxVolume: 0.6,
  },
};

export const Muted: Story = {
  args: {
    bgmVolume: 0,
    sfxVolume: 0,
  },
};
