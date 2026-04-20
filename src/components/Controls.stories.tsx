import type { Meta, StoryObj } from '@storybook/react';
import Controls from './Controls';

const meta = {
  title: 'Gameplay/Controls',
  component: Controls,
  parameters: {
    layout: 'centered',
  },
  argTypes: {
    role: { control: 'select', options: ['leader', 'scout', 'hoarder'], description: 'Character Class' },
    actionPoints: { control: { type: 'range', min: 0, max: 10 }, description: 'Stamina Points (SP) remaining' },
  },
} satisfies Meta<typeof Controls>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Interactive: Story = {
  args: {
    role: 'leader',
    actionPoints: 10,
  },
};

export const KnightPanel: Story = {
  args: {
    role: 'leader',
    actionPoints: 10,
  },
};

export const WizardPanel: Story = {
  args: {
    role: 'scout',
    actionPoints: 10,
  },
};

export const RoguePanel: Story = {
  args: {
    role: 'hoarder',
    actionPoints: 10,
  },
};

export const DisabledNoSP: Story = {
  args: {
    role: 'leader',
    actionPoints: 0,
  },
};
