import type { LoaderFunction } from "react-router-dom";

import type { AppStore } from "@/app/store/create-store";
import { ProductSelector } from "../../slices/ProductsSelectors";
import { productsApi } from "../api/productsApi";

/** Précharge la liste ; l'écran la lit ensuite avec `useGetAllProductsQuery`. */
export const createGetProductsLoader = (store: AppStore): LoaderFunction => () => {
    const criteria = ProductSelector.selectListCriteria(store.getState());

    store.dispatch(productsApi.util.prefetch("getAllProducts", criteria, {}));

    return null;
}
