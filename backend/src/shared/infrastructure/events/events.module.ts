import { Global, Module } from '@nestjs/common';
import { DiscoveryModule } from '@nestjs/core';
import { TypeOrmModule } from '@nestjs/typeorm';
import { DomainEventDispatcher } from './domain-event-dispatcher.js';
import { OutboxRelay } from './outbox-relay.js';
import { OutboxOrmEntity } from './outbox.orm-entity.js';
import { OutboxRepository } from './outbox.repository.js';
import { ProcessedEventOrmEntity } from './processed-event.orm-entity.js';

@Global()
@Module({
  imports: [DiscoveryModule, TypeOrmModule.forFeature([OutboxOrmEntity, ProcessedEventOrmEntity])],
  providers: [DomainEventDispatcher, OutboxRepository, OutboxRelay],
  exports: [DomainEventDispatcher],
})
export class EventsModule {}