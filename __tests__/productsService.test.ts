import { api } from '../src/services/api';
import { getProducts } from '../src/services/products';

jest.mock('../src/services/api', () => ({
  api: { get: jest.fn() },
}));

test('uses an empty image when the API omits it', async () => {
  const product = {
    id: 1,
    title: 'Bag',
    price: 10,
    description: 'A bag',
    category: 'Clothing',
  };
  jest.mocked(api.get).mockResolvedValue({ data: [product] });
  await expect(getProducts()).resolves.toEqual([{ ...product, image: '' }]);
});

test('rejects invalid product data', async () => {
  jest.mocked(api.get).mockResolvedValue({ data: [{ id: 1 }] });
  await expect(getProducts()).rejects.toThrow('Invalid product response');
});
