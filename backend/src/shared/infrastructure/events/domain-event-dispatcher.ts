import { Injectable } from '@nestjs/common';
import { TransactionHost } from '@nestjs-cls/transactional';
import type { TransactionalAdapterTypeOrm } from '@nestjs-cls/transactional-adapter-typeorm';
import { IdGenerator } from '../../application/id-generator.js';
import type { IntegrationEvent } from '../../domain/integration-event.js';
import { OutboxOrmEntity } from './outbox.orm-entity.js';

@Injectable()
export class DomainEventDispatcher {
  constructor(
    private readonly transaction: TransactionHost<TransactionalAdapterTypeOrm>,
    private readonly ids: IdGenerator,
  ) {}

  async dispatch(events: IntegrationEvent[]): Promise<void> {
    if (events.length === 0) return;

    const rows = events.map(({ type, occurredAt, ...payload }) => ({
      id: this.ids.next(),
      type,
      payload,
      occurredAt,
    }));
    await this.transaction.tx.getRepository(OutboxOrmEntity).insert(rows);
  }
}