import { Injectable, Logger } from '@nestjs/common';
import { Command, CommandHandler, type ICommandHandler } from '@nestjs/cqrs';
import { NodeAdapter, type NestNodeApplication } from '@nestjs/platform-node';
import { Test } from '@nestjs/testing';
import { DataSource } from 'typeorm';
import { v7 } from 'uuid';
import { AppModule } from '../../../app.module.js';
import { Clock } from '../../application/clock.js';
import {
  IntegrationEventConsumer,
  type IntegrationMessage,
} from '../../application/integration-event-consumer.js';
import { TransactionalCommandBus } from '../../application/transactional-command-bus.js';
import { AggregateRoot } from '../../domain/aggregate-root.js';
import { IntegrationEvent } from '../../domain/integration-event.js';
import { DomainEventDispatcher } from '../../infrastructure/events/domain-event-dispatcher.js';
import { OutboxRelay } from '../../infrastructure/events/outbox-relay.js';

const TYPE = 'outbox_test.shop_opened';
const NOW = new Date('2026-12-17T10:00:00.000Z');

class ShopOpened extends IntegrationEvent {
  readonly type = TYPE;

  constructor(
    readonly shopId: string,
    occurredAt: Date,
  ) {
    super(occurredAt);
  }
}

class Shop extends AggregateRoot {
  static open(id: string, at: Date): Shop {
    const shop = new Shop(true);
    shop.record(new ShopOpened(id, at));
    return shop;
  }
}

class OpenShopCommand extends Command<void> {
  constructor(
    readonly shopId: string,
    readonly failure?: Error,
  ) {
    super();
  }
}

@Injectable()
class ShopRepository {
  constructor(private readonly events: DomainEventDispatcher) {}

  async save(shop: Shop): Promise<void> {
    await this.events.dispatch(shop.pullEvents());
  }
}

@CommandHandler(OpenShopCommand)
class OpenShopHandler implements ICommandHandler<OpenShopCommand> {
  constructor(
    private readonly shops: ShopRepository,
    private readonly clock: Clock,
  ) {}

  async execute(command: OpenShopCommand): Promise<void> {
    await this.shops.save(Shop.open(command.shopId, this.clock.now()));
    if (command.failure) throw command.failure;
  }
}

@Injectable()
class SendWelcome extends IntegrationEventConsumer {
  readonly name = 'outbox-test.send-welcome';
  readonly consumes = TYPE;
  readonly handled: string[] = [];

  async handle(message: IntegrationMessage): Promise<void> {
    this.handled.push(message.id);
  }
}

@Injectable()
class OpenWallet extends IntegrationEventConsumer {
  readonly name = 'outbox-test.open-wallet';
  readonly consumes = TYPE;
  readonly handled: string[] = [];
  failure?: Error;

  async handle(message: IntegrationMessage): Promise<void> {
    if (this.failure) throw this.failure;
    this.handled.push(message.id);
  }
}

describe('Outbox', () => {
  let app: NestNodeApplication;
  let commands: TransactionalCommandBus;
  let database: DataSource;
  let relay: OutboxRelay;
  let sendWelcome: SendWelcome;
  let openWallet: OpenWallet;

  const eventsOf = (shopId: string) =>
    database.query(
      `SELECT type, payload, occurred_at, attempts FROM outbox WHERE type = $1 AND payload->>'shopId' = $2`,
      [TYPE, shopId],
    );

  beforeAll(async () => {
    const module = await Test.createTestingModule({
      imports: [AppModule],
      providers: [ShopRepository, OpenShopHandler, SendWelcome, OpenWallet],
    })
      .overrideProvider(Clock)
      .useValue({ now: () => NOW })
      .compile();
    app = module.createNestApplication<NestNodeApplication>(new NodeAdapter());
    await app.init();
    commands = app.get(TransactionalCommandBus);
    database = app.get(DataSource);
    relay = app.get(OutboxRelay, { strict: false });
    sendWelcome = app.get(SendWelcome);
    openWallet = app.get(OpenWallet);
  });

  beforeEach(async () => {
    await database.query('DELETE FROM outbox WHERE type = $1', [TYPE]);
    sendWelcome.handled.length = 0;
    openWallet.handled.length = 0;
    openWallet.failure = undefined;
  });

  afterEach(() => vi.restoreAllMocks());

  afterAll(async () => {
    await database.query('DELETE FROM outbox WHERE type = $1', [TYPE]);
    await database.query(`DELETE FROM processed_events WHERE consumer LIKE 'outbox-test.%'`);
    await app.close();
  });

  it('saves the event with the command', async () => {
    const shopId = v7();

    await commands.execute(new OpenShopCommand(shopId));

    await expect(eventsOf(shopId)).resolves.toEqual([
      { type: TYPE, payload: { shopId }, occurred_at: NOW, attempts: 0 },
    ]);
  });

  it('forgets the event when the command fails', async () => {
    const shopId = v7();

    await expect(commands.execute(new OpenShopCommand(shopId, new Error('boom')))).rejects.toThrow('boom');

    await expect(eventsOf(shopId)).resolves.toEqual([]);
  });

  it('delivers the event to each consumer, then removes it', async () => {
    const shopId = v7();
    await commands.execute(new OpenShopCommand(shopId));

    await relay.deliverPending();

    expect(sendWelcome.handled).toHaveLength(1);
    expect(openWallet.handled).toEqual(sendWelcome.handled);
    await expect(eventsOf(shopId)).resolves.toEqual([]);
  });

  it('has only one effect when the same event is delivered twice', async () => {
    const eventId = v7();
    const replay = () =>
      database.query('INSERT INTO outbox (id, type, payload, occurred_at) VALUES ($1, $2, $3, $4)', [
        eventId,
        TYPE,
        {},
        NOW,
      ]);

    await replay();
    await relay.deliverPending();
    await replay();
    await relay.deliverPending();

    expect(sendWelcome.handled).toEqual([eventId]);
  });

  it('retries later only the consumer that failed', async () => {
    vi.spyOn(Logger.prototype, 'error').mockReturnValue();
    const shopId = v7();
    await commands.execute(new OpenShopCommand(shopId));

    openWallet.failure = new Error('boom');
    await relay.deliverPending();
    await expect(eventsOf(shopId)).resolves.toMatchObject([{ attempts: 1 }]);

    openWallet.failure = undefined;
    await database.query('UPDATE outbox SET next_attempt_at = now() WHERE type = $1', [TYPE]);
    await relay.deliverPending();

    expect(sendWelcome.handled).toHaveLength(1);
    expect(openWallet.handled).toHaveLength(1);
    await expect(eventsOf(shopId)).resolves.toEqual([]);
  });

  it('shares the events between two workers without delivering one twice', async () => {
    for (let count = 0; count < 10; count++) await commands.execute(new OpenShopCommand(v7()));

    await Promise.all([relay.deliverPending(), relay.deliverPending()]);

    expect(new Set(sendWelcome.handled).size).toBe(10);
    expect(sendWelcome.handled).toHaveLength(10);
  });
});