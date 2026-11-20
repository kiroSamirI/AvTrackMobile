import 'react-native-gesture-handler/jestSetup';
import { NativeModules } from 'react-native';

jest.mock('react-native-reanimated', () => require('react-native-reanimated/mock'));
jest.mock('@react-native-async-storage/async-storage', () => require('@react-native-async-storage/async-storage/jest/async-storage-mock'));
jest.mock('react-native-device-info', () => require('react-native-device-info/jest/react-native-device-info-mock'));
jest.mock('react-native-share', () => ({
  open: jest.fn(),
  shareSingle: jest.fn(),
  default: { open: jest.fn(), shareSingle: jest.fn() },
}));
jest.mock('react-native-html-to-pdf', () => ({
  convert: jest.fn(),
  default: { convert: jest.fn() },
}));
jest.mock('react-native-svg', () => {
  const React = require('react');
  const mockComponent = (name) => {
    const Comp = (props) => React.createElement(name, props, props.children);
    Comp.displayName = name;
    return Comp;
  };
  return new Proxy(
    {},
    {
      get: (_target, prop) => (prop === '__esModule' ? true : prop === 'default' ? mockComponent('Svg') : mockComponent(String(prop))),
    },
  );
});

NativeModules.ReactLocalization = {
  language: 'en_US',
};
NativeModules.HoneywellScanner = {};
