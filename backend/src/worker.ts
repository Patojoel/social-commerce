import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module.js';
import { OutboxRelay } from './shared/infrastructure/events/outbox-relay.js';

// Même application que l'API, sans serveur HTTP.
const app = await NestFactory.createApplicationContext(AppModule);
app.enableShutdownHooks();
app.get(OutboxRelay, { strict: false }).start();