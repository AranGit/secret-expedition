import type { Meta, StoryObj } from '@storybook/react';
import ResourceBar from './ResourceBar';

const meta = {
  title: 'UI/ResourceBar',
  component: ResourceBar,
  parameters: {
    layout: 'padded',
  },
  argTypes: {
    oxygen: { control: { type: 'range', min: 0, max: 100 }, description: 'Torch Light remaining' },
    supplies: { control: { type: 'range', min: 0, max: 100 }, description: 'Gold collected' },
    morale: { control: { type: 'range', min: 0, max: 100 }, description: 'Party Courage' },
  },
} satisfies Meta<typeof ResourceBar>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Interactive: Story = {
  args: {
    oxygen: 80,
    supplies: 40,
    morale: 100,
  },
};

export const Healthy: Story = {
  args: {
    oxygen: 100,
    supplies: 50,
    morale: 100,
  },
};

export const Exhausted: Story = {
  args: {
    oxygen: 15,
    supplies: 10,
    morale: 50,
  },
};

export const PanicState: Story = {
  args: {
    oxygen: 30,
    supplies: 0,
    morale: 0,
  },
};
