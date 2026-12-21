import { defineConfig } from '@prisma/client';

export default defineConfig({
  datasources: {
    db: {
      url:
        process.env.DATABASE_URL ||
        'postgresql://devuser:devpassword@localhost:5434/medprepai?schema=public',
    },
  },
});
