import { HttpProductsReadGateway } from "../business/products/infra/repo/read/HttpProductsReadGateway";
import { HttpProductsWriteGateway } from "../business/products/infra/repo/write/HttpProductsWriteGateway";
import type { workspaceDependencies } from "./workspaceDependencies";



export const workspaceExtraArgument: workspaceDependencies = {
    products: {
        productReadGateway: new HttpProductsReadGateway(),
        productWriteGateway: new HttpProductsWriteGateway()
    }
}