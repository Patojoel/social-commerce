import { Test } from '@nestjs/testing';
import { DataSource } from 'typeorm';
import { AppModule } from '../../../app.module.js';

describe('Database schema', () => {
  it('is fully created by the migrations', async () => {
    const module = await Test.createTestingModule({ imports: [AppModule] }).compile();

    const missing = await module.get(DataSource).driver.createSchemaBuilder().log();

    expect(missing.upQueries.map(({ query }) => query)).toEqual([]);
    await module.close();
  });
});