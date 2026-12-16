import { createAsyncThunk } from "@reduxjs/toolkit";
import type { AppDispatch, RootState } from "./create-store";
import type { AppDependencies } from "@/app/config/dependencies";
import type { ErrorState } from "@/shared/errors/getErrorState";
import { getErrorState } from "@/shared/errors/getErrorState";

export const createAppAsyncThunk = createAsyncThunk.withTypes<{
    state: RootState;
    dispatch: AppDispatch;
    extra: AppDependencies;
    rejectValue: ErrorState;
}>();

interface OwnProps<T, TReject> {
    apiCall: Promise<T>;
    rejectWithValue: (value: ErrorState) => TReject;
    error?: (data: T) => boolean;
    errorResponse?: (data: T) => unknown;
    onSuccess?: (data: T) => void;
}

export const apiMiddleware = async <T, TReject>(
    props: OwnProps<T, TReject>,
): Promise<T | TReject> => {
    const {
        apiCall,
        rejectWithValue,
        error,
        errorResponse,
        onSuccess,
    } = props;

    try {
        const response = await apiCall;

        if (error?.(response)) {
            return rejectWithValue(
                getErrorState(errorResponse?.(response) ?? response),
            );
        }

        onSuccess?.(response);

        return response;
    } catch (error: unknown) {
        return rejectWithValue(getErrorState(error));
    }
};