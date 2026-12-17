import { v7 } from "uuid";

/**
 * Identifiant d'une entité créée côté front (UUID v7, trié par date de création).
 * Ce n'est pas un secret : jamais pour un jeton, une invitation ou une session.
 */
export const generateUuid = (): string => v7();
