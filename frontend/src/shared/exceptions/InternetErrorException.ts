export class InternetErrorException extends Error {
    constructor(
        message = "Impossible de contacter le serveur. Vérifiez votre connexion Internet.",
    ) {
        super(message);

        this.name = "InternetErrorException";

        Object.setPrototypeOf(this, new.target.prototype);
    }
}