import { join } from 'node:path';
import { DataSource } from 'typeorm';
import { envSchema } from '../config/env.schema.js';
import { dataSourceOptions } from './data-source-options.js';

// Utilisé seulement par la ligne de commande TypeORM, sur le code compilé.
const env = envSchema.parse(process.env);

export default new DataSource({
  ...dataSourceOptions((key) => env[key]),
  entities: [join(import.meta.dirname, '../../../**/*.orm-entity.js')],
  migrations: [join(import.meta.dirname, 'migrations/*.js')],
});