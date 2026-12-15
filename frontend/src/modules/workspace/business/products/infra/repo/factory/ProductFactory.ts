import type { Product } from "../../../models/products"
import type {
    ProductApiDto,
    ProductsApiResponseDto,
} from "./ProductApiDto"

export class ProductFactory {
    static fromApi(dto: ProductApiDto): Product {
        return {
            id: dto.id,
            name: dto.name,
            description: dto.description ?? undefined,
            price: dto.price,
            currency: dto.currency,
            status: dto.status,
            createdAt: dto.created_at,
            updatedAt: dto.updated_at,
        }
    }

    static fromApiList(dto: ProductsApiResponseDto) {
        return {
            products: dto.products.map(ProductFactory.fromApi),
            total: dto.total,
            page: dto.page,
            limit: dto.limit,
        }
    }
}