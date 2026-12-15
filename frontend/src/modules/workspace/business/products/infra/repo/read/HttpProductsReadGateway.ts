import type {

    ProductsReadGateway,
} from "../../../gateway/read/ProductsReadGateway"


import { HttpProvider } from "@/infrastructure/http/HttpProvider"
import { ProductFactory } from "../factory/ProductFactory"

import type {
    ProductApiDto,
    ProductsApiResponseDto,
} from "../factory/ProductApiDto"
import type { Product } from "../../../models/products"
import { productsApiRoutes } from "../api-routes/products-api-routes"
import type { GetAllProductsCommand } from "../../../usecases/all/GetAllProductsCommand"
import type { GetAllProductsResponse } from "../../../usecases/all/GetAllProductsResponse"

export class HttpProductsReadGateway
    extends HttpProvider
    implements ProductsReadGateway {
    async getAll(query: GetAllProductsCommand): Promise<GetAllProductsResponse> {
        const params = new URLSearchParams({
            page: String(query.page),
            limit: String(query.limit),
        })

        // if (query.search) {
        //     params.set("search", query.search)
        // }

        // if (query.status) {
        //     params.set("status", query.status)
        // }

        const response = await this.getWithResult<ProductsApiResponseDto>(
            { url: `${productsApiRoutes.all}?${params.toString()}`, }
        )

        return ProductFactory.fromApiList(response)
    }

    async getById(id: string): Promise<Product> {
        const response = await this.getWithResult<ProductApiDto>(
            { url: productsApiRoutes.detail(id), }
        )

        return ProductFactory.fromApi(response)
    }
}