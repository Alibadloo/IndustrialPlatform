import { configureStore } from '@reduxjs/toolkit';
import factoryReducer from './factorySlice';
import settingsReducer from './settingsSlice';

export const store = configureStore({
  reducer: {
    factory: factoryReducer,
    settings: settingsReducer,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
