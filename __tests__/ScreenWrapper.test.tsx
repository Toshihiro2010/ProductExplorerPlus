import { Text } from 'react-native';
import { render, screen } from '@testing-library/react-native';
import { ScreenWrapper } from '../src/components/ScreenWrapper';

jest.mock('react-native-paper', () => ({
  useTheme: () => ({ colors: { background: '#F9F8F5' } }),
}));

jest.mock('react-native-safe-area-context', () => ({
  useSafeAreaInsets: () => ({ top: 24, bottom: 16, left: 4, right: 6 }),
}));

test('ScreenWrapper renders children', () => {
  render(
    <ScreenWrapper>
      <Text>Products</Text>
    </ScreenWrapper>,
  );

  expect(screen.getByText('Products')).toBeTruthy();
});
