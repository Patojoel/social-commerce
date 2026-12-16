
import { configureStore } from "@reduxjs/toolkit";
import {
    FLUSH,
    PAUSE,
    PERSIST,
    PURGE,
    REGISTER,
    REHYDRATE,
    persistReducer,
    persistStore,
} from "redux-persist";
import localForage from "localforage";

import { extraArgument } from "@/app/config/extra-argument";
import { rootReducer } from "./root-reducer";

// Instance dédiée au stockage de l'application.
const storage = localForage.createInstance({
    name: "social-commerce",
    storeName: "redux_state",
});

// Configuration Redux Persist.
const persistConfig = {
    key: "root",
    version: 1,
    storage,
    whitelist: ["products"],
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
        }),
});

export const persistor = persistStore(store);

export type AppStore = typeof store;
export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
