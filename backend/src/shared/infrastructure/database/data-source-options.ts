import type { DataSourceOptions } from 'typeorm';
import type { Env } from '../config/env.schema.js';

type ReadEnv = <K extends keyof Env>(key: K) => Env[K];

export function dataSourceOptions(env: ReadEnv): DataSourceOptions {
  return {
    type: 'postgres',
    host: env('DB_HOST'),
    port: env('DB_PORT'),
    database: env('DB_NAME'),
    username: env('DB_USER'),
    password: env('DB_PASSWORD'),
    synchronize: false,
    migrationsRun: false,
  };
}