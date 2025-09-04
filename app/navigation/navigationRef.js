import { createRef } from 'react';

export const navigationRef = createRef();

export function navigate(name, params) {
  if (navigationRef.current) {
    navigationRef.current.navigate(name, params);
  } else {
    console.log(`Navigation to ${name} failed - navigator not mounted`);
  }
}

export function reset(state) {
  if (navigationRef.current) {
    navigationRef.current.reset(state);
  } else {
    console.log('Navigation reset failed - navigator not mounted');
  }
}

export function goBack() {
  if (navigationRef.current) {
    navigationRef.current.goBack();
  } else {
    console.log('Navigation goBack failed - navigator not mounted');
  }
}
