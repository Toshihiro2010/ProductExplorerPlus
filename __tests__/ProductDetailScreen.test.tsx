import React from 'react';
import { render, screen } from '@testing-library/react-native';
import { PaperProvider } from 'react-native-paper';
import ProductDetailScreen from '../src/screens/ProductDetailScreen';
import { useProductStore } from '../src/state/productStore';

jest.mock('@expo/vector-icons/Ionicons', () => () => null);

test('shows the selected product details and image fallback', () => {
  useProductStore.setState({
    products: [
      {
        id: 1,
        title: 'Macbook',
        price: 100,
        description: 'Macbook Pro13',
        category: 'Laptop',
        image: '',
      },
    ],
    loading: false,
    error: null,
  });
  const props = {
    route: { key: 'detail', name: 'ProductDetail', params: { productId: 1 } },
  };
  render(
    <PaperProvider settings={{ icon: () => null }}>
      <ProductDetailScreen
        {...(props as React.ComponentProps<typeof ProductDetailScreen>)}
      />
    </PaperProvider>,
  );
  expect(screen.getByText('Macbook')).toBeTruthy();
  expect(screen.getByText('$100.00')).toBeTruthy();
  expect(screen.getByText('LAPTOP')).toBeTruthy();
  expect(screen.getByText('Macbook Pro13')).toBeTruthy();
  expect(screen.getByText('Image unavailable')).toBeTruthy();
});
