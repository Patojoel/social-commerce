import { workspaceExtraArgument } from "@/modules/workspace/config/workspaceExtraArguments";
import type { AppDependencies } from "./dependencies";


export const extraArgument: AppDependencies = {
    workspace: {
        ...workspaceExtraArgument
    }
}