import { Controller, Get } from '@nestjs/common';
import { NodeAdapter, type NestNodeApplication } from '@nestjs/platform-node';
import { Test } from '@nestjs/testing';
import { AppModule } from '../../../app.module.js';
import { configureApp } from '../../infrastructure/http/configure-app.js';
import { Public } from '../../infrastructure/security/public.decorator.js';

@Controller('probe')
class ProbeController {
  @Get('forgotten')
  forgotten() {
    return { secret: 'visible' };
  }

  @Public()
  @Get('busy')
  busy() {
    return {};
  }
}

describe('API access', () => {
  let app: NestNodeApplication;

  const get = (url: string, headers: Record<string, string> = {}, remoteAddress = '127.0.0.1') =>
    app.inject({ method: 'GET', url, headers, remoteAddress });

  beforeAll(async () => {
    const module = await Test.createTestingModule({ imports: [AppModule], controllers: [ProbeController] }).compile();
    app = module.createNestApplication<NestNodeApplication>(new NodeAdapter());
    configureApp(app);
    await app.init();
  });

  afterAll(() => app.close());

  it('reports that the database is reachable, without signing in', async () => {
    const response = await get('/api/v1/health');

    expect(response.statusCode).toBe(200);
    expect(response.json()).toMatchObject({ status: 'ok', info: { database: { status: 'up' } } });
  });

  it('refuses a route that nobody opened', async () => {
    const response = await get('/api/v1/probe/forgotten');

    expect(response.statusCode).toBe(401);
    expect(response.json()).toEqual({
      status: 'ERROR',
      code: 'UNAUTHORIZED',
      message: 'Connectez-vous pour continuer.',
    });
  });

  it('slows down a visitor who sends too many requests', async () => {
    for (let count = 0; count < 100; count++) {
      expect((await get('/api/v1/probe/busy')).statusCode).toBe(200);
    }

    const response = await get('/api/v1/probe/busy');

    expect(response.statusCode).toBe(429);
    expect(response.json()).toMatchObject({ message: 'Trop de requêtes. Réessayez dans une minute.' });

    const liar = await get('/api/v1/probe/busy', { 'x-forwarded-for': '203.0.113.7' });
    const someoneElse = await get('/api/v1/probe/busy', {}, '203.0.113.7');
    expect(liar.statusCode).toBe(429);
    expect(someoneElse.statusCode).toBe(200);
  });

  it('slows down a visitor who insists on a closed route', async () => {
    for (let count = 0; count < 100; count++) await get('/api/v1/probe/forgotten', {}, '203.0.113.8');

    expect((await get('/api/v1/probe/forgotten', {}, '203.0.113.8')).statusCode).toBe(429);
  });

  it('lets only our website call the API from a browser', async () => {
    const ours = await get('/api/v1/health', { origin: 'http://localhost:5173' });
    const other = await get('/api/v1/health', { origin: 'https://evil.example' });

    expect(ours.headers['access-control-allow-origin']).toBe('http://localhost:5173');
    expect(other.headers['access-control-allow-origin']).toBeUndefined();
  });

  it('sends the security headers', async () => {
    const { headers } = await get('/api/v1/health');

    expect(headers).toMatchObject({ 'x-content-type-options': 'nosniff', 'x-frame-options': 'SAMEORIGIN' });
  });
});