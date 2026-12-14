import dotenv from 'dotenv';

dotenv.config();

export interface EnvConfig {
  PORT: number;
  NODE_ENV: string;
  API_NAME: string;
  APP_VERSION: string;
}

function parsePort(value: string | undefined, fallback: number): number {
  const parsed = Number(value);
  return Number.isInteger(parsed) && parsed > 0 && parsed <= 65535
    ? parsed
    : fallback;
}

export const env: EnvConfig = {
  PORT: parsePort(process.env.PORT, 3000),
  NODE_ENV: process.env.NODE_ENV || 'development',
  API_NAME: process.env.API_NAME || 'Task Manager API',
  APP_VERSION: process.env.APP_VERSION || '1.0.1',
};
