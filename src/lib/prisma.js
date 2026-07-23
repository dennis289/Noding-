/**
 * lib/prisma.js — Single shared PrismaClient instance.
 *
 * Import { prisma } from here everywhere you touch the database. Creating one
 * client for the whole app (rather than `new PrismaClient()` per file) avoids
 * exhausting the database connection pool.
 *
 * Uses the pg adapter so Prisma talks to Postgres via the `pg` driver.
 * DATABASE_URL is read from .env (loaded by `dotenv/config`).
 */
import 'dotenv/config';
import { PrismaClient } from '../../generated/prisma/client.ts';
import { PrismaPg } from '@prisma/adapter-pg';

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });
const prisma = new PrismaClient({ adapter });

export { prisma };
