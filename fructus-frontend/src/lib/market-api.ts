import { FruitType } from '@/types/orchard';
import { getAuthToken } from './auth-api';

const BASE = import.meta.env.VITE_API_URL || '';

// API response types match backend DTOs
export interface MarketListing {
  id: number;
  fruitType: FruitType;
  quantity: number;
  pricePerUnit: number;
  sellerName: string;
  createdAt: string;
}

export interface TransactionResult {
  id: number;
  listingId: number;
  fruitType: FruitType;
  buyerName: string;
  quantityBought: number;
  totalPrice: number;
  createdAt: string;
}

export interface MarketPrices {
  prices: Record<FruitType, number>;
  nextUpdateAt: string; // ISO datetime від сервера
}

async function get<T>(path: string): Promise<T> {
  const token = getAuthToken();
  const res = await fetch(`${BASE}${path}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) throw new Error(`GET ${path} failed: ${res.status}`);
  return res.json();
}

async function post<T>(path: string, body: unknown): Promise<T> {
  const token = getAuthToken();
  const res = await fetch(`${BASE}${path}`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(body),
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(text || `POST ${path} failed: ${res.status}`);
  }
  return res.json();
}

export const marketApi = {
  getListings: () => get<MarketListing[]>('/api/market/listings'),
  getPrices: () => get<MarketPrices>('/api/market/prices'),
  createListing: (data: {
    fruitType: FruitType;
    quantity: number;
    pricePerUnit: number;
    sellerName: string;
    useDynamicPricing?: boolean;
  }) => post<MarketListing>('/api/market/listings', data),
  buy: (data: { listingId: number; quantity: number; buyerName: string }) =>
    post<TransactionResult>('/api/market/buy', data),
};
