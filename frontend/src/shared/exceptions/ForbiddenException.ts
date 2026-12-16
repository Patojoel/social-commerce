import HttpException from "./HttpException";

export default class ForbiddenException extends HttpException {
  constructor(message = "Vous n'avez pas les permissions nécessaires.") {
    super({
      status: 403,
      message,
      error: "Forbidden",
    });

    this.name = "ForbiddenException";
  }
}