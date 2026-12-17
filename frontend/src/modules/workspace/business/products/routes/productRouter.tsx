import type { RouteObject } from "react-router-dom";
import type { AppStore } from "@/app/store/create-store";
import { createGetProductsLoader } from "../infra/loaders/GetProductsLoader";
import { PRODUCTS_ROUTES } from "./productRoutes";

export const createProductsRoutes = (store: AppStore): RouteObject[] => [
  {
    path: PRODUCTS_ROUTES.base,
    loader: createGetProductsLoader(store),
    lazy: {
      Component: async () =>
        (await import("../infra/ui/Productspageview")).ProductsPageView,
    },
    children: [],
  },
];
