const PRODUCTS_BASE_URL = "/products"

export const productsApiRoutes = {
    all: PRODUCTS_BASE_URL,
    detail: (id: string) => `${PRODUCTS_BASE_URL}/${id}`,
    create: PRODUCTS_BASE_URL,
    update: (id: string) => `${PRODUCTS_BASE_URL}/${id}`,
    delete: (id: string) => `${PRODUCTS_BASE_URL}/${id}`,
} as const