/// <reference types="vite/client" />
import { PostgreSqlContainer } from '@testcontainers/postgresql';
import { DataSource, type MigrationInterface } from 'typeorm';
import type { TestProject } from 'vitest/node';

declare module 'vitest' {
  interface ProvidedContext {
    postgres: { host: string; port: number; user: string; password: string };
  }
}

const migrationFiles = import.meta.glob<Record<string, new () => MigrationInterface>>(
  '../../src/shared/infrastructure/database/migrations/*.ts',
  { eager: true },
);

// Une fois par lancement : un PostgreSQL neuf, et une base modèle créée par les vraies migrations.
export default async function startPostgres(project: TestProject) {
  const container = await new PostgreSqlContainer('postgres:17').withDatabase('app_template').start();

  const template = await new DataSource({
    type: 'postgres',
    url: container.getConnectionUri(),
    migrations: Object.values(migrationFiles).flatMap((file) => Object.values(file)),
  }).initialize();
  await template.runMigrations();
  await template.destroy();

  project.provide('postgres', {
    host: container.getHost(),
    port: container.getPort(),
    user: container.getUsername(),
    password: container.getPassword(),
  });

  return () => container.stop();
}