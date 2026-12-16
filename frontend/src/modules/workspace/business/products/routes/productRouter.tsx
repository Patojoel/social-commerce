import type { RouteObject } from "react-router-dom";
import type { AppStore } from "@/app/store/create-store";
import { createGetProductsLoader } from "../infra/loaders/GetProductsLoader";
import { ProductsPageView } from "../infra/ui/Productspageview";
import { PRODUCTS_ROUTES } from "./productRoutes";

export const createProductsRoutes = (store: AppStore): RouteObject[] => [
  {
    path: PRODUCTS_ROUTES.base,
    loader: createGetProductsLoader(store),
    element: <ProductsPageView />,
    children: [],
  },
];
