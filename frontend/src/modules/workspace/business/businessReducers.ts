import { combineReducers } from "@reduxjs/toolkit";
import { productsReducer } from "./products/slices/ProductsSlice";



export const businessReducers = combineReducers({
    productsReducer,

});