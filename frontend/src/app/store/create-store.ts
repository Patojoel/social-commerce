
import { configureStore } from "@reduxjs/toolkit";
import {
  FLUSH,
  PAUSE,
  PERSIST,
  PURGE,
  REGISTER,
  REHYDRATE,
  createMigrate,
  persistReducer,
  persistStore,
} from "redux-persist";
import localForage from "localforage";

import { extraArgument } from "@/app/config/extra-argument";
import { api } from "./api";
import { rootReducer } from "./root-reducer";
import { listenerMiddleware } from "./listener";

const storage = localForage.createInstance({
  name: "social-commerce",
  storeName: "redux_state",
});

const persistConfig = {
  key: "root",
  version: 2,
  storage,
  // Seuls les slices listés ici sont persistés. Ne jamais y mettre le cache RTK Query.
  whitelist: [],
  // v2 : la v1 persistait tout le store, on repart de l'état initial.
  migrate: createMigrate({ 2: () => undefined }),
};

const persistedReducer = persistReducer(
  persistConfig,
  rootReducer,
);

export const store = configureStore({
  reducer: persistedReducer,

  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      thunk: {
        extraArgument,
      },
      serializableCheck: {
        ignoredActions: [
          FLUSH,
          REHYDRATE,
          PAUSE,
          PERSIST,
          PURGE,
          REGISTER,
        ],
      },
    })
      .prepend(listenerMiddleware.middleware)
      .concat(api.middleware),
});

export const persistor = persistStore(store);

export type AppStore = typeof store;
export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
