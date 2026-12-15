
import type {
  HttpClient,
  HttpRequestConfig,
} from "./HttpClient"

import { HttpError } from "./HttpError"

export class FetchHttpClient implements HttpClient {
  constructor(
    private readonly baseUrl: string
  ) {}

  async request<TResponse>(
    config: HttpRequestConfig
  ): Promise<TResponse> {
    const url = this.resolveUrl(config.url)

    const headers = new Headers(config.headers)

    let body: BodyInit | undefined

    if (config.body !== undefined) {
      if (
        config.body instanceof FormData ||
        config.body instanceof URLSearchParams ||
        typeof config.body === "string"
      ) {
        body = config.body
      } else {
        headers.set("Content-Type", "application/json")
        body = JSON.stringify(config.body)
      }
    }

    try {
      const response = await fetch(url, {
        method: config.method,
        headers,
        body,
        signal: config.signal,
        credentials: "include",
      })

      const responseData = await this.parseResponse(response)

      if (!response.ok) {
        throw new HttpError(
          this.getErrorMessage(responseData, response.statusText),
          response.status,
          responseData
        )
      }

      return responseData as TResponse
    } catch (error) {
      if (error instanceof HttpError) {
        throw error
      }

      if (error instanceof DOMException && error.name === "AbortError") {
        throw error
      }

      throw new HttpError(
        "Impossible de contacter le serveur.",
        0,
        error
      )
    }
  }

  private resolveUrl(url: string): string {
    if (/^https?:\/\//i.test(url)) {
      return url
    }

    const normalizedBaseUrl = this.baseUrl.replace(/\/+$/, "")
    const normalizedPath = url.replace(/^\/+/, "")

    return `${normalizedBaseUrl}/${normalizedPath}`
  }

  private async parseResponse(
    response: Response
  ): Promise<unknown> {
    if (response.status === 204) {
      return undefined
    }

    const text = await response.text()

    if (!text) {
      return undefined
    }

    try {
      return JSON.parse(text) as unknown
    } catch {
      return text
    }
  }

  private getErrorMessage(
    data: unknown,
    fallback: string
  ): string {
    if (
      typeof data === "object" &&
      data !== null &&
      "message" in data
    ) {
      const message = data.message

      if (typeof message === "string") {
        return message
      }
    }

    return fallback || "Une erreur HTTP est survenue."
  }
}
