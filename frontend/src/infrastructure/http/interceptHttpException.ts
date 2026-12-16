import HttpException from "@/shared/exceptions/HttpException";
import InternalServerException from "@/shared/exceptions/InternalServerException";
import UnauthorizedException from "@/shared/exceptions/UnauthorizedException";
import ForbiddenException from "@/shared/exceptions/ForbiddenException";

interface NestErrorResponse {
    statusCode?: number;
    message?: string | string[];
    error?: string;
}

const getErrorMessage = (
    message: string | string[] | undefined,
): string => {
    if (Array.isArray(message)) {
        return message.join(", ");
    }

    return message ?? "Une erreur HTTP est survenue.";
};

export const interceptHttpException = async (
    response: Response,
): Promise<void> => {
    if (response.ok) {
        return;
    }

    const errorResponse = await response.clone()
        .json()
        .catch(() => undefined) as NestErrorResponse | undefined;

    const message = getErrorMessage(errorResponse?.message);
    const status = response.status;

    if (status === 401) {
        throw new UnauthorizedException(message);
    }

    if (status === 403) {
        throw new ForbiddenException(message);
    }

    if (status >= 500) {
        throw new InternalServerException(message);
    }

    throw new HttpException({
        status,
        message,
        error: errorResponse?.error,
        details: errorResponse,
    });
};