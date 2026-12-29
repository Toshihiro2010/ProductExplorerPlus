import { create } from 'zustand';
import { getProducts } from '../services/products';
import type { Product } from '../types/product';

type ProductState = {
  products: Product[];
  loading: boolean;
  error: string | null;
  fetchProducts: (options?: { supersede?: boolean }) => Promise<void>;
};

let pending: Promise<void> | null = null;
let requestId = 0;

export const useProductStore = create<ProductState>(set => ({
  products: [],
  loading: false,
  error: null,
  fetchProducts: options => {
    if (pending && !options?.supersede) {
      return pending;
    }
    const current = ++requestId;
    set({ loading: true, error: null });
    const request = Promise.resolve()
      .then(getProducts)
      .then(products => {
        if (current === requestId) {
          set({ products, loading: false });
        }
      })
      .catch(() => {
        if (current === requestId) {
          set({
            loading: false,
            error: 'Could not load products. Please retry.',
          });
        }
      })
      .finally(() => {
        if (current === requestId) {
          pending = null;
        }
      });
    pending = request;
    return request;
  },
}));
