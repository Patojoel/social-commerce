
import { handleCleanStoreAndNavigateToLogin } from "./handleCleanStoreAndNavigateToLogin";

import { BACK_END_APP_URL } from "@/config/env";

import { InternetErrorException } from "@/shared/exceptions/InternetErrorException";
import InternalServerException from "@/shared/exceptions/InternalServerException";

export interface HttpProviderUrlOptions {
  url: string;
  signal?: AbortSignal;
}

export interface HttpProviderBodyOptions<TCommand extends object = object> {
  url: string;
  command: TCommand;
  signal?: AbortSignal;
}

export interface HttpProviderFileOptions {
  url: string;
  data: FormData;
}

export abstract class HttpProvider {
  public async get(
    url: string,
    signal?: AbortSignal,
  ): Promise<Response> {
    return this.fetchData(url, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
      },
      signal,
    });
  }

  public async post<TCommand extends object>(
    url: string,
    command: TCommand,
    signal?: AbortSignal,
    blob = false,
  ): Promise<Response> {
    const token = await this.token();

    return this.fetchData(url, {
      method: "POST",
      headers: {
        "X-CSRF-TOKEN": token,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(command),
      signal,
      blob,
    });
  }

  public async put<TCommand extends object>(
    url: string,
    command: TCommand,
    signal?: AbortSignal,
  ): Promise<Response> {
    const token = await this.token();

    return this.fetchData(url, {
      method: "PUT",
      headers: {
        "X-CSRF-TOKEN": token,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(command),
      signal,
    });
  }

  public async patch<TCommand extends object>(
    url: string,
    command: TCommand,
    signal?: AbortSignal,
  ): Promise<Response> {
    const token = await this.token();

    return this.fetchData(url, {
      method: "PATCH",
      headers: {
        "X-CSRF-TOKEN": token,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(command),
      signal,
    });
  }

  public async delete(url: string): Promise<Response> {
    const token = await this.token();

    return this.fetchData(url, {
      method: "DELETE",
      headers: {
        "X-CSRF-TOKEN": token,
        "Content-Type": "application/json",
      },
    });
  }

  public async postFile(
    url: string,
    data: FormData,
  ): Promise<Response> {
    const token = await this.token();

    return this.fetchData(url, {
      method: "POST",
      headers: {
        "X-CSRF-TOKEN": token,
      },
      body: data,
    });
  }

  public async getWithResult<TResponse>(
    { url, signal }: HttpProviderUrlOptions,
  ): Promise<TResponse> {
    const response = await this.executeRequest(() =>
      this.get(url, signal),
    );

    return this.parseJsonResponse<TResponse>(response);
  }

  public async postWithResult<
    TResponse,
    TCommand extends object = object,
  >(
    { url, command, signal }: HttpProviderBodyOptions<TCommand>,
  ): Promise<TResponse> {
    const response = await this.executeRequest(() =>
      this.post(url, command, signal),
    );

    return this.parseJsonResponse<TResponse>(response);
  }

  public async putWithResult<
    TResponse,
    TCommand extends object = object,
  >(
    { url, command, signal }: HttpProviderBodyOptions<TCommand>,
  ): Promise<TResponse> {
    const response = await this.executeRequest(() =>
      this.put(url, command, signal),
    );

    return this.parseJsonResponse<TResponse>(response);
  }

  public async patchWithResult<
    TResponse,
    TCommand extends object = object,
  >(
    { url, command, signal }: HttpProviderBodyOptions<TCommand>,
  ): Promise<TResponse> {
    const response = await this.executeRequest(() =>
      this.patch(url, command, signal),
    );

    return this.parseJsonResponse<TResponse>(response);
  }

  public async deleteWithResult(
    { url }: HttpProviderUrlOptions,
  ): Promise<void> {
    const response = await this.executeRequest(() =>
      this.delete(url),
    );

    this.ensureSuccessfulResponse(response);
  }

  public async postFileWithResult<TResponse>(
    { url, data }: HttpProviderFileOptions,
  ): Promise<TResponse> {
    const response = await this.executeRequest(() =>
      this.postFile(url, data),
    );

    return this.parseJsonResponse<TResponse>(response);
  }

  public async downloadWithPost<TCommand extends object>({
    url,
    command,
  }: HttpProviderBodyOptions<TCommand>): Promise<{
    blob: Blob;
    fileName?: string;
  }> {
    const response = await this.executeRequest(() =>
      this.post(url, command, undefined, true),
    );

    this.ensureSuccessfulResponse(response);

    try {
      const disposition = response.headers.get("Content-Disposition");

      let fileName: string | undefined;

      if (disposition) {
        const match = disposition.match(/filename="?([^"]+)"?/);

        if (match?.[1]) {
          fileName = match[1];
        }
      }

      return {
        blob: await response.blob(),
        fileName,
      };
    } catch {
      throw new InternalServerException();
    }
  }

  public async download(url: string): Promise<Blob> {
    const response = await this.executeRequest(() =>
      this.fetchData(url, {
        method: "GET",
        mode: "cors",
        referrerPolicy: "no-referrer",
        blob: true,
      }),
    );

    this.ensureSuccessfulResponse(response);

    return response.blob();
  }

  private async executeRequest(
    request: () => Promise<Response>,
  ): Promise<Response> {
    try {
      const response = await request();

      this.ensureSuccessfulResponse(response);

      return response;
    } catch (error) {
      if (error instanceof InternetErrorException ||
          error instanceof InternalServerException) {
        throw error;
      }

      if (error instanceof DOMException && error.name === "AbortError") {
        throw error;
      }

      if (error instanceof TypeError) {
        throw new InternetErrorException();
      }

      throw error;
    }
  }

  private ensureSuccessfulResponse(response: Response): void {
    if (response.status === 500) {
      throw new InternalServerException();
    }

    if (!response.ok) {
      throw new Error(`Erreur HTTP : ${response.status}`);
    }
  }

  private async parseJsonResponse<TResponse>(
    response: Response,
  ): Promise<TResponse> {
    if (response.status === 204 || response.status === 205) {
      return undefined as TResponse;
    }

    try {
      return await response.json() as TResponse;
    } catch {
      throw new InternalServerException();
    }
  }

  private async fetchData(
    url: string,
    requestInit?: RequestInit & { blob?: boolean },
  ): Promise<Response> {
    const fetchUrl = /^https?:\/\//i.test(url)
      ? url
      : `${BACK_END_APP_URL}${url}`;

    let response: Response;

    try {
      response = await fetch(fetchUrl, {
        ...requestInit,
        redirect: "manual",
      });
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") {
        throw error;
      }

      throw new InternetErrorException();
    }

    if (response.status === 0) {
      this.clearSession();

      handleCleanStoreAndNavigateToLogin(
        "Vous allez être déconnecté·e suite à une erreur, veuillez vous reconnecter puis réessayer.",
      );

      return response;
    }

    if (response.status === 419) {
      this.clearSession();
      window.location.reload();

      return response;
    }

    if (response.status === 403) {
      handleCleanStoreAndNavigateToLogin();

      return response;
    }

    if (requestInit?.blob) {
      return response;
    }

    if (response.status !== 204 && response.status !== 205) {
      const responseJson: unknown = await response.clone().json().catch(
        () => undefined,
      );

      if (responseJson === "Unauthorized") {
        handleCleanStoreAndNavigateToLogin();
      }
    }

    return response;
  }

  private clearSession(): void {
    document.cookie = "laravel_session=; Path=/; Expires=Thu, 01 Jan 1970 00:00:00 GMT;";
    document.cookie = "XSRF-TOKEN=; Path=/; Expires=Thu, 01 Jan 1970 00:00:00 GMT;";
  }

  private async token(): Promise<string> {
    const csrfToken = document.querySelector<HTMLMetaElement>(
      "[name=csrf-token]",
    );

    if (!csrfToken?.content) {
      throw new Error("Le token CSRF est introuvable.");
    }

    return csrfToken.content;
  }
}
