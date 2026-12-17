import type {
    // DeleteProductResponse,
    ProductsWriteGateway,
    UpdateProductCommand,
    UpdateProductResponse,
} from "../../../gateway/write/ProductsWriteGateway"
import type { CreateProductCommand } from "../../../usecases/create/CreateProductCommand"
import type { CreateProductResponse } from "../../../usecases/create/CreateProductResponse"

import { HttpProvider } from "@/infrastructure/http/HttpProvider"
import { productsApiRoutes } from "../api-routes/products-api-routes"

export class HttpProductsWriteGateway
    extends HttpProvider
    implements ProductsWriteGateway {
    async create(command: CreateProductCommand): Promise<CreateProductResponse> {
        const response = await this.postWithResult<CreateProductResponse>({
            command,
            url: productsApiRoutes.create,

        })
        return {
            status: response.status,
            message: response.message,
            isCreated: response.isCreated
        }

    }

    async update(command: UpdateProductCommand): Promise<UpdateProductResponse> {
        return await this.putWithResult({
            command,
            url: productsApiRoutes.update(command.id),
        })
    }

    // async delete(id: string): Promise<DeleteProductResponse> {
    //      return await this.deleteWithResult(
    //         { url: productsApiRoutes.delete(id) }
    //     )
        
    // }
}