import { z } from 'zod';
import dotenv from 'dotenv';

dotenv.config();

const requiredInAllEnvs = ['MONGO_URI', 'JWT_SECRET', 'GOOGLE_CLIENT_ID'] as const;
const missingVars: string[] = requiredInAllEnvs.filter((key) => !process.env[key]?.trim());
if (!process.env.FRONTEND_URL?.trim()) {
  if (process.env.NODE_ENV === 'production') {
    missingVars.push('FRONTEND_URL');
  } else {
    console.warn('[env] FRONTEND_URL is not set; defaulting to http://localhost:5173 for development.');
  }
}

if (missingVars.length > 0) {
  console.error(
    `[env] FATAL: Missing required environment variable(s): ${missingVars.join(', ')}. ` +
      'Please configure them in backend/.env or your hosting environment.'
  );
  process.exit(1);
}

const envSchema = z.object({
  PORT: z.string().default('3000'),
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  FRONTEND_URL: z.string().min(1).default('http://localhost:5173'),
  MONGO_URI: z.string().url(),
  REDIS_URL: z.string().url().optional(),
  JWT_SECRET: z.string().min(10),
  GOOGLE_CLIENT_ID: z.string().min(1),
  MINIO_ENDPOINT: z.string().default('localhost'),
  MINIO_PUBLIC_ENDPOINT: z.string().optional(),
  MINIO_PORT: z.string().default('9000'),
  MINIO_ACCESS_KEY: z.string().default('admin'),
  MINIO_SECRET_KEY: z.string().default('password123'),
  MINIO_USE_SSL: z.string().default('false'),
  MINIO_REGION: z.string().default('us-east-1'),
  AI_SERVICE_URL: z.string().url().default('http://localhost:8000').transform((u) => u.replace(/\/+$/, '').replace(/\/api$/, '')),
  INTERNAL_API_KEY: z.string().min(1).default('development_internal_api_key_123'),
});

const _env = envSchema.safeParse(process.env);

if (!_env.success) {
  console.error('[env] Invalid environment variables:', _env.error.format());
  process.exit(1);
}

export const env = _env.data;
