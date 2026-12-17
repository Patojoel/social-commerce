
import { workspaceReducers } from "@/modules/workspace/workspaceReducers";
import { combineReducers } from "@reduxjs/toolkit";
import { api } from "./api";

export const rootReducer = combineReducers({
    workspaceReducers,
    [api.reducerPath]: api.reducer,
});
