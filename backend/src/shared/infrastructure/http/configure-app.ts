import { ConfigService } from '@nestjs/config';
import type { NestNodeApplication } from '@nestjs/platform-node';
import helmet from 'helmet';
import type { Env } from '../config/env.schema.js';

// Réglages HTTP communs à l'API et aux tests E2E.
export function configureApp(app: NestNodeApplication): void {
  const config = app.get<ConfigService<Env, true>>(ConfigService);

  app.use(helmet());
  app.enableCors({ origin: config.get('WEB_ORIGINS', { infer: true }), credentials: true });
  app.setGlobalPrefix('api/v1');
}