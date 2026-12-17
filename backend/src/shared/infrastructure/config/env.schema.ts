import { z } from 'zod';

const port = z.coerce.number().int().min(1).max(65535);

// Une origine = protocole + domaine + port, sans chemin ni « / » final, comme l'envoie le navigateur.
const origin = z.string().refine((value) => URL.canParse(value) && new URL(value).origin === value, {
    error: 'Origine invalide. Exemple : https://app.exemple.com',
});

export const envSchema = z
    .object({
        NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
        PORT: port.default(3100),

        // Sites autorisés à appeler l'API depuis un navigateur, séparés par des virgules.
        WEB_ORIGINS: z
            .string()
            .transform((list) => list.split(','))
            .pipe(z.array(origin)),

        DB_HOST: z.string().min(1),
        DB_PORT: port,
        DB_NAME: z.string().min(1),
        DB_USER: z.string().min(1),
        DB_PASSWORD: z.string().min(1),
    })
    .refine((env) => env.NODE_ENV !== 'production' || env.WEB_ORIGINS.every((url) => url.startsWith('https://')), {
        path: ['WEB_ORIGINS'],
        error: 'En production, chaque origine doit être en https.',
    });

export type Env = z.infer<typeof envSchema>;