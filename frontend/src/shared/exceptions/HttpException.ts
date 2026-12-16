export interface HttpExceptionOptions {
    status: number;
    message: string;
    error?: string;
    details?: unknown;
}

export default class HttpException extends Error {
    public readonly status: number;
    public readonly error?: string;
    public readonly details?: unknown;

    constructor(options: HttpExceptionOptions) {
        super(options.message);

        this.name = "HttpException";
        this.status = options.status;
        this.error = options.error;
        this.details = options.details;

        Object.setPrototypeOf(this, new.target.prototype);
    }
}