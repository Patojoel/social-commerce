
import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type PropsWithChildren,
  type ReactNode,
} from "react";

import { IntlProvider } from "react-intl";
import localForage from "localforage";

import { LocaleContext } from "@/lib/i8n/context/LocaleContext";

import {
  DEFAULT_LOCALE,
  LOCALE_MESSAGES,
  getLanguageFromLocale,
  getLocaleFromLanguage,
  isSupportedLocale,
} from "@/lib/i8n/config/i8n-config";
import type { LanguageType, LocaleType } from "@/lib/i8n/type/LanguageType";



const LANGUAGE_STORAGE_KEY = "app-language";

const languageStorage = localForage.createInstance({
  name: "social-commerce",
  storeName: "preferences",
});

interface LanguageProviderProps extends PropsWithChildren {
  loading?: ReactNode;
}

export function LanguageProvider({
  children,
  loading = null,
}: LanguageProviderProps) {
  const [locale, setLocale] = useState<LocaleType>(DEFAULT_LOCALE);
  const [isInitialized, setIsInitialized] = useState(false);

  // Restore the saved language.
  useEffect(() => {
    let isMounted = true;

    const restoreLanguage = async () => {
      try {
        const savedLocale =
          await languageStorage.getItem<LocaleType>(
            LANGUAGE_STORAGE_KEY,
          );

        if (isMounted && isSupportedLocale(savedLocale)) {
          setLocale(savedLocale);
        }
      } catch (error: unknown) {
        if (import.meta.env.DEV) {
          console.error(
            "Unable to restore application language:",
            error,
          );
        }
      } finally {
        if (isMounted) {
          setIsInitialized(true);
        }
      }
    };

    void restoreLanguage();

    return () => {
      isMounted = false;
    };
  }, []);

  // Change language globally.
  const setLanguage = useCallback(
    (language: LanguageType) => {
      const nextLocale = getLocaleFromLanguage(language);

      setLocale(nextLocale);

      void languageStorage
        .setItem<LocaleType>(
          LANGUAGE_STORAGE_KEY,
          nextLocale,
        )
        .catch((error: unknown) => {
          if (import.meta.env.DEV) {
            console.error(
              "Unable to save application language:",
              error,
            );
          }
        });
    },
    [],
  );

  // Synchronize the HTML document.
  useEffect(() => {
    document.documentElement.lang = locale;
    document.documentElement.dir = "ltr";
  }, [locale]);

  const language = getLanguageFromLocale(locale);

  const contextValue = useMemo(
    () => ({
      locale,
      language,
      setLanguage,
    }),
    [locale, language, setLanguage],
  );

  if (!isInitialized) {
    return <>{loading}</>;
  }

  return (
    <LocaleContext.Provider value={contextValue}>
      <IntlProvider
        locale={locale}
        defaultLocale={DEFAULT_LOCALE}
        messages={LOCALE_MESSAGES[locale]}
        onError={(error) => {
          if (import.meta.env.DEV) {
            console.error("[React Intl]", error);
          }
        }}
      >
        {children}
      </IntlProvider>
    </LocaleContext.Provider>
  );
}
