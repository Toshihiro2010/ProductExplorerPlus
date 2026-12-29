import React, { memo, useState } from 'react';
import { Image, StyleSheet, View } from 'react-native';
import { Card, Text, useTheme } from 'react-native-paper';
import Ionicons from '@expo/vector-icons/Ionicons';
import { FavoriteButton } from './FavoriteButton';
import type { Product } from '../types/product';

type Props = {
  product: Product;
  onPress: (id: number) => void;
};

export const ProductCard = memo(({ product, onPress }: Props) => {
  const theme = useTheme();
  const [failedImage, setFailedImage] = useState<string | null>(null);

  return (
    <Card
      mode="contained"
      style={[styles.card, { backgroundColor: theme.colors.surface }]}
      onPress={() => onPress(product.id)}
      accessibilityLabel={`View ${product.title}`}
    >
      <View style={styles.imageBox}>
        {product.image && failedImage !== product.image ? (
          <Image
            source={{ uri: product.image }}
            style={styles.image}
            resizeMode="contain"
            onError={() => setFailedImage(product.image)}
          />
        ) : (
          <View style={styles.fallback}>
            <Ionicons
              name="image-outline"
              size={28}
              color={theme.colors.onSurfaceVariant}
            />
            <Text variant="labelSmall">Image unavailable</Text>
          </View>
        )}
      </View>
      <View style={styles.favorite}>
        <FavoriteButton product={product} />
      </View>
      <View style={styles.body}>
        <Text variant="titleSmall" numberOfLines={2} style={styles.title}>
          {product.title}
        </Text>
        <Text variant="titleMedium" style={{ color: theme.colors.primary }}>
          ${product.price.toFixed(2)}
        </Text>
      </View>
    </Card>
  );
});

const styles = StyleSheet.create({
  favorite: { position: 'absolute', top: 0, right: 0 },
  card: { width: '48%', borderRadius: 18, overflow: 'hidden' },
  imageBox: {
    height: 150,
    padding: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  image: { width: '100%', height: '100%' },
  fallback: { alignItems: 'center', gap: 4 },
  body: { paddingHorizontal: 12, paddingBottom: 14, gap: 6 },
  title: { minHeight: 40 },
});
