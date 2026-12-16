


import { BACKEND_URL } from "@/app/config/env";
import { interceptHttpException } from "./interceptHttpException";
import InternalServerException from "@/shared/exceptions/InternalServerException";
import { InternetErrorException } from "@/shared/exceptions/InternetErrorException";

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
        Accept: "application/json",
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
    void blob;

    return this.fetchData(url, {
      method: "POST",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
      },
      body: JSON.stringify(command),
      signal,
    });
  }

  public async put<TCommand extends object>(
    url: string,
    command: TCommand,
    signal?: AbortSignal,
  ): Promise<Response> {
    return this.fetchData(url, {
      method: "PUT",
      headers: {
        Accept: "application/json",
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
    return this.fetchData(url, {
      method: "PATCH",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
      },
      body: JSON.stringify(command),
      signal,
    });
  }

  public async delete(
    url: string,
    signal?: AbortSignal,
  ): Promise<Response> {
    return this.fetchData(url, {
      method: "DELETE",
      headers: {
        Accept: "application/json",
      },
      signal,
    });
  }

  public async postFile(
    url: string,
    data: FormData,
  ): Promise<Response> {
    return this.fetchData(url, {
      method: "POST",
      headers: {
        Accept: "application/json",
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
    { url, signal }: HttpProviderUrlOptions,
  ): Promise<void> {
    const response = await this.executeRequest(() =>
      this.delete(url, signal),
    );

    if (response.status !== 204 && response.status !== 205) {
      await response.body?.cancel();
    }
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
    signal,
  }: HttpProviderBodyOptions<TCommand>): Promise<{
    blob: Blob;
    fileName?: string;
  }> {
    const response = await this.executeRequest(() =>
      this.post(url, command, signal, true),
    );

    try {
      const disposition = response.headers.get("Content-Disposition");

      let fileName: string | undefined;

      if (disposition) {
        const encodedMatch = disposition.match(
          /filename\*=UTF-8''([^;]+)/i,
        );

        const regularMatch = disposition.match(
          /filename="?([^";]+)"?/i,
        );

        if (encodedMatch?.[1]) {
          fileName = decodeURIComponent(encodedMatch[1]);
        } else if (regularMatch?.[1]) {
          fileName = regularMatch[1];
        }
      }

      return {
        blob: await response.blob(),
        fileName,
      };
    } catch (error: unknown) {
      if (error instanceof DOMException && error.name === "AbortError") {
        throw error;
      }

      throw new InternalServerException(
        "Impossible de récupérer le fichier demandé.",
      );
    }
  }

  public async download(
    url: string,
    signal?: AbortSignal,
  ): Promise<Blob> {
    const response = await this.executeRequest(() =>
      this.fetchData(url, {
        method: "GET",
        headers: {
          Accept: "*/*",
        },
        mode: "cors",
        referrerPolicy: "no-referrer",
        signal,
      }),
    );

    try {
      return await response.blob();
    } catch {
      throw new InternalServerException(
        "Impossible de récupérer le fichier demandé.",
      );
    }
  }

  private async executeRequest(
    request: () => Promise<Response>,
  ): Promise<Response> {
    try {
      const response = await request();

      await interceptHttpException(response);

      return response;
    } catch (error: unknown) {
      if (
        error instanceof InternetErrorException ||
        error instanceof InternalServerException
      ) {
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

  private async parseJsonResponse<TResponse>(
    response: Response,
  ): Promise<TResponse> {
    if (response.status === 204 || response.status === 205) {
      return undefined as TResponse;
    }

    try {
      return await response.json() as TResponse;
    } catch {
      throw new InternalServerException(
        "La réponse du serveur n'est pas un JSON valide.",
      );
    }
  }

  private async fetchData(
    url: string,
    requestInit?: RequestInit,
  ): Promise<Response> {
    const fetchUrl = /^https?:\/\//i.test(url)
      ? url
      : `${BACKEND_URL.replace(/\/$/, "")}/${url.replace(/^\//, "")}`;

    try {
      return await fetch(fetchUrl, requestInit);
    } catch (error: unknown) {
      if (error instanceof DOMException && error.name === "AbortError") {
        throw error;
      }

      throw new InternetErrorException();
    }
  }
}