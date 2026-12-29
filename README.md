# Product Explorer Plus

A React Native app for browsing Fake Store API products, viewing details, and saving favorites on the device.

## Prerequisites

- Node.js 22 LTS or a compatible newer LTS version and npm
- An Android emulator or iOS Simulator with the Expo tooling required by the installed SDK
- Internet access for product data and images

## Setup and run

From this directory:

```bash
npm ci
npm start
```

## Validation

```bash
npm run typecheck
npm test
```

Jest and React Native Testing Library cover product loading, retry, favorite persistence and shared state. Tests mock the API and AsyncStorage and do not require network access.

## Libraries

- Expo, React Native and TypeScript for the mobile app
- React Navigation native stack and bottom tabs for navigation
- React Native Paper for UI components and theming
- Zustand for shared state
- Axios for HTTP requests
- AsyncStorage for local favorites
- Jest and React Native Testing Library for tests
- Reactotron for development debugging

## Architecture

- `src/screens` contains Products, Product Detail and Favorites.
- `src/components` contains reusable cards, buttons, the screen wrapper and favorite synchronization.
- `src/services` contains the Axios client, product endpoint and response validation.
- `src/state` contains separate product and favorite stores.
- `src/types` defines the Product type and `src/theme` holds the Paper theme.
- Zustand separates product data from shared favorites state.
- API requests are deduplicated and guarded by request IDs.
- Favorites are restored from AsyncStorage and saved in order.
- Zustand was chosen for simple shared state and selective subscriptions.
- Failed requests support retry and preserve previously loaded products.


## Performance

FlatList uses product IDs as stable keys. ProductCard is memoized with memo.


## Assumptions and limitations

- Prices are displayed in USD as provided by Fake Store API.
- Saving full product records allows saved details to remain available offline. They can be outdated until a successful refresh.
- A failed save leaves the current in-memory selection visible until Retry succeeds. Closing the app before a successful save can lose that change.
- The full catalog has no persistent offline cache. Search, category filtering and request cancellation are not implemented.
- Reactotron is enabled in development. For Android, use `adb reverse tcp:9090 tcp:9090` when connecting to Reactotron Desktop through localhost.
