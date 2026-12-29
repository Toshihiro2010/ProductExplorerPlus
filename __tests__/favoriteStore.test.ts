import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFavoriteStore } from '../src/state/favoriteStore';
import type { Product } from '../src/types/product';

const product: Product = {
  id: 1,
  title: 'Backpack',
  price: 10,
  category: 'Clothing',
  description: 'A backpack',
  image: '',
};
const key = 'product-explorer:favorites:v1';
const flushWrites = () => new Promise(resolve => setTimeout(resolve, 0));

test('restores unique favorites, syncs new prices and persists removal', async () => {
  await AsyncStorage.setItem(key, JSON.stringify([product, product]));
  await useFavoriteStore.getState().hydrate();
  expect(useFavoriteStore.getState().favorites).toEqual([product]);

  const updated = { ...product, price: 12 };
  useFavoriteStore.getState().syncProducts([updated]);
  await flushWrites();
  expect(useFavoriteStore.getState().favorites).toEqual([updated]);
  expect(JSON.parse((await AsyncStorage.getItem(key))!)).toEqual([updated]);

  useFavoriteStore.getState().toggleFavorite(updated);
  await flushWrites();
  expect(JSON.parse((await AsyncStorage.getItem(key))!)).toEqual([]);
});

test('reports write failures and retries the latest favorites', async () => {
  jest
    .mocked(AsyncStorage.setItem)
    .mockRejectedValueOnce(new Error('Disk error'));
  useFavoriteStore.getState().toggleFavorite(product);
  await flushWrites();
  expect(useFavoriteStore.getState().storageError).toBe('write');
  useFavoriteStore.getState().retrySave();
  await flushWrites();
  expect(useFavoriteStore.getState().storageError).toBeNull();
  expect(JSON.parse((await AsyncStorage.getItem(key))!)).toEqual([product]);
});

test('queues rapid toggles and ignores errors from older writes', async () => {
  useFavoriteStore.setState({ favorites: [] });
  let rejectFirst!: (reason: Error) => void;
  const firstWrite = new Promise<void>((_, reject) => {
    rejectFirst = reject;
  });
  jest.mocked(AsyncStorage.setItem).mockReturnValueOnce(firstWrite);
  const toggle = useFavoriteStore.getState().toggleFavorite;
  toggle(product);
  await Promise.resolve();
  toggle(product);
  toggle(product);
  rejectFirst(new Error('Old write failed'));
  await flushWrites();
  expect(useFavoriteStore.getState().favorites).toEqual([product]);
  expect(useFavoriteStore.getState().storageError).toBeNull();
  expect(JSON.parse((await AsyncStorage.getItem(key))!)).toEqual([product]);
});
