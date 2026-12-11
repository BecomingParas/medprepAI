/**
 * This is not a production server yet!
 * This is only a minimal backend to get started.
 */

import 'dotenv/config';

import { ApolloServer } from '@apollo/server';
import { ApolloServerPluginDrainHttpServer } from '@apollo/server/plugin/drainHttpServer';
import { expressMiddleware } from '@as-integrations/express5';
import { coursesTypeDefs, learningTypeDefs, todoTypeDefs } from '@sass-project/contracts';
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
import { analyticsResolvers } from './features/analytics/analytics.resolvers.js';
import { attemptsResolvers } from './features/attempts/attempts.resolvers.js';
import { courseResolvers } from './features/courses/courses.resolvers.js';
import { examinationResolvers } from './features/examinations/examinations.resolvers.js';
import { lessonResolvers } from './features/lessons/lessons.resolvers.js';
import { preferencesResolvers } from './features/preferences/preferences.resolvers.js';
import { studySessionResolvers } from './features/study-sessions/study-sessions.resolvers.js';
import { todoResolvers } from './todo.resolvers.js';
import { PaymentsService } from './payments/payments.service.js';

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

// Initialize payment services
const paymentsService = new PaymentsService();

// Payment routes
app.post('/api/payments/initiate', express.json(), async (req, res) => {
  try {
    // TODO: Get real userId from JWT token when auth is integrated
    const userId = req.body.userId || req.query.userId;
    
    if (!userId) {
      return res.status(401).json({ error: 'User ID required' });
    }

    const result = await paymentsService.initiatePayment(userId as string, req.body);
    res.json(result);
  } catch (error: any) {
    console.error('Payment initiation error:', error);
    res.status(400).json({ error: error.message });
  }
});

app.get('/api/payments/verify', async (req, res) => {
  try {
    const result = await paymentsService.verifyPayment(req.query as any);
    res.json(result);
  } catch (error: any) {
    console.error('Payment verification error:', error);
    res.status(400).json({ error: error.message });
  }
});

app.get('/api/payments/:id', async (req, res) => {
  try {
    const userId = req.query.userId as string;
    
    if (!userId) {
      return res.status(401).json({ error: 'User ID required' });
    }

    const payment = await paymentsService.getPayment(req.params.id, userId);
    res.json(payment);
  } catch (error: any) {
    console.error('Get payment error:', error);
    res.status(400).json({ error: error.message });
  }
});

// Subscription routes
app.post('/api/subscriptions', express.json(), async (req, res) => {
  try {
    const userId = req.body.userId || req.query.userId;
    
    if (!userId) {
      return res.status(401).json({ error: 'User ID required' });
    }

    const { plan = 'BASIC' } = req.body;

    // Check if user exists, if not create one
    let user = await prisma.user.findUnique({ where: { id: userId } });
    
    if (!user) {
      user = await prisma.user.create({
        data: {
          id: userId,
          email: req.body.email || `${userId}@medprep.com`,
          name: req.body.name || 'User',
        }
      });
      console.log('Created new user:', user.id);
    }

    // Calculate dates
    const startDate = new Date();
    const endDate = new Date();
    endDate.setMonth(endDate.getMonth() + 1); // 1 month subscription

    // Define prices for each plan
    const planPrices = {
      FREE: 0,
      BASIC: 499,
      PRO: 999,
      COMPLETE: 1499,
      ULTIMATE: 2499,
      AI_TUTOR_ADDON: 299,
    };

    const priceNPR = planPrices[plan] || planPrices.BASIC;

    // Create subscription
    const subscription = await prisma.subscription.create({
      data: {
        userId,
        plan,
        status: 'TRIAL', // Using TRIAL as initial status
        startDate,
        endDate,
        priceNPR,
        currency: 'NPR',
      }
    });

    console.log('Subscription created:', subscription.id);

    res.json({
      success: true,
      subscription,
      message: 'Subscription created. Proceed to payment.',
    });
  } catch (error: any) {
    console.error('Create subscription error:', error);
    res.status(400).json({ error: error.message });
  }
});

app.get('/api/subscriptions/:userId', async (req, res) => {
  try {
    const { userId } = req.params;

    const subscriptions = await prisma.subscription.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      include: {
        payments: {
          orderBy: { createdAt: 'desc' },
          take: 5,
        }
      }
    });

    res.json(subscriptions);
  } catch (error: any) {
    console.error('Get subscriptions error:', error);
    res.status(400).json({ error: error.message });
  }
});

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
  typeDefs: [todoTypeDefs, learningTypeDefs, coursesTypeDefs],
  resolvers: {
    Query: {
      ...todoResolvers.Query,
      ...learningResolvers.Query,
      ...courseResolvers.Query,
      ...attemptsResolvers.Query,
      ...analyticsResolvers.Query,
    },
    Mutation: {
      ...todoResolvers.Mutation,
      ...learningResolvers.Mutation,
      ...courseResolvers.Mutation,
      ...lessonResolvers.Mutation,
      ...preferencesResolvers.Mutation,
      ...attemptsResolvers.Mutation,
      ...studySessionResolvers.Mutation,
      ...examinationResolvers.Mutation,
    },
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
