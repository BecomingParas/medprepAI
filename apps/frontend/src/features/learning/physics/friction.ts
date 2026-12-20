import { z } from 'zod';

const coefficientSchema = z.number().finite().min(0).max(1);

const commonParametersSchema = z.object({
  mass: z.number().finite().positive(),
  staticCoefficient: coefficientSchema,
  kineticCoefficient: coefficientSchema,
  gravity: z.number().finite().positive(),
});

export const horizontalFrictionInputSchema = commonParametersSchema.extend({
  appliedForce: z.number().finite().min(0),
  time: z.number().finite().min(0),
});

export type HorizontalFrictionInput = z.infer<
  typeof horizontalFrictionInputSchema
>;

export type HorizontalFrictionResult = {
  normalReaction: number;
  weight: number;
  maximumStaticFriction: number;
  staticFriction: number;
  kineticFriction: number;
  friction: number;
  netForce: number;
  acceleration: number;
  velocity: number;
  displacement: number;
  state: 'static' | 'limiting' | 'sliding';
};

const horizontalFrictionResultSchema = z.object({
  normalReaction: z.number().finite(),
  weight: z.number().finite(),
  maximumStaticFriction: z.number().finite(),
  staticFriction: z.number().finite(),
  kineticFriction: z.number().finite(),
  friction: z.number().finite(),
  netForce: z.number().finite(),
  acceleration: z.number().finite(),
  velocity: z.number().finite(),
  displacement: z.number().finite(),
  state: z.enum(['static', 'limiting', 'sliding']),
});

export function calculateHorizontalFriction(
  input: HorizontalFrictionInput,
): HorizontalFrictionResult {
  const parameters = horizontalFrictionInputSchema.parse(input);
  const weight = parameters.mass * parameters.gravity;
  const normalReaction = weight;
  const maximumStaticFriction =
    parameters.staticCoefficient * normalReaction;
  const tolerance =
    Number.EPSILON * 16 * Math.max(1, parameters.appliedForce, maximumStaticFriction);
  const sliding = parameters.appliedForce > maximumStaticFriction + tolerance;
  const limiting =
    !sliding &&
    maximumStaticFriction > tolerance &&
    Math.abs(parameters.appliedForce - maximumStaticFriction) <= tolerance;
  const staticFriction = sliding
    ? 0
    : Math.min(parameters.appliedForce, maximumStaticFriction);
  const kineticFriction = sliding
    ? parameters.kineticCoefficient * normalReaction
    : 0;
  const friction = sliding ? kineticFriction : staticFriction;
  const netForce = sliding ? parameters.appliedForce - friction : 0;
  const acceleration = netForce / parameters.mass;
  const velocity = acceleration * parameters.time;
  const displacement = 0.5 * acceleration * parameters.time ** 2;

  return horizontalFrictionResultSchema.parse({
    normalReaction,
    weight,
    maximumStaticFriction,
    staticFriction,
    kineticFriction,
    friction,
    netForce,
    acceleration,
    velocity,
    displacement,
    state: sliding ? 'sliding' : limiting ? 'limiting' : 'static',
  });
}

export const inclinedFrictionInputSchema = commonParametersSchema.extend({
  angleDegrees: z.number().finite().min(0).max(60),
});

export type InclinedFrictionInput = z.infer<
  typeof inclinedFrictionInputSchema
>;

export type InclinedFrictionResult = {
  normalReaction: number;
  weight: number;
  downSlopeForce: number;
  maximumStaticFriction: number;
  staticFriction: number;
  kineticFriction: number;
  acceleration: number;
  state: 'static' | 'limiting' | 'sliding';
  frictionDirection: 'up-slope' | 'none';
};

const inclinedFrictionResultSchema = z.object({
  normalReaction: z.number().finite(),
  weight: z.number().finite(),
  downSlopeForce: z.number().finite(),
  maximumStaticFriction: z.number().finite(),
  staticFriction: z.number().finite(),
  kineticFriction: z.number().finite(),
  acceleration: z.number().finite(),
  state: z.enum(['static', 'limiting', 'sliding']),
  frictionDirection: z.enum(['up-slope', 'none']),
});

export function calculateInclinedFriction(
  input: InclinedFrictionInput,
): InclinedFrictionResult {
  const parameters = inclinedFrictionInputSchema.parse(input);
  const angle = (parameters.angleDegrees * Math.PI) / 180;
  const weight = parameters.mass * parameters.gravity;
  const normalReaction = weight * Math.cos(angle);
  const downSlopeForce = weight * Math.sin(angle);
  const maximumStaticFriction =
    parameters.staticCoefficient * normalReaction;
  const tolerance =
    Number.EPSILON * 16 * Math.max(1, downSlopeForce, maximumStaticFriction);
  const sliding = downSlopeForce > maximumStaticFriction + tolerance;
  const limiting =
    !sliding &&
    maximumStaticFriction > tolerance &&
    Math.abs(downSlopeForce - maximumStaticFriction) <= tolerance;
  const staticFriction = sliding
    ? 0
    : Math.min(downSlopeForce, maximumStaticFriction);
  const kineticFriction = sliding
    ? parameters.kineticCoefficient * normalReaction
    : 0;
  const acceleration = sliding
    ? parameters.gravity *
      (Math.sin(angle) - parameters.kineticCoefficient * Math.cos(angle))
    : 0;

  return inclinedFrictionResultSchema.parse({
    normalReaction,
    weight,
    downSlopeForce,
    maximumStaticFriction,
    staticFriction,
    kineticFriction,
    acceleration,
    state: sliding ? 'sliding' : limiting ? 'limiting' : 'static',
    frictionDirection: sliding || downSlopeForce > 0 ? 'up-slope' : 'none',
  });
}

export type FrictionGraphResult = {
  limitingForce: number;
  kineticForce: number;
  maximumAppliedForce: number;
};

export function calculateFrictionGraph(
  input: Omit<HorizontalFrictionInput, 'time'>,
): FrictionGraphResult {
  const result = calculateHorizontalFriction({ ...input, time: 0 });
  return {
    limitingForce: result.maximumStaticFriction,
    kineticForce: input.kineticCoefficient * result.normalReaction,
    maximumAppliedForce: Math.max(input.appliedForce, result.maximumStaticFriction, 1) * 1.2,
  };
}

export function calculateAngleOfRepose(staticCoefficient: number): number {
  const coefficient = coefficientSchema.parse(staticCoefficient);
  return (Math.atan(coefficient) * 180) / Math.PI;
}

export function calculateAngleOfFriction(staticCoefficient: number): number {
  return calculateAngleOfRepose(staticCoefficient);
}

const diagramTypeSchema = z.enum([
  'HORIZONTAL_FRICTION',
  'INCLINED_PLANE_FRICTION',
  'FRICTION_FORCE_GRAPH',
  'ANGLE_OF_REPOSE',
  'ANGLE_OF_FRICTION',
]);

export const frictionDiagramSpecificationSchema = z.object({
  type: diagramTypeSchema,
  title: z.string().min(1),
  objects: z.array(z.string()),
  forces: z.array(
    z.object({
      label: z.string().min(1),
      magnitude: z.number().finite().min(0),
      direction: z.string().min(1),
      unit: z.literal('N'),
    }),
  ),
  parameters: z.array(
    z.object({
      label: z.string().min(1),
      value: z.number().finite(),
      unit: z.string(),
    }),
  ),
  relationships: z.array(z.string()),
  explanation: z.string().min(1),
  equations: z.array(z.string()),
});

export type FrictionDiagramSpecification = z.infer<
  typeof frictionDiagramSpecificationSchema
>;

export function validateFrictionDiagramSpecification(
  specification: unknown,
): FrictionDiagramSpecification {
  return frictionDiagramSpecificationSchema.parse(specification);
}
