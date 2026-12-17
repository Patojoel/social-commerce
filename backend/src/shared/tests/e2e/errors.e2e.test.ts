import { Body, Controller, Get, Param, ParseUUIDPipe, Post } from '@nestjs/common';
import { NodeAdapter, type NestNodeApplication } from '@nestjs/platform-node';
import { Test } from '@nestjs/testing';
import { z } from 'zod';
import { BusinessRuleViolation, ConflictError, NotFoundError } from '../../domain/errors.js';
import { HttpModule } from '../../infrastructure/http/http.module.js';

const createSchema = z.strictObject({ name: z.string().min(1), price: z.number().int().min(0) });

const failures: Record<string, Error> = {
    missing: new NotFoundError('PRODUCT_NOT_FOUND', 'Produit introuvable.'),
    taken: new ConflictError('SKU_ALREADY_USED', 'Cette référence existe déjà.'),
    forbidden: new BusinessRuleViolation('PRODUCT_ARCHIVED', 'Ce produit est archivé.'),
    crash: new Error('password=secret'),
};

@Controller('probe')
class ProbeController {
    @Post()
    create(@Body({ schema: createSchema }) body: z.infer<typeof createSchema>) {
        return body;
    }

    @Get('fail/:kind')
    fail(@Param('kind') kind: string) {
        throw failures[kind]!;
    }

    @Get(':id')
    read(@Param('id', ParseUUIDPipe) id: string) {
        return { id };
    }
}

describe('API errors', () => {
    let app: NestNodeApplication;

    beforeAll(async () => {
        const module = await Test.createTestingModule({
            imports: [HttpModule],
            controllers: [ProbeController],
        }).compile();
        app = module.createNestApplication<NestNodeApplication>(new NodeAdapter(), { logger: false });
        await app.init();
    });

    afterAll(() => app.close());

    it('accepts a valid body', async () => {
        const payload = { name: 'Robe', price: 0 };
        const response = await app.inject({ method: 'POST', url: '/probe', payload });

        expect(response.statusCode).toBe(201);
        expect(response.json()).toEqual(payload);
    });

    it('explains each invalid field', async () => {
        const payload = { name: '', price: -5 };
        const response = await app.inject({ method: 'POST', url: '/probe', payload });

        expect(response.statusCode).toBe(400);
        expect(response.json()).toMatchObject({ status: 'ERROR', code: 'INVALID_INPUT' });
        expect(Object.keys(response.json().errors)).toEqual(['name', 'price']);
    });

    it('refuses a field that is not expected', async () => {
        const payload = { name: 'Robe', price: 100, tenantId: 'another-tenant' };
        const response = await app.inject({ method: 'POST', url: '/probe', payload });

        expect(response.statusCode).toBe(400);
        expect(response.json().errors.request[0]).toContain('tenantId');
    });

    it.each([
        ['/probe/fail/missing', 404, 'PRODUCT_NOT_FOUND'],
        ['/probe/fail/taken', 409, 'SKU_ALREADY_USED'],
        ['/probe/fail/forbidden', 422, 'PRODUCT_ARCHIVED'],
        ['/probe/not-a-uuid', 400, 'BAD_REQUEST'],
        ['/unknown', 404, 'NOT_FOUND'],
    ])('answers %s with %i %s', async (url, httpStatus, code) => {  
        const response = await app.inject({ method: 'GET', url });

        expect(response.statusCode).toBe(httpStatus);
        expect(response.json()).toMatchObject({ status: 'ERROR', code });
    });

    it('never reveals the details of an unexpected failure', async () => {
        const response = await app.inject({ method: 'GET', url: '/probe/fail/crash' });

        expect(response.statusCode).toBe(500);
        expect(response.body).not.toContain('secret');
        expect(response.json()).toMatchObject({ status: 'ERROR', code: 'INTERNAL_ERROR' });
    });
});