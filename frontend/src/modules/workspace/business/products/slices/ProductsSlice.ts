import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

import type { GetAllProductsCommand } from "../usecases/all/GetAllProductsCommand";

/**
 * État client uniquement : les critères de la liste.
 * Les produits eux-mêmes vivent dans le cache RTK Query (`infra/api/productsApi.ts`).
 */
interface ProductsState {
    listCriteria: GetAllProductsCommand;
}

const initialState: ProductsState = {
    listCriteria: {
        page: 1,
        limit: 10,
    },
};

const productsSlice = createSlice({
    name: "products",
    initialState,
    reducers: {
        listCriteriaChanged: (
            state,
            action: PayloadAction<Partial<GetAllProductsCommand>>,
        ) => {
            Object.assign(state.listCriteria, action.payload);
        },
        listCriteriaReset: () => initialState,
    },
});

export const {
    listCriteriaChanged,
    listCriteriaReset,
} = productsSlice.actions;

export const productsReducer = productsSlice.reducer;
