import type { Meta, StoryObj } from '@storybook/react';
import SignalMeter from './SignalMeter';

const meta = {
  title: 'Comms/SignalMeter',
  component: SignalMeter,
  parameters: {
    layout: 'padded',
  },
  argTypes: {
    signalStrength: { control: { type: 'range', min: 0, max: 100 }, description: 'Raven Link strength' },
  },
} satisfies Meta<typeof SignalMeter>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Interactive: Story = {
  args: {
    signalStrength: 85,
  },
};

export const StrongLink: Story = {
  args: {
    signalStrength: 100,
  },
};

export const Interference: Story = {
  args: {
    signalStrength: 50,
  },
};

export const Disconnected: Story = {
  args: {
    signalStrength: 15,
  },
};
