import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { envSchema } from './shared/infrastructure/config/env.schema.js';
import { DatabaseModule } from './shared/infrastructure/database/database.module.js';
import { HealthModule } from './shared/infrastructure/health/health.module.js';
import { HttpModule } from './shared/infrastructure/http/http.module.js';
import { TransactionModule } from './shared/infrastructure/transaction/transaction.module.js';
import { SystemModule } from './shared/infrastructure/system/system.module.js';
import { EventsModule } from './shared/infrastructure/events/events.module.js';
import { SecurityModule } from './shared/infrastructure/security/security.module.js';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true, validationSchema: envSchema }),
    DatabaseModule,
    HttpModule,
    SecurityModule,
    SystemModule,
    TransactionModule,
    EventsModule,
    HealthModule,
  ],
})
export class AppModule { }