import type { AppStore } from "@/app/store/create-store";
import { GetAllProductsAsync } from "../../usecases/all/GetAllProductsAsync";
import type { LoaderFunction } from "react-router";

export const createGetProductsLoader = (store: AppStore): LoaderFunction => (l) => {
    store.dispatch(GetAllProductsAsync({
        page: 1,
        limit: 10,
    }))
}





