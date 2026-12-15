
export type HttpMethod =
  | "GET"
  | "POST"
  | "PUT"
  | "PATCH"
  | "DELETE"

export interface HttpRequestConfig {
  url: string
  method: HttpMethod
  headers?: HeadersInit
  body?: unknown
  signal?: AbortSignal
}

export interface HttpClient {
  request<TResponse>(
    config: HttpRequestConfig
  ): Promise<TResponse>
}
