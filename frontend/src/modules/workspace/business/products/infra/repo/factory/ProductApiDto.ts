import type { ProductStatus } from "../../../types/ProductStatus"

export interface ProductApiDto {
  id: string
  name: string
  description: string | null
  price: number
  currency: string
  status: ProductStatus
  created_at: string
  updated_at: string
}

export interface ProductsApiResponseDto {
  products: ProductApiDto[]
  total: number
  page: number
  limit: number
}