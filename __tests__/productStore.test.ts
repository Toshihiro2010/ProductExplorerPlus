import { getProducts } from '../src/services/products';
import { useProductStore } from '../src/state/productStore';
import type { Product } from '../src/types/product';

jest.mock('../src/services/products', () => ({ getProducts: jest.fn() }));

const product: Product = {
  id: 1,
  title: 'Macbook',
  price: 100,
  description: 'Macbook Pro13',
  category: 'Laptop',
  image: '',
};

const getProductsMock = jest.mocked(getProducts);

beforeEach(() => {
  jest.resetAllMocks();
  useProductStore.setState({ products: [], loading: false, error: null });
});

test('shares a pending request and stores products', async () => {
  getProductsMock.mockResolvedValue([product]);
  const fetch = useProductStore.getState().fetchProducts;
  const first = fetch();
  expect(fetch()).toBe(first);
  await first;
  expect(getProductsMock).toHaveBeenCalledTimes(1);
  expect(useProductStore.getState().products).toEqual([product]);
});

test('keeps previous products on failure and allows retry', async () => {
  useProductStore.setState({ products: [product] });
  getProductsMock
    .mockRejectedValueOnce(new Error('Offline'))
    .mockResolvedValueOnce([]);
  await useProductStore.getState().fetchProducts();
  expect(useProductStore.getState().error).toBeTruthy();
  expect(useProductStore.getState().products).toEqual([product]);
  await useProductStore.getState().fetchProducts();
  expect(useProductStore.getState().error).toBeNull();
  expect(useProductStore.getState().products).toEqual([]);
});

test('ignores an older response after a newer request completes', async () => {
  let resolveOld!: (products: Product[]) => void;
  const old = new Promise<Product[]>(resolve => {
    resolveOld = resolve;
  });
  getProductsMock.mockReturnValueOnce(old).mockResolvedValueOnce([product]);
  const first = useProductStore.getState().fetchProducts();
  await Promise.resolve();
  await useProductStore.getState().fetchProducts({ supersede: true });
  resolveOld([]);
  await first;
  expect(useProductStore.getState().products).toEqual([product]);
  expect(useProductStore.getState().loading).toBe(false);
});

test('ignores a stale failure while the latest request is pending', async () => {
  let rejectOld!: (reason: Error) => void;
  let resolveNew!: (products: Product[]) => void;
  getProductsMock
    .mockReturnValueOnce(
      new Promise((_, reject) => {
        rejectOld = reject;
      }),
    )
    .mockReturnValueOnce(
      new Promise(resolve => {
        resolveNew = resolve;
      }),
    );
  const first = useProductStore.getState().fetchProducts();
  await Promise.resolve();
  const second = useProductStore.getState().fetchProducts({ supersede: true });
  await Promise.resolve();
  rejectOld(new Error('Old request failed'));
  await first;
  expect(useProductStore.getState().loading).toBe(true);
  expect(useProductStore.getState().error).toBeNull();
  expect(useProductStore.getState().fetchProducts()).toBe(second);
  resolveNew([product]);
  await second;
});
