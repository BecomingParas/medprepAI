import { defineConfig } from '@prisma/client';

export default defineConfig({
  datasources: {
    db: {
      url: process.env.DATABASE_URL || 'postgresql://devuser:devpassword@localhost:5433/saas_project?schema=public',
    },
  },
});
