


import { combineReducers } from "@reduxjs/toolkit";
import { businessReducers } from "./business/businessReducers";

export const workspaceReducers = combineReducers({
    businessReducers,

});