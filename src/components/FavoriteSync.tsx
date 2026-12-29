import { useEffect } from 'react';
import { Snackbar } from 'react-native-paper';
import { useFavoriteStore } from '../state/favoriteStore';
import { useProductStore } from '../state/productStore';

export const FavoriteSync = () => {
  const hydrate = useFavoriteStore(s => s.hydrate);
  const hydrated = useFavoriteStore(s => s.hydrated);
  const syncProducts = useFavoriteStore(s => s.syncProducts);
  const products = useProductStore(s => s.products);
  const error = useFavoriteStore(s => s.storageError);
  const retrySave = useFavoriteStore(s => s.retrySave);

  useEffect(() => {
    void hydrate();
  }, [hydrate]);
  useEffect(() => {
    if (hydrated) {
      syncProducts(products);
    }
  }, [hydrated, products, syncProducts]);

  const retry = () => {
    if (error === 'read') {
      void hydrate();
    } else if (error === 'write') {
      retrySave();
    }
  };
  return (
    <Snackbar
      visible={!!error}
      onDismiss={() => {
        if (error === 'invalid') {
          useFavoriteStore.setState({ storageError: null });
        }
      }}
      duration={error === 'invalid' ? 5000 : Infinity}
      action={
        error === 'read' || error === 'write'
          ? { label: 'Retry', onPress: retry }
          : undefined
      }
    >
      {error === 'read'
        ? 'Couldn’t read favorites.'
        : error === 'write'
          ? 'Couldn’t save favorites.'
          : 'Some favorites could not be restored.'}
    </Snackbar>
  );
};
