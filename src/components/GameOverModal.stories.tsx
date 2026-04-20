import type { Meta, StoryObj } from '@storybook/react';
import GameOverModal from './GameOverModal';

const meta = {
  title: 'Feedback/GameOverModal',
  component: GameOverModal,
  parameters: {
    layout: 'fullscreen',
  },
  argTypes: {
    gameStatus: { control: 'select', options: ['victory', 'defeat', 'defeat-trap'], description: 'Ending Condition' },
    turn: { control: { type: 'number', min: 1 }, description: 'Turns taken' },
  },
} satisfies Meta<typeof GameOverModal>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Interactive: Story = {
  args: {
    gameStatus: 'victory',
    turn: 15,
  },
};

export const DefeatTorchExtinguished: Story = {
  args: {
    gameStatus: 'defeat',
    turn: 20,
  },
  parameters: {
    gameState: {
      resources: { oxygen: 0, supplies: 10, morale: 20 },
    },
  },
};

export const DefeatSpikeTrap: Story = {
  args: {
    gameStatus: 'defeat-trap',
    turn: 12,
  },
};
