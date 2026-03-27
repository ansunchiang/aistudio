import { readFile } from "node:fs/promises";
import path from "node:path";
import pg from "pg";

const { Client } = pg;

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  console.error("DATABASE_URL is not configured.");
  process.exit(1);
}

const root = process.cwd();
const schemaSql = await readFile(path.join(root, "db", "schema.sql"), "utf8");
const seedSql = await readFile(path.join(root, "db", "seed.sql"), "utf8");

const client = new Client({ connectionString });

try {
  await client.connect();
  await client.query("BEGIN");
  await client.query(schemaSql);
  await client.query(seedSql);
  await client.query("COMMIT");
  console.log("Database initialized successfully.");
} catch (error) {
  await client.query("ROLLBACK");
  console.error("Failed to initialize database.");
  console.error(error);
  process.exit(1);
} finally {
  await client.end();
}
