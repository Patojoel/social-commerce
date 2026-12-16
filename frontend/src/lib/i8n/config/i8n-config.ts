
import { EN_LOCALE_MESSAGE } from "../lang/en";
import { FR_LOCALE_MESSAGE } from "../lang/fr";
import type { LanguageType, LocaleType } from "../type/LanguageType";

export const SUPPORTED_LANG = {
  en: "en-US",
  fr: "fr-FR",
} as const;

export const LOCALE_MESSAGES = {
  [SUPPORTED_LANG.en]: EN_LOCALE_MESSAGE,
  [SUPPORTED_LANG.fr]: FR_LOCALE_MESSAGE,
};

export const DEFAULT_LOCALE: LocaleType = SUPPORTED_LANG.fr;

export const getLangSuffix = (locale: string): LanguageType => {
  return locale.toLowerCase().startsWith("fr") ? "Fr" : "En";
};

export const getLocaleFromLanguage = (
  language: LanguageType,
): LocaleType => {
  return language === "Fr"
    ? SUPPORTED_LANG.fr
    : SUPPORTED_LANG.en;
};

export const getLanguageFromLocale = (
  locale: LocaleType,
): LanguageType => {
  return locale === SUPPORTED_LANG.fr ? "Fr" : "En";
};

export const isSupportedLocale = (
  value: unknown,
): value is LocaleType => {
  return (
    value === SUPPORTED_LANG.fr ||
    value === SUPPORTED_LANG.en
  );
};