import type { RootState } from "@/app/store/create-store";
import { createSelector } from "@reduxjs/toolkit";

const getProductsState = (state: RootState) =>
    state.workspaceReducers.businessReducers.productsReducer

const selectAllProducts = createSelector(
    [getProductsState],
    (state) => {
        return state.products
    }
)
const selectProductsTotal = (state: RootState) =>
    getProductsState(state).total


const selectProductsLoading = (state: RootState) =>
    getProductsState(state).isLoading

export const ProductSelector = {
    selectAllProducts,
    selectProductsTotal,
    selectProductsLoading
}