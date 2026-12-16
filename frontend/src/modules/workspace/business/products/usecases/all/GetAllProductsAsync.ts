import {
    createAppAsyncThunk,
    apiMiddleware,
} from "@/app/store/create-app-thunk";

import type { GetAllProductsCommand } from "./GetAllProductsCommand";
import type { GetAllProductsResponse } from "./GetAllProductsResponse";

export const GetAllProductsAsync = createAppAsyncThunk<
    GetAllProductsResponse,
    GetAllProductsCommand
>(
    "products/get-all",
    async (
        command,
        {
            extra: {
                workspace: { business: { products: { productReadGateway } } },
            },
            rejectWithValue,
        },
    ) => {
        return await apiMiddleware({
            apiCall: productReadGateway.getAll(command),
            rejectWithValue,
        });
    },
);