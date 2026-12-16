
import { HttpProductsReadGateway } from "../products/infra/repo/read/HttpProductsReadGateway"
import { HttpProductsWriteGateway } from "../products/infra/repo/write/HttpProductsWriteGateway"
import type { BusinessDependencies } from "./BusinessDependencies"



export const businessExtraArguments: BusinessDependencies = {
    products: {
        productReadGateway: new HttpProductsReadGateway(),
        productWriteGateway: new HttpProductsWriteGateway()
    }
}