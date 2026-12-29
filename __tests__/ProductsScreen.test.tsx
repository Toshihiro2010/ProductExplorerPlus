import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react-native';
import { PaperProvider } from 'react-native-paper';
import ProductsScreen from '../src/screens/ProductsScreen';
import { getProducts } from '../src/services/products';
import { useProductStore } from '../src/state/productStore';

const mockNavigate = jest.fn();
jest.mock('@react-navigation/native', () => ({
  useNavigation: () => ({ navigate: mockNavigate }),
}));
jest.mock('react-native-safe-area-context', () => ({
  ...jest.requireActual('react-native-safe-area-context'),
  useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }),
}));
jest.mock('@expo/vector-icons/Ionicons', () => () => null);
jest.mock('../src/services/products', () => ({ getProducts: jest.fn() }));

const product = {
  id: 1,
  title: 'Backpack',
  price: 10,
  category: 'Clothing',
  description: 'A backpack',
  image: '',
};

beforeEach(() => {
  jest.resetAllMocks();
  useProductStore.setState({ products: [], loading: false, error: null });
});

test('displays products and opens the selected detail', async () => {
  jest.mocked(getProducts).mockResolvedValue([product]);
  render(
    <PaperProvider settings={{ icon: () => null }}>
      <ProductsScreen />
    </PaperProvider>,
  );
  expect(await screen.findByText('Backpack')).toBeTruthy();
  expect(screen.getByText('$10.00')).toBeTruthy();
  fireEvent.press(screen.getByLabelText('View Backpack'));
  expect(mockNavigate).toHaveBeenCalledWith('ProductDetail', { productId: 1 });
});

test('retries a failed request', async () => {
  jest
    .mocked(getProducts)
    .mockRejectedValueOnce(new Error('Offline'))
    .mockResolvedValueOnce([product]);
  render(
    <PaperProvider settings={{ icon: () => null }}>
      <ProductsScreen />
    </PaperProvider>,
  );
  fireEvent.press(await screen.findByText('Retry'));
  expect(await screen.findByText('Backpack')).toBeTruthy();
});
