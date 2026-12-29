import type { Product } from '../types/product';
import { api } from './api';

export const isProduct = (value: unknown): value is Product => {
  if (!value || typeof value !== 'object') {
    return false;
  }
  const product = value as Record<string, unknown>;
  return (
    typeof product.id === 'number' &&
    Number.isFinite(product.id) &&
    typeof product.title === 'string' &&
    typeof product.price === 'number' &&
    Number.isFinite(product.price) &&
    typeof product.description === 'string' &&
    typeof product.category === 'string' &&
    typeof product.image === 'string'
  );
};

export const getProducts = async (): Promise<Product[]> => {
  const { data } = await api.get<unknown>('/products');
  if (!Array.isArray(data) || !data.every(isProduct)) {
    throw new Error('Invalid product response');
  }
  return data;
};
