import {
    createAppAsyncThunk,
    apiMiddleware,
} from "@/app/store/create-app-thunk";

import { addProductToLists, productsApi } from "../../infra/api/productsApi";
import { ProductFactory } from "../../infra/repo/factory/ProductFactory";
import type { CreateProductCommand } from "./CreateProductCommand";
import type { CreateProductResponse } from "./CreateProductResponse";

/**
 * Affiche le produit tout de suite, puis appelle l'API.
 * Succès : la liste est relue. Échec : le produit affiché est retiré.
 */
export const CreateProductAsync = createAppAsyncThunk<
    CreateProductResponse,
    CreateProductCommand
>(
    "products/create",
    async (
        command,
        {
            dispatch,
            extra: {
                workspace: { business: { products: { productWriteGateway } } },
            },
            rejectWithValue,
        },
    ) => {
        const undo = dispatch(
            addProductToLists(ProductFactory.fromCreateCommand(command)),
        );

        return await apiMiddleware({
            apiCall: productWriteGateway.create(command),
            rejectWithValue: (error) => {
                undo();
                return rejectWithValue(error);
            },
            onSuccess: () => {
                dispatch(
                    productsApi.util.invalidateTags([{ type: "Product", id: "LIST" }]),
                );
            },
        });
    },
);
