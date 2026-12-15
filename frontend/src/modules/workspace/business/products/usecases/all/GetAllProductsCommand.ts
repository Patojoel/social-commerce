import type { ProductStatus } from "../../types/ProductStatus";

export interface GetAllProductsCommand {
  page: number;
  limit: number;
  search?: string;
  status?: ProductStatus;
}