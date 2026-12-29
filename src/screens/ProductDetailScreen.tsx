import React, { useEffect, useState } from 'react';
import { Image, ScrollView, StyleSheet, View } from 'react-native';
import { ActivityIndicator, Button, Text, useTheme } from 'react-native-paper';
import Ionicons from '@expo/vector-icons/Ionicons';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParams } from '../../App';
import { FavoriteButton } from '../components/FavoriteButton';
import { useFavoriteStore } from '../state/favoriteStore';
import { useProductStore } from '../state/productStore';

type Props = NativeStackScreenProps<RootStackParams, 'ProductDetail'>;

const ProductDetailScreen = ({ route }: Props) => {
  const theme = useTheme();
  const { productId } = route.params;
  const serverProduct = useProductStore(s =>
    s.products.find(p => p.id === productId),
  );
  const savedProduct = useFavoriteStore(s =>
    s.favorites.find(p => p.id === productId),
  );
  const product = serverProduct ?? savedProduct;
  const loading = useProductStore(s => s.loading);
  const error = useProductStore(s => s.error);
  const fetchProducts = useProductStore(s => s.fetchProducts);
  const [requestedId, setRequestedId] = useState<number | null>(null);
  const [failedImage, setFailedImage] = useState<string | null>(null);

  useEffect(() => {
    if (!product && requestedId !== productId) {
      setRequestedId(productId);
      void fetchProducts();
    }
  }, [productId, product, requestedId, fetchProducts]);

  if (!product) {
    return (
      <View
        style={[styles.message, { backgroundColor: theme.colors.background }]}
      >
        {loading || requestedId !== productId ? (
          <ActivityIndicator />
        ) : (
          <>
            <Text>{error ?? 'Product not found.'}</Text>
            {error && (
              <Button onPress={() => void fetchProducts()}>Retry</Button>
            )}
          </>
        )}
      </View>
    );
  }

  return (
    <ScrollView
      style={{ backgroundColor: theme.colors.background }}
      contentContainerStyle={styles.content}
    >
      <View
        style={[styles.imageBox, { backgroundColor: theme.colors.surface }]}
      >
        {product.image && failedImage !== product.image ? (
          <Image
            source={{ uri: product.image }}
            style={styles.image}
            resizeMode="contain"
            accessibilityLabel={product.title}
            onError={() => setFailedImage(product.image)}
          />
        ) : (
          <View style={styles.fallback}>
            <Ionicons
              name="image-outline"
              size={36}
              color={theme.colors.onSurfaceVariant}
            />
            <Text>Image unavailable</Text>
          </View>
        )}
      </View>
      <Text variant="labelLarge" style={{ color: theme.colors.primary }}>
        {product.category.toUpperCase()}
      </Text>
      <Text variant="headlineSmall">{product.title}</Text>
      <Text variant="headlineSmall" style={{ color: theme.colors.primary }}>
        ${product.price.toFixed(2)}
      </Text>
      <FavoriteButton product={product} />
      <Text variant="titleMedium">Description</Text>
      <Text
        variant="bodyLarge"
        style={{ color: theme.colors.onSurfaceVariant }}
      >
        {product.description}
      </Text>
    </ScrollView>
  );
};

export default ProductDetailScreen;

const styles = StyleSheet.create({
  content: { padding: 16, paddingBottom: 32, gap: 14 },
  imageBox: {
    height: 300,
    borderRadius: 22,
    padding: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  image: { width: '100%', height: '100%' },
  fallback: { alignItems: 'center', gap: 8 },
  message: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
    gap: 12,
  },
});
