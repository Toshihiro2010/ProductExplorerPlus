import { IconButton } from 'react-native-paper';
import { useFavoriteStore } from '../state/favoriteStore';
import type { Product } from '../types/product';

type Props = { product: Product };

export const FavoriteButton = ({ product }: Props) => {
  const saved = useFavoriteStore(s =>
    s.favorites.some(item => item.id === product.id),
  );
  const hydrated = useFavoriteStore(s => s.hydrated);
  const toggleFavorite = useFavoriteStore(s => s.toggleFavorite);

  return (
    <IconButton
      icon={saved ? 'heart' : 'heart-outline'}
      mode="contained"
      disabled={!hydrated}
      accessibilityLabel={`${saved ? 'Remove' : 'Save'} ${product.title} ${saved ? 'from' : 'to'} favorites`}
      onPress={() => {
        toggleFavorite(product);
      }}
    />
  );
};
