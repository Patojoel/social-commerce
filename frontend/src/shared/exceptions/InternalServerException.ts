export default class InternalServerException extends Error {
  constructor(
    message = "Une erreur interne est survenue sur le serveur.",
  ) {
    super(message);

    this.name = "InternalServerException";

    Object.setPrototypeOf(this, new.target.prototype);
  }
}