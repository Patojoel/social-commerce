import type { ProductStatus } from "../types/ProductStatus"

export interface Product {
  id: string
  name: string
  description?: string
  price: number
  currency: string
  status: ProductStatus
  createdAt: string
  updatedAt: string
}

