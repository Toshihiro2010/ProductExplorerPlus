import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { isProduct } from '../services/products';
import type { Product } from '../types/product';

const STORAGE_KEY = 'product-explorer:favorites:v1';

type StorageError = 'read' | 'invalid' | 'write' | null;

type FavoriteState = {
  favorites: Product[];
  hydrated: boolean;
  storageError: StorageError;
  hydrate: () => Promise<void>;
  toggleFavorite: (product: Product) => void;
  syncProducts: (products: Product[]) => void;
  retrySave: () => void;
};

let hydration: Promise<void> | null = null;
let writes: Promise<void> = Promise.resolve();
let revision = 0;

const sameProduct = (a: Product, b: Product) =>
  a.id === b.id &&
  a.title === b.title &&
  a.price === b.price &&
  a.description === b.description &&
  a.category === b.category &&
  a.image === b.image;

export const useFavoriteStore = create<FavoriteState>((set, get) => {
  const save = () => {
    const snapshot = JSON.stringify(get().favorites);

    const version = ++revision;
    writes = writes.then(async () => {
      try {
        await AsyncStorage.setItem(STORAGE_KEY, snapshot);
        if (version === revision) {
          set({ storageError: null });
        }
      } catch {
        if (version === revision) {
          set({ storageError: 'write' });
        }
      }
    });
  };

  return {
    favorites: [],
    hydrated: false,
    storageError: null,
    hydrate: () => {
      if (!hydration) {
        hydration = (async () => {
          let raw: string | null;
          try {
            raw = await AsyncStorage.getItem(STORAGE_KEY);
          } catch {
            set({ storageError: 'read', hydrated: false });
            hydration = null;
            return;
          }

          try {
            const parsed: unknown = raw ? JSON.parse(raw) : [];
            if (!Array.isArray(parsed)) {
              throw new Error('Invalid favorites');
            }
            const unique = new Map<number, Product>();
            parsed
              .filter(isProduct)
              .forEach(product => unique.set(product.id, product));
            set({
              favorites: [...unique.values()],
              hydrated: true,
              storageError: parsed.every(isProduct) ? null : 'invalid',
            });
          } catch {
            set({ favorites: [], hydrated: true, storageError: 'invalid' });
          }
        })();
      }
      return hydration;
    },
    toggleFavorite: product => {
      console.log('get().hydrated => ', get().hydrated);
      if (!get().hydrated) {
        return;
      }
      const favorites = get().favorites;
      set({
        favorites: favorites.some(item => item.id === product.id)
          ? favorites.filter(item => item.id !== product.id)
          : [...favorites, product],
      });
      save();
    },
    syncProducts: products => {
      if (!get().hydrated) {
        return;
      }
      const latest = new Map(products.map(product => [product.id, product]));
      console.log('latest => ', latest);
      const favorites = get().favorites;
      console.log('favorites => ', favorites);

      const updated = favorites.map(
        product => latest.get(product.id) ?? product,
      );
      if (
        updated.some(
          (product, index) => !sameProduct(product, favorites[index]),
        )
      ) {
        set({ favorites: updated });
        save();
      }
    },
    retrySave: save,
  };
});
