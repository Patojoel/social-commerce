import { envSchema } from '../../infrastructure/config/env.schema.js';

const validEnv = {
  DB_HOST: 'localhost',
  DB_PORT: '5440',
  DB_NAME: 'social_commerce',
  DB_USER: 'social_commerce',
  DB_PASSWORD: 'secret',
};

describe('Environment', () => {
  it('refuses to start without a database password', () => {
    const { DB_PASSWORD: _, ...withoutPassword } = validEnv;

    expect(envSchema.safeParse(withoutPassword).success).toBe(false);
  });

  it('refuses a port that is not a number', () => {
    expect(envSchema.safeParse({ ...validEnv, DB_PORT: 'abc' }).success).toBe(false);
  });

  it('reads ports as numbers', () => {
    expect(envSchema.parse(validEnv)).toMatchObject({ PORT: 3100, DB_PORT: 5440 });
  });
});