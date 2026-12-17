import { randomUUID } from 'node:crypto';
import { Client } from 'pg';
import { inject } from 'vitest';

// Avant chaque fichier de test : sa propre base, copiée du modèle.
const { host, port, user, password } = inject('postgres');
const database = `test_${randomUUID().replaceAll('-', '')}`;

const client = new Client({ host, port, user, password, database: 'postgres' });
await client.connect();
await client.query(`CREATE DATABASE ${database} TEMPLATE app_template`);
await client.end();

Object.assign(process.env, {
  DB_HOST: host,
  DB_PORT: String(port),
  DB_NAME: database,
  DB_USER: user,
  DB_PASSWORD: password,
  WEB_ORIGINS: 'http://localhost:5173',

});