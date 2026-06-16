import { Field, OrchardStats, FruitType, Warehouse } from '@/types/orchard';
import { gameApi, debugApi, ApiField } from './game-api';

// ── Adapters: API → local types ──────────────────────────────────────────────

function toField(f: ApiField): Field {
  return {
    id: f.id,
    name: f.name,
    slots: f.slots.map(s => ({
      id: s.id,
      slotNumber: s.slotNumber,
      tree: s.tree
        ? {
            id: s.tree.id,
            type: s.tree.fruitType,
            plantedAt: new Date(s.tree.plantedAt),
            fruitsProduced: s.tree.fruitsProduced,
            growthStage: s.tree.growthStage,
          }
        : null,
    })),
  };
}

// ── Mock Data (used when backend is unavailable) ─────────────────────────────

const MOCK_FIELDS: Field[] = [
  {
    id: 'mock-field-1',
    name: 'Весняний сад',
    slots: [
      { id: 1, slotNumber: 1, tree: { id: 't1', type: 'Apple', plantedAt: new Date(), fruitsProduced: 15, growthStage: 'Fruiting' } },
      { id: 2, slotNumber: 2, tree: { id: 't2', type: 'Cherry', plantedAt: new Date(), fruitsProduced: 8, growthStage: 'Fruiting' } },
      { id: 3, slotNumber: 3, tree: { id: 't3', type: 'Orange', plantedAt: new Date(), fruitsProduced: 0, growthStage: 'Mature' } },
      { id: 4, slotNumber: 4, tree: { id: 't4', type: 'Pear', plantedAt: new Date(), fruitsProduced: 0, growthStage: 'Young' } },
      { id: 5, slotNumber: 5, tree: { id: 't5', type: 'Peach', plantedAt: new Date(), fruitsProduced: 0, growthStage: 'Sapling' } },
      { id: 6, slotNumber: 6, tree: { id: 't6', type: 'Lemon', plantedAt: new Date(), fruitsProduced: 0, growthStage: 'Sprout' } },
      { id: 7, slotNumber: 7, tree: null },
      { id: 8, slotNumber: 8, tree: { id: 't8', type: 'Apple', plantedAt: new Date(), fruitsProduced: 0, growthStage: 'Seed' } },
      { id: 9, slotNumber: 9, tree: { id: 't9', type: 'Cherry', plantedAt: new Date(), fruitsProduced: 12, growthStage: 'Fruiting' } },
      { id: 10, slotNumber: 10, tree: null },
      { id: 11, slotNumber: 11, tree: { id: 't11', type: 'Orange', plantedAt: new Date(), fruitsProduced: 20, growthStage: 'Fruiting' } },
      { id: 12, slotNumber: 12, tree: null },
    ],
  },
  {
    id: 'mock-field-2',
    name: 'Сонячна галявина',
    slots: [
      { id: 1, slotNumber: 1, tree: { id: 'f2-t1', type: 'Lemon', plantedAt: new Date(), fruitsProduced: 10, growthStage: 'Fruiting' } },
      { id: 2, slotNumber: 2, tree: { id: 'f2-t2', type: 'Peach', plantedAt: new Date(), fruitsProduced: 5, growthStage: 'Fruiting' } },
      { id: 3, slotNumber: 3, tree: null },
      { id: 4, slotNumber: 4, tree: null },
      { id: 5, slotNumber: 5, tree: { id: 'f2-t5', type: 'Orange', plantedAt: new Date(), fruitsProduced: 0, growthStage: 'Sapling' } },
      { id: 6, slotNumber: 6, tree: null },
      { id: 7, slotNumber: 7, tree: null },
      { id: 8, slotNumber: 8, tree: null },
      { id: 9, slotNumber: 9, tree: null },
      { id: 10, slotNumber: 10, tree: null },
      { id: 11, slotNumber: 11, tree: null },
      { id: 12, slotNumber: 12, tree: null },
    ],
  },
];

const MOCK_WAREHOUSE: Warehouse = {
  Apple: 25,
  Cherry: 12,
  Orange: 8,
  Pear: 5,
  Peach: 3,
  Lemon: 0,
};

const MOCK_COINS = 150;

// ── Store state ───────────────────────────────────────────────────────────────

let fields: Field[] = [];
let warehouse: Warehouse = {};
let coins: number = 0;
let fieldPrice: number = 1000; // default fallback, overridden by API
let listeners: (() => void)[] = [];
let cachedStats: OrchardStats | null = null;
let cachedWarehouse: Warehouse | null = null;
let useMockData = false;
let isInitialLoad = true;

const emitChange = () => {
  cachedStats = null;
  cachedWarehouse = null;
  listeners.forEach(l => l());
};

const calculateStats = (): OrchardStats => {
  let totalTrees = 0;
  let totalFruitsOnTrees = 0;
  fields.forEach(f => f.slots.forEach(s => {
    if (s.tree) { totalTrees++; totalFruitsOnTrees += s.tree.fruitsProduced; }
  }));
  return { totalFields: fields.length, totalTrees, totalFruitsOnTrees, warehouse: { ...warehouse }, coins };
};

// ── Polling ───────────────────────────────────────────────────────────────────

let polling = false;

async function fetchAndSync() {
  try {
    const [state, config] = await Promise.all([gameApi.getState(), gameApi.getConfig()]);
    fields    = state.fields.map(toField);
    warehouse = state.warehouse;
    coins     = state.coins;
    fieldPrice = config.fieldPrice;
    useMockData = false;
    isInitialLoad = false;
    // НЕ скидаємо timeOffsetMinutes тут — market-tab скидає його сам після loadMarket()
    emitChange();
  } catch {
    // backend unavailable — use mock data for demo
    if (fields.length === 0) {
      fields = MOCK_FIELDS;
      warehouse = MOCK_WAREHOUSE;
      coins = MOCK_COINS;
      useMockData = true;
    }
    isInitialLoad = false;
    emitChange();
  }
}

// Only start polling in browser
if (typeof window !== 'undefined' && !polling) {
  polling = true;
  fetchAndSync();
  setInterval(fetchAndSync, 5000);
}

// ── Public store ─────────────────────────────────────────────────────────────

export const orchardStore = {
  getFields: (): Field[] => fields,

  getField: (id: string): Field | undefined => fields.find(f => f.id === id),

  isMockMode: (): boolean => useMockData,

  isLoading: (): boolean => isInitialLoad,


  getStats: (): OrchardStats => {
    if (!cachedStats) cachedStats = calculateStats();
    return cachedStats;
  },

  getWarehouse: (): Warehouse => {
    if (!cachedWarehouse) cachedWarehouse = { ...warehouse };
    return cachedWarehouse;
  },

  getCoins: (): number => coins,

  getFieldPrice: (): number => fieldPrice,

  // Backend uses slotNumber, not slotId
  plantTree: async (fieldId: string, slotNumber: number, treeType: FruitType, extraCost = 0) => {
    await gameApi.plantTree(fieldId, slotNumber, treeType, extraCost);
    await fetchAndSync();
  },

  removeTree: async (fieldId: string, slotNumber: number) => {
    await gameApi.removeTree(fieldId, slotNumber);
    await fetchAndSync();
  },

  harvestFruits: async (fieldId: string, slotNumber: number): Promise<number> => {
    const result = await gameApi.harvest(fieldId, slotNumber);
    await fetchAndSync();
    return result.harvested;
  },

  sellFruits: async (fruitType: FruitType, amount: number): Promise<number> => {
    const result = await gameApi.sellFruits(fruitType, amount);
    // Оптимістичне оновлення: змінюємо warehouse і coins локально одразу,
    // без повного рефрешу — так не буде флікеру при продажу останніх плодів
    const newQty = Math.max(0, (warehouse[fruitType] ?? 0) - result.sold);
    if (newQty === 0) {
      const { [fruitType]: _removed, ...rest } = warehouse;
      warehouse = rest;
    } else {
      warehouse = { ...warehouse, [fruitType]: newQty };
    }
    coins = coins + result.earned;
    cachedWarehouse = null;
    cachedStats = null;
    emitChange();
    // Фоновий синк щоб дані точно відповідали серверу
    fetchAndSync();
    return result.earned;
  },

  accelerateAllFields: async (minutesBack: number): Promise<number> => {
    let totalTrees = 0;
    for (const field of fields) {
      try {
        const result = await debugApi.accelerateTime(field.id, minutesBack);
        totalTrees += result.treesAffected ?? 0;
      } catch { /* ignore per-field errors */ }
    }
    // Просуваємо годинник лише один раз — незалежно від кількості полів
    await debugApi.advanceClock(minutesBack);
    await fetchAndSync();
    return totalTrees;
  },

  buyField: async (name: string): Promise<void> => {
    await gameApi.buyField(name);
    await fetchAndSync();
  },


  subscribe: (listener: () => void) => {
    listeners.push(listener);
    return () => { listeners = listeners.filter(l => l !== listener); };
  },
};