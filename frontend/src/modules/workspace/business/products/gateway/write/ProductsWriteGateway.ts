
export interface CreateProductCommand {
    name: string
    description?: string
    price: number
    currency: string
}

export interface UpdateProductCommand {
    id: string
    name?: string
    description?: string
    price?: number
    currency?: string
}

export interface CreateProductResponse {
    status: string,
    message: string
    isCreated: boolean
}
export interface UpdateProductResponse {
    status: string,
    message: string
    isUpdated: boolean
}
export interface DeleteProductResponse {
    status: string,
    message: string
    isDeleted: boolean
}

export interface ProductsWriteGateway {
    create(command: CreateProductCommand): Promise<CreateProductResponse>
    update(command: UpdateProductCommand): Promise<UpdateProductResponse>
    // delete(id: string): Promise<DeleteProductResponse>
}