import "dotenv/config";
import { defineConfig, env } from "prisma/config";

const cliDatabaseUrl =
  process.env.DATABASE_URL_UNPOOLED?.trim() || env("DATABASE_URL");

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
    seed: "node --import @swc-node/register/esm-register libs/database/prisma/seed.ts",
  },
  datasource: {
    url: cliDatabaseUrl,
  },
});
