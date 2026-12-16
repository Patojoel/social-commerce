import { createRoot } from "react-dom/client";
import "./index.css";
import { Provider } from "react-redux";
import { persistor, store } from "./app/store/create-store.ts";
import App from "./App.tsx";
import { PersistGate } from "redux-persist/integration/react";
import React from "react";
import { LanguageProvider } from "./app/providers/LanguageProvider.tsx";
import { ThemeProvider } from "./app/providers/ThemeProvider.tsx";

createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <ThemeProvider>
      <LanguageProvider>
        <Provider store={store}>
          <PersistGate loading={null} persistor={persistor}>
            <App appStore={store} />
          </PersistGate>
        </Provider>
      </LanguageProvider>
    </ThemeProvider>
  </React.StrictMode>,
);
