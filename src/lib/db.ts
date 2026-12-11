import { Pool } from "pg";
import {
  FEATURED_DROP_PRODUCTS,
  SEED_PRODUCTS,
  isValidCategory,
  type CategoryFilter,
  type CreateProductInput,
  type Product,
  type ProductCategory,
} from "@/lib/catalog";

declare global {
  var __elevnPgPool: Pool | undefined;
}

export function getDatabaseUrl(): string | undefined {
  const candidates = [
    process.env.DATABASE_URL,
    process.env.POSTGRES_URL,
    process.env.POSTGRES_PRISMA_URL,
    process.env.POSTGRES_URL_NON_POOLING,
  ];
  for (const value of candidates) {
    if (value && value.trim().length > 0) {
      return value.trim();
    }
  }
  return undefined;
}

export function getConfiguredEnvKey(): string | null {
  if (process.env.DATABASE_URL?.trim()) return "DATABASE_URL";
  if (process.env.POSTGRES_URL?.trim()) return "POSTGRES_URL";
  if (process.env.POSTGRES_PRISMA_URL?.trim()) return "POSTGRES_PRISMA_URL";
  if (process.env.POSTGRES_URL_NON_POOLING?.trim()) {
    return "POSTGRES_URL_NON_POOLING";
  }
  return null;
}

function shouldUseSsl(connectionString: string): boolean {
  try {
    const parsed = new URL(connectionString);
    const host = parsed.hostname.toLowerCase();
    if (host === "localhost" || host === "127.0.0.1" || host === "::1") {
      return false;
    }
    const sslMode = parsed.searchParams.get("sslmode");
    if (sslMode === "disable") {
      return false;
    }
    return true;
  } catch {
    return true;
  }
}

export function getPool(): Pool {
  const connectionString = getDatabaseUrl();
  if (!connectionString) {
    throw new Error(
      "Environment variable DATABASE_URL atau POSTGRES_URL belum dikonfigurasi."
    );
  }

  if (!globalThis.__elevnPgPool) {
    globalThis.__elevnPgPool = new Pool({
      connectionString,
      max: 5,
      idleTimeoutMillis: 30_000,
      connectionTimeoutMillis: 10_000,
      ssl: shouldUseSsl(connectionString)
        ? { rejectUnauthorized: false }
        : false,
    });
  }

  return globalThis.__elevnPgPool;
}

interface ProductRow {
  id: number;
  name: string;
  price: number;
  category: string;
  description: string;
  image_url: string | null;
  created_at: Date | string;
}

function mapRowToProduct(row: ProductRow): Product {
  const category: ProductCategory = isValidCategory(row.category)
    ? row.category
    : "Tops";

  return {
    id: Number(row.id),
    name: row.name,
    price: Number(row.price),
    category,
    description: row.description,
    imageUrl: row.image_url ?? null,
    createdAt:
      row.created_at instanceof Date
        ? row.created_at.toISOString()
        : String(row.created_at),
  };
}

export async function ensureSchemaAndSeed(pool: Pool): Promise<void> {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    await client.query("SELECT pg_advisory_xact_lock(77112026)");

    await client.query(`
      CREATE TABLE IF NOT EXISTS products (
        id SERIAL PRIMARY KEY,
        name TEXT NOT NULL,
        price INTEGER NOT NULL CHECK (price > 0),
        category TEXT NOT NULL,
        description TEXT NOT NULL,
        image_url TEXT,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
    `);

    await client.query(`
      ALTER TABLE products
      ADD COLUMN IF NOT EXISTS image_url TEXT;
    `);

    await client.query(`
      CREATE TABLE IF NOT EXISTS app_meta (
        key TEXT PRIMARY KEY,
        value TEXT NOT NULL
      );
    `);

    const seedCheck = await client.query<{ value: string }>(
      "SELECT value FROM app_meta WHERE key = 'initial_seed_done'"
    );

    if (seedCheck.rowCount === 0) {
      const countResult = await client.query<{ total: number }>(
        "SELECT COUNT(*)::int AS total FROM products"
      );
      const total = countResult.rows[0]?.total ?? 0;

      if (total === 0) {
        for (const item of SEED_PRODUCTS) {
          await client.query(
            `INSERT INTO products (name, price, category, description, image_url)
             VALUES ($1, $2, $3, $4, $5)`,
            [
              item.name,
              item.price,
              item.category,
              item.description,
              item.imageUrl ?? null,
            ]
          );
        }
      }

      await client.query(
        `INSERT INTO app_meta (key, value)
         VALUES ('initial_seed_done', 'true')
         ON CONFLICT (key) DO NOTHING`
      );
    }

    const featuredCheck = await client.query<{ value: string }>(
      "SELECT value FROM app_meta WHERE key = 'seed_featured_v2'"
    );

    if (featuredCheck.rowCount === 0) {
      for (const item of FEATURED_DROP_PRODUCTS) {
        const existing = await client.query<{ id: number }>(
          "SELECT id FROM products WHERE name = $1 LIMIT 1",
          [item.name]
        );
        if (existing.rowCount === 0) {
          await client.query(
            `INSERT INTO products (name, price, category, description, image_url)
             VALUES ($1, $2, $3, $4, $5)`,
            [
              item.name,
              item.price,
              item.category,
              item.description,
              item.imageUrl ?? null,
            ]
          );
        }
      }

      await client.query(
        `INSERT INTO app_meta (key, value)
         VALUES ('seed_featured_v2', 'true')
         ON CONFLICT (key) DO NOTHING`
      );
    }

    await client.query("COMMIT");
  } catch (error) {
    await client.query("ROLLBACK").catch(() => undefined);
    throw error;
  } finally {
    client.release();
  }
}

export async function listProducts(
  category?: CategoryFilter
): Promise<Product[]> {
  const pool = getPool();
  await ensureSchemaAndSeed(pool);

  if (category && category !== "All" && isValidCategory(category)) {
    const result = await pool.query<ProductRow>(
      `SELECT id, name, price, category, description, image_url, created_at
       FROM products
       WHERE category = $1
       ORDER BY created_at DESC, id DESC`,
      [category]
    );
    return result.rows.map(mapRowToProduct);
  }

  const result = await pool.query<ProductRow>(
    `SELECT id, name, price, category, description, image_url, created_at
     FROM products
     ORDER BY created_at DESC, id DESC`
  );
  return result.rows.map(mapRowToProduct);
}

export async function createProduct(
  input: CreateProductInput
): Promise<Product> {
  const pool = getPool();
  await ensureSchemaAndSeed(pool);

  const result = await pool.query<ProductRow>(
    `INSERT INTO products (name, price, category, description, image_url)
     VALUES ($1, $2, $3, $4, $5)
     RETURNING id, name, price, category, description, image_url, created_at`,
    [
      input.name,
      input.price,
      input.category,
      input.description,
      input.imageUrl ?? null,
    ]
  );

  return mapRowToProduct(result.rows[0]);
}

export interface DatabaseHealthResult {
  configured: boolean;
  envVariableUsed: string | null;
  connected: boolean;
  latencyMs: number | null;
  serverTime: string | null;
  postgresVersion: string | null;
  productCount: number | null;
  errorMessage: string | null;
}

export async function checkDatabaseHealth(): Promise<DatabaseHealthResult> {
  const envVariableUsed = getConfiguredEnvKey();
  const connectionString = getDatabaseUrl();

  if (!connectionString) {
    return {
      configured: false,
      envVariableUsed: null,
      connected: false,
      latencyMs: null,
      serverTime: null,
      postgresVersion: null,
      productCount: null,
      errorMessage:
        "Variabel environment DATABASE_URL atau POSTGRES_URL belum ditemukan.",
    };
  }

  const startedAt = Date.now();
  try {
    const pool = getPool();
    await ensureSchemaAndSeed(pool);

    const pingResult = await pool.query<{
      server_time: Date;
      pg_version: string;
    }>("SELECT NOW() AS server_time, version() AS pg_version");

    const countResult = await pool.query<{ total: number }>(
      "SELECT COUNT(*)::int AS total FROM products"
    );

    const latencyMs = Date.now() - startedAt;
    const rawVersion = pingResult.rows[0]?.pg_version ?? "";
    const shortVersion = rawVersion.split(",")[0] || "PostgreSQL";

    return {
      configured: true,
      envVariableUsed,
      connected: true,
      latencyMs,
      serverTime: pingResult.rows[0]?.server_time
        ? new Date(pingResult.rows[0].server_time).toISOString()
        : new Date().toISOString(),
      postgresVersion: shortVersion,
      productCount: countResult.rows[0]?.total ?? 0,
      errorMessage: null,
    };
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : "Gagal terhubung ke database Postgres.";
    return {
      configured: true,
      envVariableUsed,
      connected: false,
      latencyMs: Date.now() - startedAt,
      serverTime: null,
      postgresVersion: null,
      productCount: null,
      errorMessage: message,
    };
  }
}
