import { Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';
import type { IntegrationMessage } from '../../application/integration-event-consumer.js';

export const MAX_ATTEMPTS = 10;

export interface OutboxMessage extends IntegrationMessage {
  readonly attempts: number;
}

@Injectable()
export class OutboxRepository {
  constructor(private readonly database: DataSource) {}

  // Réserver un événement programme déjà son prochain essai (30 s, 1 min, 2 min…).
  // Si le worker s'arrête en pleine livraison, l'événement revient donc tout seul.
  async claimNext(): Promise<OutboxMessage | undefined> {
    const [messages] = await this.database.query<[OutboxMessage[], number]>(
      `UPDATE outbox
       SET attempts = attempts + 1, next_attempt_at = now() + interval '30 seconds' * 2 ^ attempts
       WHERE id = (
         SELECT id FROM outbox
         WHERE next_attempt_at <= now() AND attempts < $1
         ORDER BY next_attempt_at
         LIMIT 1
         FOR UPDATE SKIP LOCKED
       )
       RETURNING id, type, payload, occurred_at AS "occurredAt", attempts`,
      [MAX_ATTEMPTS],
    );
    return messages[0];
  }

  async remove(id: string): Promise<void> {
    await this.database.query('DELETE FROM outbox WHERE id = $1', [id]);
  }
}