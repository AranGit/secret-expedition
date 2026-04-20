import type { Meta, StoryObj } from '@storybook/react';
import MapGrid from './MapGrid';
import type { TileType, Entity } from '@/lib/types';

const meta = {
  title: 'Gameplay/MapGrid',
  component: MapGrid,
  parameters: {
    layout: 'centered',
  },
  argTypes: {
    role: { control: 'select', options: ['leader', 'scout', 'hoarder'], description: 'Vision Layer' },
    gameStatus: { control: 'select', options: ['playing', 'won', 'lost'], description: 'Game State' },
  },
} satisfies Meta<typeof MapGrid>;

export default meta;
type Story = StoryObj<typeof meta>;

// Generate a bounded 12x12 mock room
const mockMap: TileType[][] = Array(12).fill(null).map((_, y) => 
  Array(12).fill(null).map((_, x) => 
    (x === 0 || x === 11 || y === 0 || y === 11) ? 'wall' : 'floor'
  )
);

const mockEntities: Entity[] = [
  { id: '1', type: 'hazard', x: 3, y: 3 },
  { id: '2', type: 'hazard', x: 5, y: 7 },
  { id: '3', type: 'supply', x: 8, y: 2 },
  { id: '4', type: 'terminal', x: 9, y: 9 },
];

export const Interactive: Story = {
  args: {
    role: 'leader',
    gameStatus: 'playing',
  },
  parameters: {
    gameState: {
      map: mockMap,
      entities: mockEntities,
      playerPos: { x: 5, y: 5 },
      exitTile: { x: 10, y: 1 },
      signals: [{ id: 's1', message: '⚔️ Traps here', x: 4, y: 4, timestamp: Date.now(), fromRole: 'scout', isDecrypted: true }],
    },
  },
};

export const KnightVision: Story = {
  args: {
    role: 'leader',
  },
  parameters: {
    gameState: {
      map: mockMap,
      entities: mockEntities,
      playerPos: { x: 5, y: 5 },
      exitTile: { x: 10, y: 1 },
    },
  },
};

export const WizardVision: Story = {
  args: {
    role: 'scout',
  },
  parameters: {
    gameState: {
      map: mockMap,
      entities: mockEntities,
      playerPos: { x: 5, y: 5 },
      exitTile: { x: 10, y: 1 },
    },
  },
};

export const RogueVision: Story = {
  args: {
    role: 'hoarder',
  },
  parameters: {
    gameState: {
      map: mockMap,
      entities: mockEntities,
      playerPos: { x: 5, y: 5 },
      exitTile: { x: 10, y: 1 },
    },
  },
};
