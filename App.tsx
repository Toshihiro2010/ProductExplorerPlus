import React from 'react';
import Ionicons from '@expo/vector-icons/Ionicons';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { PaperProvider, Text } from 'react-native-paper';
import { StyleSheet, View } from 'react-native';
import { theme } from './src/theme/theme';

export type RootStackParams = {
  Home: undefined;
  ProductDetail: { productId: number };
};

const Stack = createNativeStackNavigator<RootStackParams>();
const Tabs = createBottomTabNavigator();

const Placeholder = ({ title }: { title: string }) => (
  <View style={styles.container}>
    <Text variant="headlineMedium">{title}</Text>
  </View>
);

const ProductsScreen = () => <Placeholder title="Products" />;
const FavoritesScreen = () => <Placeholder title="Favorites" />;
const ProductDetailScreen = () => <Placeholder title="Product Detail" />;

const HomeTabs = () => (
  <Tabs.Navigator screenOptions={{ headerShown: false }}>
    <Tabs.Screen
      name="Products"
      component={ProductsScreen}
      options={{
        tabBarIcon: ({ color, size, focused }) => (
          <Ionicons
            name={focused ? 'grid' : 'grid-outline'}
            color={color}
            size={size}
          />
        ),
      }}
    />
    <Tabs.Screen
      name="Favorites"
      component={FavoritesScreen}
      options={{
        tabBarIcon: ({ color, size, focused }) => (
          <Ionicons
            name={focused ? 'heart' : 'heart-outline'}
            color={color}
            size={size}
          />
        ),
      }}
    />
  </Tabs.Navigator>
);

const App = () => (
  <SafeAreaProvider>
    <PaperProvider theme={theme}>
      <NavigationContainer>
        <Stack.Navigator>
          <Stack.Screen
            name="Home"
            component={HomeTabs}
            options={{ headerShown: false }}
          />
          <Stack.Screen
            name="ProductDetail"
            component={ProductDetailScreen}
            options={{ title: 'Product Detail' }}
          />
        </Stack.Navigator>
      </NavigationContainer>
    </PaperProvider>
  </SafeAreaProvider>
);

export default App;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: theme.colors.background,
  },
  });
