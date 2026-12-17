import { ConfigService } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';
import { NodeAdapter, type NestNodeApplication } from '@nestjs/platform-node';
import { AppModule } from './app.module.js';
import type { Env } from './shared/infrastructure/config/env.schema.js';
import { configureApp } from './shared/infrastructure/http/configure-app.js';

const app = await NestFactory.create<NestNodeApplication>(AppModule, new NodeAdapter());
const config = app.get<ConfigService<Env, true>>(ConfigService);

configureApp(app);
app.enableShutdownHooks();
await app.listen(config.get('PORT', { infer: true }));