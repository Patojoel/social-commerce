import type { productsFrLang } from "./products-fr";

export const productsEnLang: Record<keyof typeof productsFrLang, string> = {
  "products.title": "Products",
  "products.loading": "Loading products...",
  "products.empty": "No products yet. Your shop's products will appear here.",
  "products.error":
    "Products could not be loaded. Check your connection, then try again.",
  "products.retry": "Try again",
  "products.form.name.required": "Give the product a name.",
  "products.form.price.positive": "Enter a price above 0.",
  "products.form.currency.invalid":
    "Enter a currency as 3 capital letters, for example XAF or EUR.",
};
