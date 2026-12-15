import { workspaceExtraArgument } from "@/modules/workspace/config/workspaceExtraArguments";
import type { Dependencies } from "./dependencies";


export const extraArgument: Dependencies = {
    workspace: {
        ...workspaceExtraArgument
    }
}