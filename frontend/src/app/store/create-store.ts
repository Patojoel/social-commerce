
import { configureStore } from "@reduxjs/toolkit";

import { rootReducer } from "./root-reducer";
import { extraArgument } from "@/app/config/extra-argument";

export const createAppStore = () => {
  return configureStore({
    reducer: rootReducer,

    middleware: (getDefaultMiddleware) =>
      getDefaultMiddleware({
        thunk: {
          extraArgument,
        },
        serializableCheck: true,
      }),
  });
};

export type AppStore = ReturnType<typeof createAppStore>;

export type RootState = ReturnType<typeof rootReducer>;

export type AppDispatch = AppStore["dispatch"];

export const store = createAppStore();
