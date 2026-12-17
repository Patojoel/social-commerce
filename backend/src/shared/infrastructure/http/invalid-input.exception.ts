import { BadRequestException, type StandardSchemaValidationPipeOptions } from '@nestjs/common';

type Issues = Parameters<NonNullable<StandardSchemaValidationPipeOptions['exceptionFactory']>>[0];

export class InvalidInputException extends BadRequestException {
    readonly errors: Record<string, string[]> = {};

    constructor(issues: Issues) {
        super('Certaines informations sont invalides.');

        for (const { path = [], message } of issues) {
            const field = path.map((part) => String(typeof part === 'object' ? part.key : part)).join('.');
            (this.errors[field || 'request'] ??= []).push(message);
        }
    }
}