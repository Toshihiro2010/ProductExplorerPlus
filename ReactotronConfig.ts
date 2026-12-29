import Reactotron from 'reactotron-react-native';

Reactotron.configure({
  name: 'ProductExplorerPlus',
  host: 'localhost',
  port: 9090,
})
  .useReactNative()
  .connect();
