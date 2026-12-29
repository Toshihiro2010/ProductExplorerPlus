import AsyncStorage from '@react-native-async-storage/async-storage';
import { act, render, screen } from '@testing-library/react-native';
import { PaperProvider } from 'react-native-paper';
import FavoritesScreen from '../src/screens/FavoritesScreen';
import { useFavoriteStore } from '../src/state/favoriteStore';

jest.mock('@react-navigation/native', () => ({
  useNavigation: () => ({ navigate: jest.fn() }),
}));
jest.mock('react-native-safe-area-context', () => ({
  ...jest.requireActual('react-native-safe-area-context'),
  useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }),
}));
jest.mock('@expo/vector-icons/Ionicons', () => () => null);

test('shows restored favorites only after storage has been read', async () => {
  const product = {
    id: 3,
    title: 'Jacket',
    price: 25,
    category: 'Clothing',
    description: 'A jacket',
    image: '',
  };
  let resolveRead!: (value: string | null) => void;
  jest.mocked(AsyncStorage.getItem).mockReturnValueOnce(
    new Promise(resolve => {
      resolveRead = resolve;
    }),
  );
  const hydration = useFavoriteStore.getState().hydrate();
  render(
    <PaperProvider settings={{ icon: () => null }}>
      <FavoritesScreen />
    </PaperProvider>,
  );
  expect(screen.getByText('Restoring favorites…')).toBeTruthy();
  expect(screen.queryByText('No favorites yet')).toBeNull();
  await act(async () => {
    resolveRead(JSON.stringify([product]));
    await hydration;
  });
  expect(screen.getByText('Jacket')).toBeTruthy();
  expect(screen.getByLabelText('Remove Jacket from favorites')).toBeTruthy();
});
