import type { Product } from "../../models/products"


export interface GetAllProductsResponse {
    products: Product[]
    total: number
    page: number
    limit: number
}