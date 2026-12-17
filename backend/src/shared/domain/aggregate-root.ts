import type { IntegrationEvent } from './integration-event.js';

export abstract class AggregateRoot {
  #events: IntegrationEvent[] = [];

  protected constructor(readonly isNew: boolean) {}

  protected record(event: IntegrationEvent): void {
    this.#events.push(event);
  }

  pullEvents(): IntegrationEvent[] {
    const events = this.#events;
    this.#events = [];
    return events;
  }
}