import type { RootState } from "@/app/store/create-store";

const selectListCriteria = (state: RootState) =>
    state.workspaceReducers.businessReducers.productsReducer.listCriteria

export const ProductSelector = {
    selectListCriteria,
}
