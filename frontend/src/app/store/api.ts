import {
  createApi,
  fakeBaseQuery,
  type BaseQueryApi,
} from "@reduxjs/toolkit/query/react";

import type { AppDependencies } from "@/app/config/dependencies";
import { getErrorState, type ErrorState } from "@/shared/errors/getErrorState";

/**
 * API RTK Query unique de l'application. Chaque module y ajoute ses lectures
 * avec `api.injectEndpoints` dans `infra/api/<module>Api.ts`.
 */
export const api = createApi({
  reducerPath: "api",
  baseQuery: fakeBaseQuery<ErrorState>(),
  tagTypes: ["Product"],
  endpoints: () => ({}),
});

/** Construit une `queryFn` qui lit via un gateway injecté (`extraArgument`). */
export const gatewayQuery =
  <TResult, TArg>(
    read: (dependencies: AppDependencies, arg: TArg) => Promise<TResult>,
  ) =>
  async (
    arg: TArg,
    { extra }: BaseQueryApi,
  ): Promise<{ data: TResult } | { error: ErrorState }> => {
    try {
      return { data: await read(extra as AppDependencies, arg) };
    } catch (error: unknown) {
      return { error: getErrorState(error) };
    }
  };
