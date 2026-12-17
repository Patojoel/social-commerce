// Un fait métier au passé, livré aux autres modules après le commit.
export abstract class IntegrationEvent {
  // Contrat enregistré en base, par exemple 'orders.order_confirmed' : il ne se renomme pas.
  abstract readonly type: string;

  constructor(readonly occurredAt: Date) {}
}