import type { RouteObject } from "react-router-dom";
import type { AppStore } from "@/app/store/create-store";
import { createProductsRoutes } from "../../products/routes/productRouter";
import { BUSINESS_ROUTES } from "./businessRoutes";

export const createBusinessRoutes = (
  store: AppStore,
): RouteObject[] => [
  {
    path: BUSINESS_ROUTES.base,
    children: [
      ...createProductsRoutes(store),
      // ...createOrdersRoutes(store),
      // ...createCustomersRoutes(store),
    ],
  },
];