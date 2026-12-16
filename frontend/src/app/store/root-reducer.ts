
import { workspaceReducers } from "@/modules/workspace/workspaceReducers";
import { combineReducers } from "@reduxjs/toolkit";

export const rootReducer = combineReducers({
    workspaceReducers,

});
