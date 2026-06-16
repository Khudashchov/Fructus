import { useSyncExternalStore, useCallback } from 'react';
import { orchardStore } from '@/lib/orchard-store';
import { FruitType } from '@/types/orchard';

export function useOrchard() {
  const fields = useSyncExternalStore(
    orchardStore.subscribe,
    orchardStore.getFields,
    orchardStore.getFields,
  );

  const stats = useSyncExternalStore(
    orchardStore.subscribe,
    orchardStore.getStats,
    orchardStore.getStats,
  );

  return { fields, stats };
}

export function useField(fieldId: string) {
  const getField = useCallback(() => orchardStore.getField(fieldId), [fieldId]);

  const field = useSyncExternalStore(
    orchardStore.subscribe,
    getField,
    getField,
  );

  // Backend uses slotNumber, not slotId
  const plantTree = useCallback(
    (slotNumber: number, treeType: FruitType, extraCost = 0) => orchardStore.plantTree(fieldId, slotNumber, treeType, extraCost),
    [fieldId],
  );

  const removeTree = useCallback(
    (slotNumber: number) => orchardStore.removeTree(fieldId, slotNumber),
    [fieldId],
  );

  // Returns Promise<number> — harvested count
  const harvestFruits = useCallback(
    (slotNumber: number): Promise<number> => orchardStore.harvestFruits(fieldId, slotNumber),
    [fieldId],
  );

  return { field, plantTree, removeTree, harvestFruits };
}
