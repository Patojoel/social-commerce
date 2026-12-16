import { commonsEnLang } from "./commons/commons-en";
import { appShellEnLang } from "./app-shell/app-shell-en";
import { SidebarEnLang } from "./sidebar/sidebar-en";
import { pagesEnLang } from "./pages/pages-en";
import { productsEnLang } from "./products/products-en";
import { mocksEnLang } from "./mocks/mocks-en";
import type { LocalMessage } from "./fr";

export const EN_LOCALE_MESSAGE: Record<LocalMessage, string> = {
  ...commonsEnLang,
  ...appShellEnLang,
  ...SidebarEnLang,
  ...pagesEnLang,
  ...productsEnLang,
  ...mocksEnLang,
};
