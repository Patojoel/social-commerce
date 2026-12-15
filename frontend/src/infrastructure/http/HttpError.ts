
export class HttpError extends Error {
    constructor(
        message: string,
        public readonly status: number,
        public readonly data?: unknown
    ) {
        super(message)

        this.name = "HttpError"

        Object.setPrototypeOf(this, new.target.prototype)
    }
}
