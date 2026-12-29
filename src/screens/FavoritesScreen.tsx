import { useCallback } from 'react';
import { FlatList, StyleSheet, View } from 'react-native';
import { ActivityIndicator, Button, Text } from 'react-native-paper';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { RootStackParams } from '../../App';
import { ProductCard } from '../components/ProductCard';
import { ScreenWrapper } from '../components/ScreenWrapper';
import { useFavoriteStore } from '../state/favoriteStore';
import type { Product } from '../types/product';

const FavoritesScreen = () => {
  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParams>>();
  const favorites = useFavoriteStore(s => s.favorites);
  const hydrated = useFavoriteStore(s => s.hydrated);
  const storageError = useFavoriteStore(s => s.storageError);
  const hydrate = useFavoriteStore(s => s.hydrate);
  const openProduct = useCallback(
    (productId: number) => {
      navigation.navigate('ProductDetail', { productId });
    },
    [navigation],
  );
  const renderItem = useCallback(
    ({ item }: { item: Product }) => (
      <ProductCard product={item} onPress={openProduct} />
    ),
    [openProduct],
  );

  return (
    <ScreenWrapper>
      <View style={styles.header}>
        <Text variant="headlineLarge">Favorites</Text>
        {hydrated && <Text>{favorites.length} items</Text>}
      </View>
      {!hydrated ? (
        <View style={styles.message}>
          {storageError === 'read' ? (
            <Button onPress={() => void hydrate()}>Retry restore</Button>
          ) : (
            <>
              <ActivityIndicator />
              <Text>Restoring favorites…</Text>
            </>
          )}
        </View>
      ) : favorites.length === 0 ? (
        <View style={styles.message}>
          <Text>No favorites yet</Text>
        </View>
      ) : (
        <FlatList
          data={favorites}
          keyExtractor={item => String(item.id)}
          renderItem={renderItem}
          numColumns={2}
          columnWrapperStyle={styles.row}
          contentContainerStyle={styles.content}
        />
      )}
    </ScreenWrapper>
  );
};

export default FavoritesScreen;

const styles = StyleSheet.create({
  header: { paddingHorizontal: 16, paddingTop: 20, paddingBottom: 12, gap: 2 },
  row: { justifyContent: 'space-between', marginBottom: 12 },
  content: { paddingHorizontal: 16, paddingBottom: 16 },
  message: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12 },
});
