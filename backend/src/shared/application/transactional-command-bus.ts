import { Injectable, Logger } from '@nestjs/common';
import { type Command, CommandBus } from '@nestjs/cqrs';
import { TransactionHost } from '@nestjs-cls/transactional';
import { ClsService } from 'nestjs-cls';
import { DomainError } from '../domain/errors.js';

@Injectable()
export class TransactionalCommandBus {
    private readonly logger = new Logger(TransactionalCommandBus.name);

    constructor(
        private readonly bus: CommandBus,
        private readonly transaction: TransactionHost,
        private readonly context: ClsService,
    ) { }

    execute<R>(command: Command<R>): Promise<R> {
        return this.context.isActive() ? this.run(command) : this.context.run(() => this.run(command));
    }

    private async run<R>(command: Command<R>): Promise<R> {
        if (this.transaction.isTransactionActive()) return this.bus.execute(command);

        // Jamais le contenu de la commande : elle peut porter un mot de passe.
        const name = command.constructor.name;
        const startedAt = performance.now();
        const duration = () => `${Math.round(performance.now() - startedAt)} ms`;

        try {
            const response = await this.transaction.withTransaction(() => this.bus.execute(command));
            this.logger.log(`${name} réussie en ${duration()}`);
            return response;
        } catch (error) {
            if (error instanceof DomainError) this.logger.warn(`${name} refusée : ${error.code}`);
            else this.logger.error(`${name} en échec après ${duration()}`);
            throw error;
        }
    }
}