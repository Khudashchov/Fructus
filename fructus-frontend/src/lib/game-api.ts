import { FruitType, TreeGrowthStage } from '@/types/orchard';
import { getAuthToken } from './auth-api';

const BASE = import.meta.env.VITE_API_URL || '';

// API response types match backend DTOs (PascalCase in JSON due to ASP.NET)
export interface ApiFruitTree {
  id: string;
  fruitType: FruitType;
  plantedAt: string;
  growthStage: TreeGrowthStage;
  fruitsProduced: number;
}

export interface ApiTreeSlot {
  id: number;
  slotNumber: number;
  tree: ApiFruitTree | null;
}

export interface ApiField {
  id: string;
  name: string;
  slots: ApiTreeSlot[];
}

export interface ApiGameState {
  fields: ApiField[];
  warehouse: Record<string, number>;
  coins: number;
}

export interface HarvestResult {
  harvested: number;
  fruitType: FruitType;
}

export interface SellResult {
  sold: number;
  earned: number;
}

export interface ApiGameConfig {
  fieldPrice: number;
  plantCost: number;
}

// Спеціальний клас помилки для "плід не готовий" — фронтенд показує warning замість error
export class FruitNotReadyError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'FruitNotReadyError';
  }
}

async function req<T>(method: string, path: string, body?: unknown): Promise<T> {
  const token = getAuthToken();
  const headers: Record<string, string> = { Authorization: `Bearer ${token}` };
  if (body) headers['Content-Type'] = 'application/json';

  const res = await fetch(`${BASE}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });
  if (!res.ok) {
    const text = await res.text().catch(() => res.statusText);
    // Try to parse JSON error response from backend (e.g. {"error": "...", "type": "..."})
    try {
      const json = JSON.parse(text);
      // 422 = FruitNotReadyException → показуємо як попередження, не помилку
      if (res.status === 422 || json.severity === 'warning') {
        throw new FruitNotReadyError(json.error || text);
      }
      throw new Error(json.error || text);
    } catch (parseErr) {
      if (parseErr instanceof Error && parseErr.message !== text) throw parseErr;
      throw new Error(text || `${method} ${path} → ${res.status}`);
    }
  }
  if (res.status === 204) return undefined as T;
  return res.json();
}

export const gameApi = {
  getState: () => req<ApiGameState>('GET', '/api/game/state'),
  getConfig: () => req<ApiGameConfig>('GET', '/api/game/config'),

  // Backend uses slotNumber in URL path
  plantTree: (fieldId: string, slotNumber: number, fruitType: FruitType, extraCost = 0) =>
    req('POST', `/api/game/fields/${fieldId}/slots/${slotNumber}/plant`, { fruitType, extraCost }),

  removeTree: (fieldId: string, slotNumber: number) =>
    req('DELETE', `/api/game/fields/${fieldId}/slots/${slotNumber}/tree`),

  harvest: (fieldId: string, slotNumber: number) =>
    req<HarvestResult>('POST', `/api/game/fields/${fieldId}/slots/${slotNumber}/harvest`),

  sellFruits: (fruitType: FruitType, amount: number) =>
    req<SellResult>('POST', '/api/game/warehouse/sell', { fruitType, amount }),


  buyField: (name: string) =>
    req<ApiField>('POST', '/api/game/fields/buy', { name }),

};

// ── Debug API (тільки для демо/тестування) ─────────────────────────────────
export const debugApi = {
  accelerateTime: (fieldId: string, minutesBack = 120) =>
    req<{ message: string; treesAffected: number }>(
      'POST',
      `/api/debug/fields/${fieldId}/accelerate-time?minutesBack=${minutesBack}`
    ),
  advanceClock: (minutesBack = 120) =>
    req<{ message: string }>(
      'POST',
      `/api/debug/advance-clock?minutesBack=${minutesBack}`
    ),
  fluctuatePrices: () =>
    req<{ message: string; prices: Record<string, number> }>(
      'POST',
      '/api/debug/fluctuate-prices'
    ),
};
