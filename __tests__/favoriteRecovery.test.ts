let AsyncStorage: typeof import('@react-native-async-storage/async-storage').default;
let useFavoriteStore: typeof import('../src/state/favoriteStore').useFavoriteStore;

beforeEach(() => {
  jest.resetModules();
  AsyncStorage = require('@react-native-async-storage/async-storage');
  useFavoriteStore = require('../src/state/favoriteStore').useFavoriteStore;
});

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

test('recovers from malformed stored JSON without crashing', async () => {
  jest.mocked(AsyncStorage.getItem).mockResolvedValueOnce('{broken');
  await useFavoriteStore.getState().hydrate();
  expect(useFavoriteStore.getState().hydrated).toBe(true);
  expect(useFavoriteStore.getState().favorites).toEqual([]);
  expect(useFavoriteStore.getState().storageError).toBe('invalid');
});
