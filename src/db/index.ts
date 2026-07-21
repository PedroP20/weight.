import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';
import * as schema from './schema';

const connectionString = process.env.DATABASE_URL!;

// Para evitar criar várias conexões durante o desenvolvimento no Next.js
const client = postgres(connectionString, { prepare: false });
export const db = drizzle(client, { schema });