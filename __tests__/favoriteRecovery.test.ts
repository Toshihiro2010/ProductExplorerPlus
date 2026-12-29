import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFavoriteStore } from '../src/state/favoriteStore';

test('retries a failed read before enabling favorites', async () => {
  jest
    .mocked(AsyncStorage.getItem)
    .mockRejectedValueOnce(new Error('Unavailable'));
  await useFavoriteStore.getState().hydrate();
  expect(useFavoriteStore.getState().hydrated).toBe(false);
  expect(useFavoriteStore.getState().storageError).toBe('read');
  await useFavoriteStore.getState().hydrate();
  expect(useFavoriteStore.getState().hydrated).toBe(true);
  expect(useFavoriteStore.getState().storageError).toBeNull();
});
