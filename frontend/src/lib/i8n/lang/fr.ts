import { commonsFrLang } from "./commons/commons-fr";
import { appShellFrLang } from "./app-shell/app-shell-fr";
import { SidebarFrLang } from "./sidebar/sidebar-fr";
import { pagesFrLang } from "./pages/pages-fr";
import { productsFrLang } from "./products/products-fr";
import { mocksFrLang } from "./mocks/mocks-fr";

export const FR_LOCALE_MESSAGE = {
  ...commonsFrLang,
  ...appShellFrLang,
  ...SidebarFrLang,
  ...pagesFrLang,
  ...productsFrLang,
  ...mocksFrLang,
} as const;

export type LocalMessage = keyof typeof FR_LOCALE_MESSAGE;
