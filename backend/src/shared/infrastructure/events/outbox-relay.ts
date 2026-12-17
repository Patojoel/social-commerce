import { setTimeout as sleep } from 'node:timers/promises';
import { type BeforeApplicationShutdown, Injectable, Logger, type OnApplicationBootstrap } from '@nestjs/common';
import { DiscoveryService } from '@nestjs/core';
import { TransactionHost } from '@nestjs-cls/transactional';
import type { TransactionalAdapterTypeOrm } from '@nestjs-cls/transactional-adapter-typeorm';
import { ClsService } from 'nestjs-cls';
import { IntegrationEventConsumer } from '../../application/integration-event-consumer.js';
import { MAX_ATTEMPTS, type OutboxMessage, OutboxRepository } from './outbox.repository.js';

const POLLING_INTERVAL_MS = 1_000;

@Injectable()
export class OutboxRelay implements OnApplicationBootstrap, BeforeApplicationShutdown {
  private readonly logger = new Logger(OutboxRelay.name);
  private readonly stopping = new AbortController();
  private consumers: IntegrationEventConsumer[] = [];
  private running?: Promise<void>;

  constructor(
    private readonly discovery: DiscoveryService,
    private readonly outbox: OutboxRepository,
    private readonly transaction: TransactionHost<TransactionalAdapterTypeOrm>,
    private readonly context: ClsService,
  ) {}

  onApplicationBootstrap(): void {
    this.consumers = this.discovery
      .getProviders()
      .map((provider): unknown => provider.instance)
      .filter((instance) => instance instanceof IntegrationEventConsumer);

    // Deux consumers du même nom : le second croirait tous ses événements déjà traités.
    const names = this.consumers.map((consumer) => consumer.name);
    const duplicate = names.find((name, index) => names.indexOf(name) !== index);
    if (duplicate) throw new Error(`Deux consumers portent le nom "${duplicate}".`);
  }

  // Appelé par le worker seulement : l'API écrit dans l'outbox mais ne livre rien.
  start(): void {
    this.running = this.run();
  }

  async beforeApplicationShutdown(): Promise<void> {
    this.stopping.abort();
    await this.running;
  }

  async deliverPending(): Promise<void> {
    while (!this.stopping.signal.aborted) {
      const message = await this.outbox.claimNext();
      if (!message) return;
      await this.deliver(message);
    }
  }

  private async run(): Promise<void> {
    while (!this.stopping.signal.aborted) {
      try {
        await this.deliverPending();
      } catch (error) {
        this.logger.error(error); // base injoignable, par exemple : on réessaie au tour suivant
      }
      await sleep(POLLING_INTERVAL_MS, undefined, { signal: this.stopping.signal }).catch(() => undefined);
    }
  }

  private async deliver(message: OutboxMessage): Promise<void> {
    const consumers = this.consumers.filter((consumer) => consumer.consumes === message.type);
    if (consumers.length === 0) this.logger.warn(`${message.type} n'a aucun consumer`);

    let delivered = true;
    for (const consumer of consumers) {
      try {
        await this.consumeOnce(consumer, message);
      } catch (error) {
        delivered = false;
        this.logger.error(`${consumer.name} en échec sur ${message.type} ${message.id}, essai ${message.attempts}/${MAX_ATTEMPTS}`);
        this.logger.error(error);
      }
    }
    if (delivered) await this.outbox.remove(message.id);
  }

  // La marque « déjà traité » et l'effet du consumer sont dans la même transaction.
  private async consumeOnce(consumer: IntegrationEventConsumer, message: OutboxMessage): Promise<void> {
    await this.context.run(() =>
      this.transaction.withTransaction(async () => {
        const marked = await this.transaction.tx.query<unknown[]>(
          `INSERT INTO processed_events (consumer, event_id, processed_at) VALUES ($1, $2, now())
           ON CONFLICT DO NOTHING RETURNING event_id`,
          [consumer.name, message.id],
        );
        if (marked.length === 1) await consumer.handle(message);
      }),
    );
  }
}