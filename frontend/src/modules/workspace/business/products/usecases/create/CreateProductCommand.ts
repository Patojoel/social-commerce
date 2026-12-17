export interface CreateProductCommand {
    /** Généré par le front (`generateUuid`). */
    id: string
    name: string
    description?: string
    price: number
    currency: string
}
