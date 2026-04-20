import type { Meta, StoryObj } from '@storybook/react';
import SignalLog from './SignalLog';

const meta = {
  title: 'Comms/SignalLog',
  component: SignalLog,
  parameters: {
    layout: 'padded',
  },
  argTypes: {
    role: { control: 'select', options: ['leader', 'scout', 'hoarder'], description: 'Active role view' },
    signalStrength: { control: { type: 'range', min: 0, max: 100 }, description: 'Raven Link strength' },
  },
} satisfies Meta<typeof SignalLog>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Interactive: Story = {
  args: {
    role: 'leader',
    signalStrength: 80,
  },
  parameters: {
    gameState: {
      signals: [
        { id: '1', x: 2, y: 3, message: '🧙 Aye, ready!', timestamp: Date.now() - 5000, fromRole: 'scout', isDecrypted: true },
        { id: '2', x: 5, y: 7, message: '⚔️ Traps left!', timestamp: Date.now() - 2000, fromRole: 'scout', isDecrypted: false },
        { id: '3', x: 8, y: 2, message: '💰 Gold North', timestamp: Date.now(), fromRole: 'hoarder', isDecrypted: false },
      ],
    },
  },
};

export const SealedScrolls: Story = {
  args: {
    role: 'leader',
    signalStrength: 40,
  },
  parameters: {
    gameState: {
      signals: [
        { id: '1', x: 4, y: 4, message: '⚔️ Traps left!', timestamp: Date.now() - 2000, fromRole: 'scout', isDecrypted: false },
        { id: '2', x: 9, y: 1, message: '💰 Gold North', timestamp: Date.now(), fromRole: 'hoarder', isDecrypted: false },
      ],
    },
  },
};
