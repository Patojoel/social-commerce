import { randomUUID } from 'node:crypto';
import { Injectable, Logger } from '@nestjs/common';
import { Command, CommandHandler, type ICommandHandler } from '@nestjs/cqrs';
import { NodeAdapter, type NestNodeApplication } from '@nestjs/platform-node';
import { Test } from '@nestjs/testing';
import { TransactionHost } from '@nestjs-cls/transactional';
import type { TransactionalAdapterTypeOrm } from '@nestjs-cls/transactional-adapter-typeorm';
import { DataSource } from 'typeorm';
import { AppModule } from '../../../app.module.js';
import { TransactionalCommandBus } from '../../application/transactional-command-bus.js';
import { BusinessRuleViolation } from '../../domain/errors.js';

const CONSUMER = 'transaction-test';

class RecordResponse {
    readonly status = 'OK';
    constructor(readonly eventId: string) { }
}

class RecordCommand extends Command<RecordResponse> {
    constructor(
        readonly eventId: string,
        readonly failure?: Error,
    ) {
        super();
    }
}

class RecordTwiceCommand extends Command<void> {
    constructor(
        readonly firstId: string,
        readonly secondId: string,
    ) {
        super();
    }
}

@Injectable()
class ProbeRepository {
    constructor(private readonly transaction: TransactionHost<TransactionalAdapterTypeOrm>) { }

    async record(eventId: string): Promise<void> {
        await this.transaction.tx.query(
            'INSERT INTO processed_events (consumer, event_id, processed_at) VALUES ($1, $2, now())',
            [CONSUMER, eventId],
        );
    }
}

@CommandHandler(RecordCommand)
class RecordHandler implements ICommandHandler<RecordCommand> {
    constructor(private readonly repository: ProbeRepository) { }

    async execute(command: RecordCommand): Promise<RecordResponse> {
        await this.repository.record(command.eventId);
        if (command.failure) throw command.failure;
        return new RecordResponse(command.eventId);
    }
}

@CommandHandler(RecordTwiceCommand)
class RecordTwiceHandler implements ICommandHandler<RecordTwiceCommand> {
    constructor(private readonly commands: TransactionalCommandBus) { }

    async execute(command: RecordTwiceCommand): Promise<void> {
        await this.commands.execute(new RecordCommand(command.firstId));
        await this.commands.execute(new RecordCommand(command.secondId, new Error('second write failed')));
    }
}

describe('Command transaction', () => {
    let app: NestNodeApplication;
    let commands: TransactionalCommandBus;
    let database: DataSource;

    const isSaved = (eventId: string) =>
        database.query('SELECT 1 FROM processed_events WHERE event_id = $1', [eventId]).then((rows) => rows.length === 1);

    beforeAll(async () => {
        const module = await Test.createTestingModule({
            imports: [AppModule],
            providers: [ProbeRepository, RecordHandler, RecordTwiceHandler],
        }).compile();
        app = module.createNestApplication<NestNodeApplication>(new NodeAdapter());
        await app.init();
        commands = app.get(TransactionalCommandBus);
        database = app.get(DataSource);
    });

    afterEach(() => vi.restoreAllMocks());

    afterAll(async () => {
        await database.query('DELETE FROM processed_events WHERE consumer = $1', [CONSUMER]);
        await app.close();
    });

    it('saves the data and returns the response of the handler', async () => {
        const eventId = randomUUID();

        await expect(commands.execute(new RecordCommand(eventId))).resolves.toEqual({ status: 'OK', eventId });
        await expect(isSaved(eventId)).resolves.toBe(true);
    });

    it('cancels what was written when the command fails', async () => {
        const eventId = randomUUID();

        await expect(commands.execute(new RecordCommand(eventId, new Error('boom')))).rejects.toThrow('boom');
        await expect(isSaved(eventId)).resolves.toBe(false);
    });

    it('cancels the first command when the second one fails in the same transaction', async () => {
        const [firstId, secondId] = [randomUUID(), randomUUID()];

        await expect(commands.execute(new RecordTwiceCommand(firstId, secondId))).rejects.toThrow('second write failed');
        await expect(isSaved(firstId)).resolves.toBe(false);
        await expect(isSaved(secondId)).resolves.toBe(false);
    });

    it('logs a success once, without the content of the command', async () => {
        const log = vi.spyOn(Logger.prototype, 'log');

        await commands.execute(new RecordCommand(randomUUID()));

        expect(log.mock.calls).toEqual([[expect.stringMatching(/^RecordCommand réussie en \d+ ms$/)]]);
    });

    it('logs a business refusal as a warning, with its code', async () => {
        const warn = vi.spyOn(Logger.prototype, 'warn');
        const error = vi.spyOn(Logger.prototype, 'error');
        const refusal = new BusinessRuleViolation('PRODUCT_ARCHIVED', 'Ce produit est archivé.');

        await expect(commands.execute(new RecordCommand(randomUUID(), refusal))).rejects.toBe(refusal);

        expect(warn.mock.calls).toEqual([['RecordCommand refusée : PRODUCT_ARCHIVED']]);
        expect(error).not.toHaveBeenCalled();
    });

    it('logs an unexpected failure as an error, without its details', async () => {
        const error = vi.spyOn(Logger.prototype, 'error');

        await expect(commands.execute(new RecordCommand(randomUUID(), new Error('password=secret')))).rejects.toThrow();

        expect(error.mock.calls).toEqual([[expect.stringMatching(/^RecordCommand en échec après \d+ ms$/)]]);
    });
});