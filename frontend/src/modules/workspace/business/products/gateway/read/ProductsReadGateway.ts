import type { Product } from "../../models/products"
import type { GetAllProductsCommand } from "../../usecases/all/GetAllProductsCommand"
import type { GetAllProductsResponse } from "../../usecases/all/GetAllProductsResponse"


export interface ProductsReadGateway {
  getAll(query: GetAllProductsCommand): Promise<GetAllProductsResponse>
  getById(id: string): Promise<Product>
}