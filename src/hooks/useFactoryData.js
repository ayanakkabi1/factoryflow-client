import { useEffect, useState } from 'react';
import { apiMaterials, apiProducts, apiOrders, apiOperators, apiStock } from '../api/resources.js';
import {
  materials as mockMaterials,
  products as mockProducts,
  orders as mockOrders,
  operators as mockOperators,
  movements as mockMovements,
  registerMaterials,
  registerProducts,
  registerOperators,
} from '../data/mock.js';

/**
 * Fetch a resource from the API, falling back to mock data when the
 * backend is unreachable. Returns { items, loading, error, refresh }.
 */
export function useCollection(fetcher, fallback, deps = [], onData) {
  const [items, setItems] = useState(fallback);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const refresh = async () => {
    setLoading(true);
    try {
      const data = await fetcher();
      setItems(data);
      onData?.(data);
      setError(null);
    } catch (e) {
      setError(e);
      setItems(fallback);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    refresh();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  return { items, loading, error, refresh };
}

export const useMaterials = () =>
  useCollection(apiMaterials.list, mockMaterials, [], registerMaterials);

export const useProducts = () =>
  useCollection(apiProducts.list, mockProducts, [], registerProducts);

export const useOrders = () => useCollection(apiOrders.list, mockOrders);
export const useMesOrdres = () => useCollection(apiOrders.mesOrdres, mockOrders);
export const useOrderHistory = () => useCollection(apiOrders.historique, mockOrders);

export const useOperators = () =>
  useCollection(apiOperators.list, mockOperators, [], registerOperators);

export const useMovements = (materialId) =>
  useCollection(() => apiStock.mouvements(materialId), mockMovements, [materialId]);
