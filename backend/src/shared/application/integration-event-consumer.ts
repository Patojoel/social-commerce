export interface IntegrationMessage {
  readonly id: string;
  readonly type: string;
  readonly occurredAt: Date;
  // Relu depuis la base : à valider avant de construire la commande.
  readonly payload: unknown;
}

export abstract class IntegrationEventConsumer {
  // Enregistré dans processed_events : unique, et il ne se renomme pas.
  abstract readonly name: string;
  abstract readonly consumes: string;
  abstract handle(message: IntegrationMessage): Promise<void>;
}