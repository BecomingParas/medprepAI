/**
 * This is not a production server yet!
 * This is only a minimal backend to get started.
 */

import 'dotenv/config';

import { ApolloServer } from '@apollo/server';
import { ApolloServerPluginDrainHttpServer } from '@apollo/server/plugin/drainHttpServer';
import { expressMiddleware } from '@as-integrations/express5';
import { learningTypeDefs, todoTypeDefs } from '@sass-project/contracts';
import { getAuth } from '@sass-project/auth';
import { prisma } from '@sass-project/database';
import express from 'express';
import {
  GraphQLError,
  Kind,
  type FragmentDefinitionNode,
  type SelectionSetNode,
  type ValidationRule,
} from 'graphql';
import { createServer, type IncomingHttpHeaders } from 'http';
import * as path from 'path';
import { learningResolvers } from './learning.resolvers.js';
import { todoResolvers } from './todo.resolvers.js';

const app = express();

if (process.env.NODE_ENV !== 'production') {
  app.use((req, res, next) => {
    const startedAt = Date.now();
    res.on('finish', () => {
      console.log(
        `${req.method} ${req.originalUrl} ${res.statusCode} ${Date.now() - startedAt}ms`,
      );
    });
    next();
  });
}

function toWebHeaders(headers: IncomingHttpHeaders): Headers {
  const result = new Headers();
  for (const [name, value] of Object.entries(headers)) {
    if (value !== undefined)
      result.set(name, Array.isArray(value) ? value.join(', ') : value);
  }
  return result;
}

const assetsPath =
  process.env.NODE_ENV === 'development'
    ? path.join(process.cwd(), 'apps/backend/src/assets')
    : path.join(__dirname, 'assets');

app.use('/assets', express.static(assetsPath));

const allowedOrigins = new Set(
  (
    process.env.FRONTEND_ORIGINS ??
    'http://localhost:3000,http://127.0.0.1:3000,http://localhost:4200,http://localhost:8081,http://127.0.0.1:8081'
  )
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean),
);

function isAllowedOrigin(origin: string): boolean {
  if (allowedOrigins.has(origin)) {
    return true;
  }

  if (process.env.NODE_ENV === 'production') {
    return false;
  }

  try {
    const { hostname, protocol } = new URL(origin);
    return (
      protocol === 'http:' &&
      (hostname === 'localhost' ||
        hostname === '127.0.0.1' ||
        hostname === '[::1]')
    );
  } catch {
    return false;
  }
}

const maxQueryDepth = 8;
const maxQueryFields = 200;

function findQueryLimitViolation(
  selectionSet: SelectionSetNode,
  fragments: Map<string, FragmentDefinitionNode>,
  currentDepth: number,
  activeFragments: Set<string>,
  fieldCount: { value: number },
): GraphQLError | null {
  for (const selection of selectionSet.selections) {
    if (selection.kind === Kind.FIELD) {
      fieldCount.value += 1;
      if (fieldCount.value > maxQueryFields) {
        return new GraphQLError(
          `Operation exceeds the maximum of ${maxQueryFields} fields.`,
          { nodes: selection },
        );
      }

      const depth = currentDepth + 1;
      if (depth > maxQueryDepth) {
        return new GraphQLError(
          `Operation exceeds the maximum query depth of ${maxQueryDepth}.`,
          { nodes: selection },
        );
      }

      if (selection.selectionSet) {
        const violation = findQueryLimitViolation(
          selection.selectionSet,
          fragments,
          depth,
          activeFragments,
          fieldCount,
        );
        if (violation) return violation;
      }
    } else if (selection.kind === Kind.INLINE_FRAGMENT) {
      const violation = findQueryLimitViolation(
        selection.selectionSet,
        fragments,
        currentDepth,
        activeFragments,
        fieldCount,
      );
      if (violation) return violation;
    } else {
      const fragmentName = selection.name.value;
      const fragment = fragments.get(fragmentName);
      if (!fragment || activeFragments.has(fragmentName)) continue;

      activeFragments.add(fragmentName);
      const violation = findQueryLimitViolation(
        fragment.selectionSet,
        fragments,
        currentDepth,
        activeFragments,
        fieldCount,
      );
      activeFragments.delete(fragmentName);
      if (violation) return violation;
    }
  }

  return null;
}

const queryLimitsRule: ValidationRule = (context) => {
  const fragments = new Map(
    context
      .getDocument()
      .definitions.filter(
        (definition): definition is FragmentDefinitionNode =>
          definition.kind === Kind.FRAGMENT_DEFINITION,
      )
      .map((fragment) => [fragment.name.value, fragment]),
  );

  return {
    OperationDefinition(node) {
      const violation = findQueryLimitViolation(
        node.selectionSet,
        fragments,
        0,
        new Set(),
        { value: 0 },
      );
      if (violation) context.reportError(violation);
    },
  };
};

app.use((req, res, next) => {
  const origin = req.get('origin');

  if (origin && !isAllowedOrigin(origin)) {
    res.status(403).send('Origin is not allowed.');
    return;
  }

  if (origin) {
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Vary', 'Origin');
    res.setHeader('Access-Control-Allow-Credentials', 'true');
  }

  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'content-type');

  if (req.method === 'OPTIONS') {
    res.sendStatus(204);
    return;
  }

  next();
});

app.get('/api', (req, res) => {
  res.send({ message: 'Welcome to the todo API!' });
});

const httpServer = createServer(app);

const graphqlServer = new ApolloServer({
  typeDefs: [todoTypeDefs, learningTypeDefs],
  resolvers: {
    Query: { ...todoResolvers.Query, ...learningResolvers.Query },
    Mutation: { ...todoResolvers.Mutation, ...learningResolvers.Mutation },
    Todo: todoResolvers.Todo,
    LearningQuestion: learningResolvers.LearningQuestion,
    LearningAttempt: learningResolvers.LearningAttempt,
  },
  introspection: process.env.NODE_ENV !== 'production',
  csrfPrevention: true,
  allowBatchedHttpRequests: false,
  validationRules: [queryLimitsRule],
  formatError: (formattedError) => {
    if (
      process.env.NODE_ENV !== 'production' ||
      (formattedError.extensions?.code &&
        formattedError.extensions.code !== 'INTERNAL_SERVER_ERROR')
    ) {
      return formattedError;
    }

    return {
      message: 'Internal server error.',
      locations: formattedError.locations,
      path: formattedError.path,
      extensions: { code: 'INTERNAL_SERVER_ERROR' },
    };
  },
  plugins: [ApolloServerPluginDrainHttpServer({ httpServer })],
});

async function startServer() {
  const auth = getAuth();
  await graphqlServer.start();

  app.use(
    '/graphql',
    express.json({ limit: '1mb' }),
    (
      error: unknown,
      _req: express.Request,
      res: express.Response,
      next: express.NextFunction,
    ) => {
      if (
        typeof error === 'object' &&
        error !== null &&
        'status' in error &&
        error.status === 413
      ) {
        res.status(413).json({
          errors: [
            {
              message: 'GraphQL request body exceeds the 1 MB limit.',
              extensions: { code: 'BAD_REQUEST' },
            },
          ],
        });
        return;
      }

      next(error);
    },
    expressMiddleware(graphqlServer, {
      context: async ({ req }) => {
        const session = await auth.api.getSession({
          headers: toWebHeaders(req.headers),
        });
        return { prisma, user: session?.user ?? null };
      },
    }),
  );

  const port = Number(process.env.PORT ?? 3333);
  httpServer.on('error', (error) => {
    console.error('Backend server failed:', error);
    process.exitCode = 1;
  });
  httpServer.listen(port, () => {
    console.log(`GraphQL API ready at http://localhost:${port}/graphql`);
  });

  let stopping = false;
  const shutdown = async (signal: string) => {
    if (stopping) return;
    stopping = true;
    console.log(`Received ${signal}; shutting down backend.`);
    try {
      await graphqlServer.stop();
    } catch (error) {
      console.error('Apollo Server shutdown failed:', error);
      process.exitCode = 1;
    }
    try {
      await prisma.$disconnect();
    } catch (error) {
      console.error('Database shutdown failed:', error);
      process.exitCode = 1;
    }
  };

  process.once('SIGINT', () => void shutdown('SIGINT'));
  process.once('SIGTERM', () => void shutdown('SIGTERM'));
}

startServer().catch((error: unknown) => {
  console.error('Backend failed to start:', error);
  process.exitCode = 1;
});
