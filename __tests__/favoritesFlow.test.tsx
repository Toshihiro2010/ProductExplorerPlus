import { View } from 'react-native';
import {
  act,
  fireEvent,
  render,
  screen,
  within,
} from '@testing-library/react-native';
import { PaperProvider } from 'react-native-paper';
import ProductsScreen from '../src/screens/ProductsScreen';
import FavoritesScreen from '../src/screens/FavoritesScreen';
import ProductDetailScreen from '../src/screens/ProductDetailScreen';
import { getProducts } from '../src/services/products';
import { useFavoriteStore } from '../src/state/favoriteStore';

const mockNavigation = { navigate: jest.fn() };
jest.mock('@react-navigation/native', () => ({
  useNavigation: () => mockNavigation,
}));
jest.mock('react-native-safe-area-context', () => ({
  ...jest.requireActual('react-native-safe-area-context'),
  useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }),
}));
jest.mock('@expo/vector-icons/Ionicons', () => () => null);
jest.mock('../src/services/products', () => ({
  ...jest.requireActual('../src/services/products'),
  getProducts: jest.fn(),
}));

const product = {
  id: 1,
  title: 'Backpack',
  price: 10,
  category: 'Clothing',
  description: 'A backpack',
  image: '',
};

test('saving and removing in different screens updates all favorites controls', async () => {
  jest.mocked(getProducts).mockResolvedValue([product]);
  await act(async () => {
    await useFavoriteStore.getState().hydrate();
  });
  const detailProps = {
    route: { key: 'detail', name: 'ProductDetail', params: { productId: 1 } },
  };
  render(
    <PaperProvider settings={{ icon: () => null }}>
      <View testID="products">
        <ProductsScreen />
      </View>
      <View testID="detail">
        <ProductDetailScreen
          {...(detailProps as React.ComponentProps<typeof ProductDetailScreen>)}
        />
      </View>
      <View testID="favorites">
        <FavoritesScreen />
      </View>
    </PaperProvider>,
  );

  const products = within(screen.getByTestId('products'));
  const detail = within(screen.getByTestId('detail'));
  const favorites = within(screen.getByTestId('favorites'));
  expect(await products.findByText('Backpack')).toBeTruthy();
  expect(favorites.getByText('No favorites yet')).toBeTruthy();

  fireEvent.press(products.getByLabelText('Save Backpack to favorites'));
  expect(detail.getByLabelText('Remove Backpack from favorites')).toBeTruthy();
  expect(favorites.getByText('Backpack')).toBeTruthy();

  fireEvent.press(favorites.getByLabelText('Remove Backpack from favorites'));
  expect(products.getByLabelText('Save Backpack to favorites')).toBeTruthy();
  expect(detail.getByLabelText('Save Backpack to favorites')).toBeTruthy();
  expect(favorites.getByText('No favorites yet')).toBeTruthy();
});
