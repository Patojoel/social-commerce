import { api, gatewayQuery } from "@/app/store/api";
import type { AppDispatch, RootState } from "@/app/store/create-store";

import type { Product } from "../../models/products";
import type { GetAllProductsCommand } from "../../usecases/all/GetAllProductsCommand";
import type { GetAllProductsResponse } from "../../usecases/all/GetAllProductsResponse";

export const productsApi = api.injectEndpoints({
  endpoints: (build) => ({
    getAllProducts: build.query<GetAllProductsResponse, GetAllProductsCommand>({
      queryFn: gatewayQuery(({ workspace }, command) =>
        workspace.business.products.productReadGateway.getAll(command),
      ),
      providesTags: (result) => [
        { type: "Product", id: "LIST" },
        ...(result?.products.map(({ id }) => ({ type: "Product" as const, id })) ?? []),
      ],
    }),
  }),
});

export const { useGetAllProductsQuery } = productsApi;

/** Un nouveau produit va en première page, sauf si un filtre peut l'exclure. */
const canShow = (product: Product, { page, search, status }: GetAllProductsCommand) =>
  page === 1 && !search && (!status || status === product.status);

/** Ajoute un produit aux listes déjà en cache. Retourne de quoi annuler. */
export const addProductToLists =
  (product: Product) =>
  (dispatch: AppDispatch, getState: () => RootState): (() => void) => {
    const patches = productsApi.util
      .selectInvalidatedBy(getState(), [{ type: "Product", id: "LIST" }])
      .map(({ originalArgs }) => originalArgs as GetAllProductsCommand)
      .filter((criteria) => canShow(product, criteria))
      .map((criteria) =>
        dispatch(
          productsApi.util.updateQueryData("getAllProducts", criteria, (list) => {
            list.products = [product, ...list.products].slice(0, criteria.limit);
            list.total += 1;
          }),
        ),
      );

    return () => patches.forEach((patch) => patch.undo());
  };
