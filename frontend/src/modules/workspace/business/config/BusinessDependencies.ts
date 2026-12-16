import type { ProductsReadGateway } from "../products/gateway/read/ProductsReadGateway"
import type { ProductsWriteGateway } from "../products/gateway/write/ProductsWriteGateway"



export interface BusinessDependencies {
    products: {
        productReadGateway: ProductsReadGateway,
        productWriteGateway: ProductsWriteGateway
    }
}