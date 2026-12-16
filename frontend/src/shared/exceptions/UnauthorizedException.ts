import HttpException from "./HttpException";

export default class UnauthorizedException extends HttpException {
    constructor(message = "Authentification requise.") {
        super({
            status: 401,
            message,
            error: "Unauthorized",
        });

        this.name = "UnauthorizedException";
    }
}