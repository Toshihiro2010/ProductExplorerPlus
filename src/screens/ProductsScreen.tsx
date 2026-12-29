import React, { useCallback, useEffect } from 'react';
import { FlatList, StyleSheet, View } from 'react-native';
import { ActivityIndicator, Button, Text, useTheme } from 'react-native-paper';
import { useNavigation } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { RootStackParams } from '../../App';
import { ProductCard } from '../components/ProductCard';
import { useProductStore } from '../state/productStore';
import type { Product } from '../types/product';

const ProductsScreen = () => {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParams>>();
  const products = useProductStore(s => s.products);
  const loading = useProductStore(s => s.loading);
  const error = useProductStore(s => s.error);
  const fetchProducts = useProductStore(s => s.fetchProducts);

  useEffect(() => {
    void fetchProducts();
  }, [fetchProducts]);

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
    <View
      style={[
        styles.screen,
        {
          backgroundColor: theme.colors.background,
          paddingTop: insets.top,
          paddingLeft: insets.left,
          paddingRight: insets.right,
        },
      ]}
    >
      <View style={styles.header}>
        <Text variant="headlineLarge">Products</Text>
        {!loading && !error && (
          <Text variant="bodyMedium">{products.length} items</Text>
        )}
      </View>
      {loading && products.length === 0 ? (
        <View style={styles.message}>
          <ActivityIndicator />
          <Text>Loading products…</Text>
        </View>
      ) : error && products.length === 0 ? (
        <View style={styles.message}>
          <Text>{error}</Text>
          <Button mode="contained" onPress={() => void fetchProducts()}>
            Retry
          </Button>
        </View>
      ) : (
        <FlatList
          data={products}
          keyExtractor={item => String(item.id)}
          renderItem={renderItem}
          numColumns={2}
          columnWrapperStyle={styles.row}
          contentContainerStyle={styles.content}
          refreshing={loading}
          onRefresh={() => void fetchProducts()}
          ListHeaderComponent={
            error ? (
              <View style={styles.banner}>
                <Text>Couldn’t refresh. Showing previous results.</Text>
                <Button onPress={() => void fetchProducts()}>Retry</Button>
              </View>
            ) : null
          }
          ListEmptyComponent={
            <View style={styles.message}>
              <Text>No products available</Text>
              <Button onPress={() => void fetchProducts()}>Refresh</Button>
            </View>
          }
        />
      )}
    </View>
  );
};

export default ProductsScreen;

const styles = StyleSheet.create({
  screen: { flex: 1 },
  header: { paddingHorizontal: 16, paddingTop: 20, paddingBottom: 12, gap: 2 },
  row: { justifyContent: 'space-between', marginBottom: 12 },
  content: { paddingHorizontal: 16, paddingBottom: 16, flexGrow: 1 },
  message: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
    gap: 12,
  },
  banner: { padding: 8, marginBottom: 12 },
});
