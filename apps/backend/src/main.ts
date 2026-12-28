/**
 * This is not a production server yet!
 * This is only a minimal backend to get started.
 */

import 'dotenv/config';

import { ApolloServer } from '@apollo/server';
import { ApolloServerPluginDrainHttpServer } from '@apollo/server/plugin/drainHttpServer';
import { expressMiddleware } from '@as-integrations/express5';
import {
  adminTypeDefs,
  coursesTypeDefs,
  learningTypeDefs,
  todoTypeDefs,
} from '@sass-project/contracts';
import { getAuth, getEffectiveAuthorization } from '@sass-project/auth';
import { prisma } from '@sass-project/database';
import cookieParser from 'cookie-parser';
import express from 'express';
import { rateLimit } from 'express-rate-limit';
import {
  GraphQLError,
  GraphQLScalarType,
  Kind,
  type FragmentDefinitionNode,
  type SelectionSetNode,
  type ValidationRule,
  valueFromASTUntyped,
} from 'graphql';
import { createServer, type IncomingHttpHeaders } from 'http';
import * as path from 'path';
import { learningResolvers } from './learning.resolvers.js';
import { analyticsResolvers } from './features/analytics/analytics.resolvers.js';
import { adminResolvers } from './features/admin/admin.resolvers.js';
import { attemptsResolvers } from './features/attempts/attempts.resolvers.js';
import { courseResolvers } from './features/courses/courses.resolvers.js';
import { examinationResolvers } from './features/examinations/examinations.resolvers.js';
import { lessonResolvers } from './features/lessons/lessons.resolvers.js';
import { preferencesResolvers } from './features/preferences/preferences.resolvers.js';
import { studySessionResolvers } from './features/study-sessions/study-sessions.resolvers.js';
import { todoResolvers } from './todo.resolvers.js';
import {
  PaymentNotConfirmedError,
  PaymentSubscriptionConflictError,
  PaymentsService,
} from './payments/payments.service.js';
import { PaymentMethod } from './payments/dto/initiate-payment.dto.js';
import {
  EsewaVerificationResponseError,
  EsewaVerificationUnavailableError,
} from './payments/providers/esewa/esewa.service.js';
import { paymentVerificationInput } from './payments/verification-input.js';
import {
  requireAuth,
  type AuthenticatedRequest,
} from './middleware/auth.middleware.js';
import { logPaymentEvent } from './lib/audit-logger.js';

const app = express();

const jsonScalar = new GraphQLScalarType({
  name: 'JSON',
  serialize: (value: unknown) => value,
  parseValue: (value: unknown) => value,
  parseLiteral: (node, variables) => valueFromASTUntyped(node, variables),
});

// Parse cookies for Better Auth session handling
app.use(cookieParser());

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

// Rate limiters for payment endpoints
const paymentLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5, // Max 5 payment attempts per window
  message: { error: 'Too many payment attempts. Please try again later.' },
  standardHeaders: true,
  legacyHeaders: false,
});

const paymentVerificationLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 30,
  message: { error: 'Too many verification attempts. Please try again later.' },
  standardHeaders: true,
  legacyHeaders: false,
});

const subscriptionLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 3, // Max 3 subscription creations per hour
  message: { error: 'Too many subscription requests. Please try again later.' },
  standardHeaders: true,
  legacyHeaders: false,
});

// Initialize payment services
const paymentsService = new PaymentsService();

// Payment routes
app.post(
  '/api/payments/initiate',
  paymentLimiter,
  requireAuth,
  express.json(),
  async (req: AuthenticatedRequest, res) => {
    try {
      const userId = req.user!.id; // From authenticated session
      const subscriptionId =
        typeof req.body?.subscriptionId === 'string'
          ? req.body.subscriptionId
          : '';
      const requestedMethod: unknown = req.body?.method ?? PaymentMethod.ESEWA;

      if (!subscriptionId) {
        return res.status(400).json({ error: 'Subscription ID required' });
      }
      if (requestedMethod !== PaymentMethod.ESEWA) {
        return res.status(400).json({ error: 'Unsupported payment method' });
      }

      // Find subscription and validate ownership
      const subscription = await prisma.subscription.findUnique({
        where: { id: subscriptionId },
      });

      if (!subscription) {
        return res.status(404).json({ error: 'Subscription not found' });
      }

      if (subscription.userId !== userId) {
        return res.status(403).json({
          error: 'You do not have access to this subscription',
        });
      }

      // SERVER-SIDE AMOUNT - Never trust client!
      const amount = parseFloat(subscription.priceNPR.toString());

      // Validate subscription status
      if (subscription.status === 'ACTIVE') {
        return res.status(400).json({
          error: 'Subscription already active',
          subscription,
        });
      }

      // Initiate payment through service
      const result = await paymentsService.initiatePayment(userId, {
        subscriptionId,
        amount,
        method: PaymentMethod.ESEWA,
      });

      console.log('[Payment] Initiated:', result.paymentId);

      return res.json(result);
    } catch (error: unknown) {
      console.error('[Payment] Initiation error:', error);
      const message =
        error instanceof Error ? error.message : 'Payment initiation failed';
      return res.status(400).json({ error: message });
    }
  },
);

app.get('/api/payments/verify', paymentVerificationLimiter, async (req, res) => {
  try {
    // Note: This endpoint is called by eSewa callback
    // Cannot require session auth because eSewa server calls it
    // Security via signature verification instead
    const verificationInput = paymentVerificationInput(req.query);
    const result = await paymentsService.verifyPayment(verificationInput);

    console.log('[Payment] Verified:', verificationInput.transactionUuid);

    // Audit log if successful
    if (result.success && result.payment && !result.alreadyProcessed) {
      await logPaymentEvent(result.payment.userId, 'PAYMENT_COMPLETED', {
        paymentId: result.payment.id,
        subscriptionId: result.payment.subscriptionId,
        amount: parseFloat(result.payment.amount.toString()),
        method: result.payment.method,
      });
    }

    res.json(result);
  } catch (error: unknown) {
    console.error('[Payment] Verification error:', error);
    const message =
      error instanceof Error ? error.message : 'Payment verification failed';
    const status =
      error instanceof PaymentNotConfirmedError
        ? 409
        : error instanceof PaymentSubscriptionConflictError
          ? 409
        : error instanceof EsewaVerificationUnavailableError ||
            error instanceof EsewaVerificationResponseError
          ? 502
          : 400;
    res.status(status).json({ error: message });
  }
});

app.get(
  '/api/payments/:id',
  requireAuth,
  async (req: AuthenticatedRequest, res) => {
    try {
      const userId = req.user!.id; // From authenticated session
      const paymentId = req.params.id;
      if (typeof paymentId !== 'string') {
        return res.status(400).json({ error: 'Invalid payment ID' });
      }
      const payment = await paymentsService.getPayment(paymentId, userId);
      return res.json(payment);
    } catch (error: any) {
      console.error('[Payment] Get payment error:', error);
      return res.status(400).json({ error: error.message });
    }
  },
);

// Subscription routes
app.post(
  '/api/subscriptions',
  subscriptionLimiter,
  requireAuth,
  express.json(),
  async (req: AuthenticatedRequest, res) => {
    try {
      const userId = req.user!.id; // From authenticated session
      const { plan = 'BASIC' } = req.body;

      // Check for existing subscription
      const existingSubscription = await prisma.subscription.findUnique({
        where: { userId },
      });

      if (existingSubscription) {
        return res.status(400).json({
          error: 'You already have an active subscription',
          subscription: existingSubscription,
        });
      }

      // Validate plan
      const validPlans = [
        'FREE',
        'BASIC',
        'PRO',
        'COMPLETE',
        'ULTIMATE',
        'AI_TUTOR_ADDON',
      ];
      if (!validPlans.includes(plan)) {
        return res.status(400).json({ error: 'Invalid plan' });
      }

      // Server-side pricing
      const planPrices: Record<string, number> = {
        FREE: 0,
        BASIC: 499,
        PRO: 999,
        COMPLETE: 1499,
        ULTIMATE: 2499,
        AI_TUTOR_ADDON: 299,
      };
      const priceNPR = planPrices[plan] || planPrices.BASIC;

      // Check if user exists, if not create one
      let user = await prisma.user.findUnique({ where: { id: userId } });

      if (!user) {
        user = await prisma.user.create({
          data: {
            id: userId,
            email: req.user!.email,
            name: req.user!.name,
          },
        });
        console.log('[Subscription] Created new user:', user.id);
      }

      // Calculate dates
      const startDate = new Date();
      const endDate = new Date();
      endDate.setMonth(endDate.getMonth() + 1); // 1 month subscription

      // Create subscription
      const subscription = await prisma.subscription.create({
        data: {
          userId,
          plan,
          status: 'TRIAL',
          startDate,
          endDate,
          priceNPR,
          currency: 'NPR',
        },
      });

      console.log('[Subscription] Created:', subscription.id);

      // Audit log
      await logPaymentEvent(userId, 'SUBSCRIPTION_CREATED', {
        subscriptionId: subscription.id,
        plan: subscription.plan,
        amount: parseFloat(subscription.priceNPR.toString()),
      });

      return res.json({
        success: true,
        subscription,
        message: 'Subscription created. Proceed to payment.',
      });
    } catch (error: any) {
      console.error('[Subscription] Creation error:', error);
      return res.status(400).json({ error: error.message });
    }
  },
);

app.get(
  '/api/subscriptions',
  requireAuth,
  async (req: AuthenticatedRequest, res) => {
    try {
      const userId = req.user!.id; // From authenticated session

      const subscriptions = await prisma.subscription.findMany({
        where: { userId },
        orderBy: { createdAt: 'desc' },
        include: {
          payments: {
            orderBy: { createdAt: 'desc' },
            take: 10, // Last 10 payments
          },
        },
      });

      res.json(subscriptions);
    } catch (error: any) {
      console.error('[Subscription] View error:', error);
      res.status(400).json({ error: error.message });
    }
  },
);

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
      // Skip validation for introspection queries
      const isIntrospection = node.selectionSet.selections.some(
        (selection) =>
          selection.kind === Kind.FIELD &&
          (selection.name.value === '__schema' || selection.name.value === '__type')
      );
      
      if (isIntrospection) {
        return; // Allow introspection queries to bypass depth limit
      }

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
  typeDefs: [todoTypeDefs, learningTypeDefs, coursesTypeDefs, adminTypeDefs],
  resolvers: {
    JSON: jsonScalar,
    Query: {
      ...todoResolvers.Query,
      ...learningResolvers.Query,
      ...courseResolvers.Query,
      ...attemptsResolvers.Query,
      ...analyticsResolvers.Query,
      ...adminResolvers.Query,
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
      ...adminResolvers.Mutation,
    },
    Todo: todoResolvers.Todo,
    LearningQuestion: learningResolvers.LearningQuestion,
    LearningAttempt: learningResolvers.LearningAttempt,
    LessonDetail: courseResolvers.LessonDetail,
    MecLearningObjective: learningResolvers.MecLearningObjective,
    MecLearningSection: learningResolvers.MecLearningSection,
    MecLearningSectionState: learningResolvers.MecLearningSectionState,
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
  
  // Mount Better Auth routes for authentication
  const { toNodeHandler } = await import('better-auth/node');
  app.use('/api/auth', toNodeHandler(auth.handler));
  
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
        if (!session?.user) return { prisma, user: null };
        const authorization = await getEffectiveAuthorization(
          session.user.id,
          typeof session.user.role === 'string' ? session.user.role : '',
        );
        return {
          prisma,
          user: { ...session.user, ...authorization },
        };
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
