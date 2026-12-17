import { envSchema } from '../../infrastructure/config/env.schema.js';

const validEnv = {
  DB_HOST: 'localhost',
  DB_PORT: '5440',
  DB_NAME: 'social_commerce',
  DB_USER: 'social_commerce',
  DB_PASSWORD: 'secret',
  WEB_ORIGINS: 'http://localhost:5173,https://app.example.com',
};

describe('Environment', () => {
  it('refuses to start without a database password', () => {
    const { DB_PASSWORD: _, ...withoutPassword } = validEnv;

    expect(envSchema.safeParse(withoutPassword).success).toBe(false);
  });

  it('refuses a port that is not a number', () => {
    expect(envSchema.safeParse({ ...validEnv, DB_PORT: 'abc' }).success).toBe(false);
  });

  it('reads the list of allowed websites', () => {
    expect(envSchema.parse(validEnv).WEB_ORIGINS).toEqual(['http://localhost:5173', 'https://app.example.com']);
  });

  it.each(['*', 'http://localhost:5173/', 'https://app.example.com/login', ''])(
    'refuses "%s" as an allowed website',
    (WEB_ORIGINS) => {
      expect(envSchema.safeParse({ ...validEnv, WEB_ORIGINS }).success).toBe(false);
    },
  );

  it('refuses a website without https in production', () => {
    const production = { ...validEnv, NODE_ENV: 'production' };

    expect(envSchema.safeParse(production).success).toBe(false);
    expect(envSchema.safeParse({ ...production, WEB_ORIGINS: 'https://app.example.com' }).success).toBe(true);
  });

  it('reads ports as numbers', () => {
    expect(envSchema.parse(validEnv)).toMatchObject({ PORT: 3100, DB_PORT: 5440 });
  });
});