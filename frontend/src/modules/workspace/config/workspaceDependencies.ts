import type { ProductsReadGateway } from "../business/products/gateway/read/ProductsReadGateway"
import type { ProductsWriteGateway } from "../business/products/gateway/write/ProductsWriteGateway"


export interface workspaceDependencies {

    products: {
        productReadGateway: ProductsReadGateway,
        productWriteGateway: ProductsWriteGateway
    }
}