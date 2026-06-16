// Growth stages match backend enum (PascalCase)
export type TreeGrowthStage = 'Seed' | 'Sprout' | 'Sapling' | 'Young' | 'Mature' | 'Fruiting';

// Fruit types match backend enum (PascalCase)
export type FruitType = 'Apple' | 'Cherry' | 'Orange' | 'Pear' | 'Peach' | 'Lemon';

export interface FruitTree {
  id: string;
  type: FruitType;
  plantedAt: Date;
  fruitsProduced: number;
  growthStage: TreeGrowthStage;
}

export interface TreeSlot {
  id: number;
  slotNumber: number;
  tree: FruitTree | null;
}

export interface Field {
  id: string;
  name: string;
  slots: TreeSlot[];
}

export interface Warehouse {
  [key: string]: number;
}

export interface OrchardStats {
  totalFields: number;
  totalTrees: number;
  totalFruitsOnTrees: number;
  warehouse: Warehouse;
  coins: number;
}

// Fruit tree info - keys match backend enum values (PascalCase)
export const FRUIT_TREES: Record<FruitType, {
  name: string;
  emoji: string;
  color: string;
  fruitingMinutes: number; // хвилин до першого плодоношення
  regenMinutes: number;    // хвилин для регенерації плодів після збору
  maxFruits: number;
}> = {
  Apple:  { name: 'Яблуня',    emoji: '🍎', color: '#e74c3c', fruitingMinutes: 20, regenMinutes: 8,  maxFruits: 60 },
  Cherry: { name: 'Вишня',     emoji: '🍒', color: '#c0392b', fruitingMinutes: 12, regenMinutes: 5,  maxFruits: 30 },
  Orange: { name: 'Апельсин',  emoji: '🍊', color: '#e67e22', fruitingMinutes: 25, regenMinutes: 10, maxFruits: 50 },
  Pear:   { name: 'Груша',     emoji: '🍐', color: '#f1c40f', fruitingMinutes: 30, regenMinutes: 12, maxFruits: 70 },
  Peach:  { name: 'Персик',    emoji: '🍑', color: '#fd79a8', fruitingMinutes: 16, regenMinutes: 7,  maxFruits: 45 },
  Lemon:  { name: 'Лимон',     emoji: '🍋', color: '#ffeaa7', fruitingMinutes: 22, regenMinutes: 6,  maxFruits: 40 },
};

// Helper to get all fruit types
export const FRUIT_TYPE_VALUES: FruitType[] = ['Apple', 'Cherry', 'Orange', 'Pear', 'Peach', 'Lemon'];
