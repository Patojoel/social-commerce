import { generateUuid } from "@/shared/utils/generateUuid"

import type { Product } from "../../../models/products"
import type { CreateProductCommand } from "../../../usecases/create/CreateProductCommand"
import type { ProductFormValues } from "../../validators/ProductFormSchema"
import type {
    ProductApiDto,
    ProductsApiResponseDto,
} from "./ProductApiDto"

/** Toutes les conversions du module : API, formulaire, command et entité. */
export class ProductFactory {
    /** Entité → formulaire. Sans produit : valeurs par défaut et nouvel id. */
    static toFormValues(product?: Product): ProductFormValues {
        return {
            id: product?.id ?? generateUuid(),
            name: product?.name ?? "",
            description: product?.description ?? "",
            price: product?.price ?? 0,
            currency: product?.currency ?? "",
        }
    }

    /** Formulaire validé → command. */
    static toCreateCommand(values: ProductFormValues): CreateProductCommand {
        return {
            id: values.id,
            name: values.name,
            description: values.description || undefined,
            price: values.price,
            currency: values.currency,
        }
    }

    /** Command → entité provisoire, affichée en attendant la relecture de l'API. */
    static fromCreateCommand(command: CreateProductCommand): Product {
        const now = new Date().toISOString()

        return {
            ...command,
            status: "draft",
            createdAt: now,
            updatedAt: now,
        }
    }

    /** API → entité. */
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