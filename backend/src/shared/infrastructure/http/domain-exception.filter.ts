import { Catch, HttpException, HttpStatus, Logger } from '@nestjs/common';
import type { ArgumentsHost, ExceptionFilter } from '@nestjs/common';
import { HttpAdapterHost } from '@nestjs/core';
import { BusinessRuleViolation, ConflictError, NotFoundError } from '../../domain/errors.js';
import type { ErrorResponse } from './error-response.js';
import { InvalidInputException } from './invalid-input.exception.js';

@Catch()
export class DomainExceptionFilter implements ExceptionFilter {
    private readonly logger = new Logger(DomainExceptionFilter.name);

    constructor(private readonly adapterHost: HttpAdapterHost) { }

    catch(error: unknown, host: ArgumentsHost): void {
        const { httpStatus, ...body } = this.describe(error);
        const response: ErrorResponse = { status: 'ERROR', ...body };

        this.adapterHost.httpAdapter.reply(host.switchToHttp().getResponse(), response, httpStatus);
    }

    private describe(error: unknown): Omit<ErrorResponse, 'status'> & { httpStatus: number } {
        if (error instanceof InvalidInputException) {
            return { httpStatus: 400, code: 'INVALID_INPUT', message: error.message, errors: error.errors };
        }
        if (error instanceof NotFoundError) {
            return { httpStatus: 404, code: error.code, message: error.message };
        }
        if (error instanceof ConflictError) {
            return { httpStatus: 409, code: error.code, message: error.message };
        }
        if (error instanceof BusinessRuleViolation) {
            return { httpStatus: 422, code: error.code, message: error.message };
        }
        if (error instanceof HttpException) {
            const httpStatus = error.getStatus();
            return { httpStatus, code: HttpStatus[httpStatus] ?? 'HTTP_ERROR', message: error.message };
        }

        this.logger.error(error);
        return { httpStatus: 500, code: 'INTERNAL_ERROR', message: 'Une erreur est survenue. Réessayez plus tard.' };
    }
}