import { fireEvent, render, screen } from '@testing-library/react-native';
import { PaperProvider } from 'react-native-paper';
import { FavoriteButton } from '../src/components/FavoriteButton';
import { useFavoriteStore } from '../src/state/favoriteStore';

const product = {
  id: 42,
  title: 'Bag',
  price: 10,
  category: 'Clothing',
  description: 'A bag',
  image: '',
};

test('favorite buttons share the same state', () => {
  useFavoriteStore.setState({ favorites: [], hydrated: true });
  render(
    <PaperProvider settings={{ icon: () => null }}>
      <FavoriteButton product={product} />
      <FavoriteButton product={product} />
    </PaperProvider>,
  );
  fireEvent.press(screen.getAllByLabelText('Save Bag to favorites')[0], {
    stopPropagation: jest.fn(),
  });
  expect(screen.getAllByLabelText('Remove Bag from favorites')).toHaveLength(2);
  fireEvent.press(screen.getAllByLabelText('Remove Bag from favorites')[1], {
    stopPropagation: jest.fn(),
  });
  expect(screen.getAllByLabelText('Save Bag to favorites')).toHaveLength(2);
});
