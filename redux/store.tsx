import { configureStore } from "@reduxjs/toolkit";
import mainReducer from "./features/mainSlice";
import weatherReducer from "./features/weatherSlice";

import { persistStore, persistReducer } from "redux-persist";
import storage from "redux-persist/lib/storage"; // defaults to localStorage

import { combineReducers } from "redux";

const rootReducer = combineReducers({
  main: mainReducer,
  weather: weatherReducer,
});

const persistConfig = {
  key: "root",
  storage,
  // whitelist: ["sidebar"], // only persist sidebar
};

const persistedReducer = persistReducer(persistConfig, rootReducer);

export const store = configureStore({
  reducer: persistedReducer,
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: false,
    }),
});

export const persistor = persistStore(store);

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
