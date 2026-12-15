import { createSlice } from "@reduxjs/toolkit";

import type { ErrorState } from "@/shared/errors/getErrorState";

import { GetAllProductsAsync } from "../usecases/all/GetAllProductsAsync";
import type { Product } from "../models/products";

interface ProductsState {
    products: Product[];
    total: number;
    page: number;
    limit: number;
    isLoading: boolean;
    error: ErrorState | null;
}

const initialState: ProductsState = {
    products: [],
    total: 0,
    page: 1,
    limit: 10,
    isLoading: false,
    error: null,
};

const productsSlice = createSlice({
    name: "products",
    initialState,
    reducers: {
        resetProductsState: () => initialState,
        clearProductsError: (state) => {
            state.error = null;
        },
    },
    extraReducers: (builder) => {
        builder
            .addCase(GetAllProductsAsync.pending, (state) => {
                state.isLoading = true;
                state.error = null;
            })
            .addCase(GetAllProductsAsync.fulfilled, (state, action) => {
                state.isLoading = false;
                state.products = action.payload.products;
                state.total = action.payload.total;
                state.page = action.payload.page;
                state.limit = action.payload.limit;
                state.error = null;
            })
            .addCase(GetAllProductsAsync.rejected, (state, action) => {
                state.isLoading = false;
                state.error =
                    action.payload ?? {
                        message: action.error.message ?? "Une erreur est survenue.",
                    };
            });
    },
});

export const {
    resetProductsState,
    clearProductsError,
} = productsSlice.actions;

export const productsReducer = productsSlice.reducer;