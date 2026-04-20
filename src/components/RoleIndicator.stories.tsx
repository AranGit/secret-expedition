import type { Meta, StoryObj } from '@storybook/react';
import RoleIndicator from './RoleIndicator';

const meta = {
  title: 'UI/RoleIndicator',
  component: RoleIndicator,
  parameters: {
    layout: 'centered',
  },
  argTypes: {
    role: {
      control: 'select',
      options: ['leader', 'scout', 'hoarder'],
      description: 'The active role to display',
    },
  },
  tags: ['autodocs'],
} satisfies Meta<typeof RoleIndicator>;

export default meta;
type Story = StoryObj<typeof meta>;

// Interactive story that allows changing role via Controls
export const Interactive: Story = {
  args: {
    role: 'leader',
  },
};

export const Knight: Story = {
  args: {
    role: 'leader',
  },
};

export const Wizard: Story = {
  args: {
    role: 'scout',
  },
};

export const Rogue: Story = {
  args: {
    role: 'hoarder',
  },
};
