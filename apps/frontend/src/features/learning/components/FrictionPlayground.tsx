'use client';

import { useEffect, useMemo, useState } from 'react';
import {
  calculateAngleOfFriction,
  calculateAngleOfRepose,
  calculateFrictionGraph,
  calculateHorizontalFriction,
  calculateInclinedFriction,
  validateFrictionDiagramSpecification,
  type FrictionDiagramSpecification,
} from '../physics/friction';

type FrictionExperiment =
  | 'horizontal'
  | 'incline'
  | 'graph'
  | 'repose'
  | 'friction-angle';

const experiments: { id: FrictionExperiment; label: string }[] = [
  { id: 'horizontal', label: 'Horizontal surface' },
  { id: 'incline', label: 'Inclined plane' },
  { id: 'graph', label: 'Friction graph' },
  { id: 'repose', label: 'Angle of repose' },
  { id: 'friction-angle', label: 'Angle of friction' },
];

type RangeControlProps = {
  id: string;
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  unit: string;
  disabled?: boolean;
  onChange: (value: number) => void;
};

function RangeControl({
  id,
  label,
  value,
  min,
  max,
  step,
  unit,
  disabled = false,
  onChange,
}: RangeControlProps) {
  const decimals = step < 0.1 ? 2 : step < 1 ? 1 : 0;

  return (
    <div className="rounded-lg border bg-background/70 p-3">
      <div className="flex items-center justify-between gap-3">
        <label htmlFor={id} className="text-sm font-semibold">
          {label}
        </label>
        <output htmlFor={id} className="text-sm font-bold tabular-nums text-phy">
          {value.toFixed(decimals)} {unit}
        </output>
      </div>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        disabled={disabled}
        onChange={(event) => onChange(Number(event.currentTarget.value))}
        className="mt-3 h-2 w-full cursor-pointer accent-phy disabled:cursor-not-allowed disabled:opacity-50"
      />
      <div className="mt-1 flex justify-between text-[11px] text-muted-foreground">
        <span>
          {min} {unit}
        </span>
        <span>
          {max} {unit}
        </span>
      </div>
    </div>
  );
}

function format(value: number, digits = 2): string {
  return Number.isFinite(value) ? value.toFixed(digits) : '—';
}

function magnitudeScale(value: number, maximum: number, length = 88): number {
  if (value <= 0) return 0;
  return Math.max(14, (value / Math.max(maximum, 1)) * length);
}

function makeDiagramSpecification(
  experiment: FrictionExperiment,
  values: {
    mass: number;
    appliedForce: number;
    staticCoefficient: number;
    kineticCoefficient: number;
    gravity: number;
    angleDegrees: number;
    normalReaction: number;
    weight: number;
    staticFriction: number;
    kineticFriction: number;
    downSlopeForce: number;
    acceleration: number;
    frictionAngle: number;
    reposeAngle: number;
  },
): FrictionDiagramSpecification {
  const title =
    experiments.find((item) => item.id === experiment)?.label ??
    'Solid friction';
  const forces = [
    {
      label: 'Weight',
      magnitude: values.weight,
      direction: 'vertically downward',
      unit: 'N' as const,
    },
    {
      label: 'Normal reaction',
      magnitude: values.normalReaction,
      direction: 'perpendicular to the surface',
      unit: 'N' as const,
    },
    {
      label: 'Static friction',
      magnitude: values.staticFriction,
      direction: 'opposes impending relative motion',
      unit: 'N' as const,
    },
    {
      label: 'Kinetic friction',
      magnitude: values.kineticFriction,
      direction: 'opposes relative sliding',
      unit: 'N' as const,
    },
  ];
  const diagramTypes: Record<FrictionExperiment, FrictionDiagramSpecification['type']> = {
    horizontal: 'HORIZONTAL_FRICTION',
    incline: 'INCLINED_PLANE_FRICTION',
    graph: 'FRICTION_FORCE_GRAPH',
    repose: 'ANGLE_OF_REPOSE',
    'friction-angle': 'ANGLE_OF_FRICTION',
  };
  const explanations: Record<FrictionExperiment, string> = {
    horizontal:
      'Static friction adjusts to balance the applied force until its limiting value is exceeded. Kinetic friction acts during sliding.',
    incline:
      'The weight resolves into a down-slope component and a component perpendicular to the plane. Friction opposes the tendency to slide.',
    graph:
      'Friction matches the applied force in the static region, reaches limiting friction, then changes to kinetic friction during sliding.',
    repose:
      'At the angle of repose, the down-slope component of weight equals limiting friction.',
    'friction-angle':
      'At limiting equilibrium, the resultant contact force is the vector sum of normal reaction and limiting friction.',
  };
  const equations: Record<FrictionExperiment, string[]> = {
    horizontal: [
      'N = mg',
      '0 ≤ fₛ ≤ μₛN',
      'fₖ = μₖN',
      'a = (F − fₖ) / m while sliding',
    ],
    incline: [
      'N = mg cos θ',
      'F₉ = mg sin θ',
      'fₛ ≤ μₛN',
      'a = g(sin θ − μₖ cos θ) while sliding down',
    ],
    graph: ['fₛ = min(F, μₛN)', 'fₗᵢₘ = μₛN', 'fₖ = μₖN'],
    repose: ['mg sin θ = μₛmg cos θ', 'μₛ = tan θ', 'θᵣ = tan⁻¹(μₛ)'],
    'friction-angle': ['tan α = fₗᵢₘ / N', 'μₛ = tan α', 'α = tan⁻¹(μₛ)'],
  };

  return validateFrictionDiagramSpecification({
    type: diagramTypes[experiment],
    title,
    objects:
      experiment === 'graph'
        ? ['Applied-force axis', 'Friction-force axis', 'Limiting-friction marker']
        : ['Block', 'Contact surface'],
    forces,
    parameters: [
      { label: 'Mass', value: values.mass, unit: 'kg' },
      { label: 'Applied force', value: values.appliedForce, unit: 'N' },
      { label: 'Static coefficient', value: values.staticCoefficient, unit: '' },
      { label: 'Kinetic coefficient', value: values.kineticCoefficient, unit: '' },
      { label: 'Gravity', value: values.gravity, unit: 'm/s²' },
      { label: 'Inclination', value: values.angleDegrees, unit: '°' },
      { label: 'Down-slope force', value: values.downSlopeForce, unit: 'N' },
      { label: 'Acceleration', value: values.acceleration, unit: 'm/s²' },
      { label: 'Angle of friction', value: values.frictionAngle, unit: '°' },
      { label: 'Angle of repose', value: values.reposeAngle, unit: '°' },
    ],
    relationships: [
      'Static friction opposes impending relative motion.',
      'Kinetic friction opposes relative sliding.',
      'Friction acts parallel to the contact surface.',
    ],
    explanation: explanations[experiment],
    equations: equations[experiment],
  });
}

export function FrictionPlayground({
  onSimulationContextChange,
}: {
  onSimulationContextChange?: (context: string) => void;
}) {
  const [experiment, setExperiment] = useState<FrictionExperiment>('horizontal');
  const [mass, setMass] = useState(10);
  const [appliedForce, setAppliedForce] = useState(20);
  const [staticCoefficient, setStaticCoefficient] = useState(0.5);
  const [kineticCoefficient, setKineticCoefficient] = useState(0.3);
  const [gravity, setGravity] = useState(10);
  const [angleDegrees, setAngleDegrees] = useState(30);
  const [simulationTime, setSimulationTime] = useState(0);

  const horizontal = useMemo(
    () =>
      calculateHorizontalFriction({
        mass,
        appliedForce,
        staticCoefficient,
        kineticCoefficient,
        gravity,
        time: simulationTime,
      }),
    [
      mass,
      appliedForce,
      staticCoefficient,
      kineticCoefficient,
      gravity,
      simulationTime,
    ],
  );
  const inclined = useMemo(
    () =>
      calculateInclinedFriction({
        mass,
        angleDegrees,
        staticCoefficient,
        kineticCoefficient,
        gravity,
      }),
    [mass, angleDegrees, staticCoefficient, kineticCoefficient, gravity],
  );
  const graph = useMemo(
    () =>
      calculateFrictionGraph({
        mass,
        appliedForce,
        staticCoefficient,
        kineticCoefficient,
        gravity,
      }),
    [mass, appliedForce, staticCoefficient, kineticCoefficient, gravity],
  );
  const reposeAngle = calculateAngleOfRepose(staticCoefficient);
  const frictionAngle = calculateAngleOfFriction(staticCoefficient);
  const shownNormal =
    experiment === 'incline' || experiment === 'repose'
      ? inclined.normalReaction
      : horizontal.normalReaction;
  const shownWeight = horizontal.weight;
  const shownStaticFriction =
    experiment === 'incline' || experiment === 'repose'
      ? inclined.staticFriction
      : horizontal.staticFriction;
  const shownKineticFriction =
    experiment === 'incline' || experiment === 'repose'
      ? inclined.kineticFriction
      : horizontal.kineticFriction;
  const specification = useMemo(
    () =>
      makeDiagramSpecification(experiment, {
        mass,
        appliedForce,
        staticCoefficient,
        kineticCoefficient,
        gravity,
        angleDegrees,
        normalReaction: shownNormal,
        weight: shownWeight,
        staticFriction: shownStaticFriction,
        kineticFriction: shownKineticFriction,
        downSlopeForce: inclined.downSlopeForce,
        acceleration:
          experiment === 'incline' || experiment === 'repose'
            ? inclined.acceleration
            : horizontal.acceleration,
        frictionAngle,
        reposeAngle,
      }),
    [
      experiment,
      mass,
      appliedForce,
      staticCoefficient,
      kineticCoefficient,
      gravity,
      angleDegrees,
      shownNormal,
      shownWeight,
      shownStaticFriction,
      shownKineticFriction,
      inclined.downSlopeForce,
      inclined.acceleration,
      horizontal.acceleration,
      frictionAngle,
      reposeAngle,
    ],
  );
  const simulationContext = useMemo(
    () =>
      [
        `Experiment: ${specification.title}.`,
        `Inputs: mass ${mass} kg, applied force ${appliedForce} N, static coefficient ${staticCoefficient}, kinetic coefficient ${kineticCoefficient}, gravity ${gravity} m/s², incline ${angleDegrees}°.`,
        `Horizontal result: state ${horizontal.state}; normal reaction ${format(horizontal.normalReaction)} N; limiting static friction ${format(horizontal.maximumStaticFriction)} N; actual friction ${format(horizontal.friction)} N; acceleration ${format(horizontal.acceleration)} m/s²; velocity ${format(horizontal.velocity)} m/s; displacement ${format(horizontal.displacement)} m.`,
        `Incline result: state ${inclined.state}; normal reaction ${format(inclined.normalReaction)} N; down-slope weight component ${format(inclined.downSlopeForce)} N; limiting friction ${format(inclined.maximumStaticFriction)} N; actual static friction ${format(inclined.staticFriction)} N; kinetic friction ${format(inclined.kineticFriction)} N; acceleration ${format(inclined.acceleration)} m/s².`,
        `Angle of repose ${format(reposeAngle)}° and angle of friction ${format(frictionAngle)}° for μs = ${staticCoefficient}.`,
        `Graph thresholds: limiting friction ${format(graph.limitingForce)} N and kinetic friction ${format(graph.kineticForce)} N.`,
        `Diagram directions: horizontal friction points left against the rightward applied force; incline friction points ${inclined.frictionDirection} when opposing the down-slope tendency.`,
        `Validated diagram forces: ${specification.forces.map((force) => `${force.label} ${format(force.magnitude)} N ${force.direction}`).join('; ')}.`,
        'Use these deterministic values as the calculation source; explain the equations rather than replacing or inventing numerical results. The model assumes dry friction and no other applied forces on the inclined plane.',
      ].join('\n'),
    [
      specification,
      mass,
      appliedForce,
      staticCoefficient,
      kineticCoefficient,
      gravity,
      angleDegrees,
      horizontal,
      inclined,
      reposeAngle,
      frictionAngle,
      graph,
    ],
  );

  useEffect(() => {
    onSimulationContextChange?.(simulationContext);
  }, [onSimulationContextChange, simulationContext]);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="font-semibold">Solid friction playground</h3>
          <p className="mt-1 max-w-2xl text-xs leading-5 text-muted-foreground">
            Explore how contact forces change as the applied force or incline changes.
            Calculations use the ideal dry-friction model.
          </p>
        </div>
        <span className="rounded-full border border-phy/20 bg-phy/5 px-3 py-1.5 text-xs font-semibold text-phy">
          NEB Grade 11 · MEC / MECEE-BL mechanics
        </span>
      </div>

      <div
        role="tablist"
        aria-label="Friction experiments"
        className="grid grid-cols-2 gap-2 sm:grid-cols-3 xl:grid-cols-5"
      >
        {experiments.map((item) => (
          <button
            key={item.id}
            id={`friction-tab-${item.id}`}
            type="button"
            role="tab"
            aria-selected={experiment === item.id}
            aria-controls="friction-experiment-panel"
            onClick={() => setExperiment(item.id)}
            className={`min-h-11 rounded-md border px-3 py-2 text-left text-xs font-semibold transition-colors ${
              experiment === item.id
                ? 'border-phy bg-phy/10 text-phy'
                : 'bg-background/70 text-muted-foreground hover:bg-muted'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      <div
        id="friction-experiment-panel"
        role="tabpanel"
        aria-labelledby={`friction-tab-${experiment}`}
        className="grid gap-4 xl:grid-cols-[minmax(0,1.45fr)_minmax(18rem,0.8fr)]"
      >
        <div className="min-w-0 rounded-xl border bg-gradient-to-br from-phy/5 via-background to-amber-500/5 p-3 sm:p-5">
          {experiment === 'horizontal' && (
            <HorizontalDiagram
              result={horizontal}
              appliedForce={appliedForce}
              simulationTime={simulationTime}
            />
          )}
          {(experiment === 'incline' || experiment === 'repose') && (
            <InclinedDiagram
              angleDegrees={angleDegrees}
              result={inclined}
              title={specification.title}
            />
          )}
          {experiment === 'graph' && (
            <FrictionGraph
              appliedForce={appliedForce}
              friction={horizontal.friction}
              graph={graph}
            />
          )}
          {experiment === 'friction-angle' && (
            <FrictionAngleDiagram
              normalReaction={horizontal.normalReaction}
              limitingFriction={
                staticCoefficient * horizontal.normalReaction
              }
              angleDegrees={frictionAngle}
            />
          )}
          <div className="mt-4 rounded-lg border bg-background/70 p-3">
            <p className="text-sm font-semibold">{specification.title}</p>
            <p className="mt-1 text-xs leading-5 text-muted-foreground">
              {specification.explanation}
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              {specification.equations.map((equation) => (
                <span
                  key={equation}
                  className="rounded bg-phy/5 px-2 py-1 font-mono text-[11px] font-semibold text-phy"
                >
                  {equation}
                </span>
              ))}
            </div>
          </div>
        </div>

        <aside className="space-y-3" aria-label="Simulation controls">
          <RangeControl
            id="friction-mass"
            label="Block mass"
            value={mass}
            min={1}
            max={50}
            step={1}
            unit="kg"
            onChange={setMass}
          />
          <RangeControl
            id="friction-static-coefficient"
            label="Static coefficient μₛ"
            value={staticCoefficient}
            min={0}
            max={1}
            step={0.01}
            unit=""
            onChange={setStaticCoefficient}
          />
          <RangeControl
            id="friction-kinetic-coefficient"
            label="Kinetic coefficient μₖ"
            value={kineticCoefficient}
            min={0}
            max={1}
            step={0.01}
            unit=""
            onChange={setKineticCoefficient}
          />
          <RangeControl
            id="friction-gravity"
            label="Gravitational acceleration"
            value={gravity}
            min={1}
            max={20}
            step={0.1}
            unit="m/s²"
            onChange={setGravity}
          />
          {(experiment === 'horizontal' || experiment === 'graph') && (
            <RangeControl
              id="friction-applied-force"
              label="Applied force"
              value={appliedForce}
              min={0}
              max={200}
              step={1}
              unit="N"
              onChange={setAppliedForce}
            />
          )}
          {(experiment === 'incline' || experiment === 'repose') && (
            <>
              <RangeControl
                id="friction-incline-angle"
                label="Inclination angle θ"
                value={angleDegrees}
                min={0}
                max={60}
                step={0.001}
                unit="°"
                onChange={setAngleDegrees}
              />
              {experiment === 'repose' && (
                <button
                  type="button"
                  className="w-full rounded-md border bg-background px-3 py-2 text-xs font-semibold hover:bg-muted"
                  onClick={() => setAngleDegrees(reposeAngle)}
                >
                  Set angle to repose ({format(reposeAngle, 2)}°)
                </button>
              )}
            </>
          )}
          {experiment === 'horizontal' && (
            <RangeControl
              id="friction-simulation-time"
              label="Simulation time"
              value={simulationTime}
              min={0}
              max={2}
              step={0.1}
              unit="s"
              disabled={horizontal.state !== 'sliding'}
              onChange={setSimulationTime}
            />
          )}
          <ResultPanel
            experiment={experiment}
            mass={mass}
            appliedForce={appliedForce}
            angleDegrees={angleDegrees}
            staticCoefficient={staticCoefficient}
            frictionAngle={frictionAngle}
            reposeAngle={reposeAngle}
            horizontal={horizontal}
            inclined={inclined}
            graph={graph}
          />
        </aside>
      </div>

      <p className="text-xs leading-5 text-muted-foreground">
        Vectors are labeled with calculated magnitudes; arrow lengths are schematic.
        For the inclined-plane model, the block is released from rest with no other
        applied force. Angle of repose equals angle of friction under limiting
        equilibrium for the same pair of surfaces.
      </p>
    </div>
  );
}

function ResultPanel({
  experiment,
  mass,
  appliedForce,
  angleDegrees,
  staticCoefficient,
  frictionAngle,
  reposeAngle,
  horizontal,
  inclined,
  graph,
}: {
  experiment: FrictionExperiment;
  mass: number;
  appliedForce: number;
  angleDegrees: number;
  staticCoefficient: number;
  frictionAngle: number;
  reposeAngle: number;
  horizontal: ReturnType<typeof calculateHorizontalFriction>;
  inclined: ReturnType<typeof calculateInclinedFriction>;
  graph: ReturnType<typeof calculateFrictionGraph>;
}) {
  const isInclined = experiment === 'incline' || experiment === 'repose';
  const activeState =
    experiment === 'friction-angle'
      ? 'limiting'
      : isInclined
        ? inclined.state
        : horizontal.state;
  const statusLabel =
    activeState === 'sliding'
      ? 'Sliding'
      : activeState === 'limiting'
        ? 'At limiting equilibrium'
        : 'At rest';
  const metrics =
    experiment === 'horizontal'
      ? [
          ['Normal reaction', `${format(horizontal.normalReaction)} N`],
          ['Maximum static friction', `${format(horizontal.maximumStaticFriction)} N`],
          ['Actual friction', `${format(horizontal.friction)} N`],
          ['Acceleration', `${format(horizontal.acceleration)} m/s²`],
          ['Velocity', `${format(horizontal.velocity)} m/s`],
          ['Displacement', `${format(horizontal.displacement)} m`],
        ]
      : experiment === 'incline'
        ? [
            ['Normal reaction', `${format(inclined.normalReaction)} N`],
            ['Down-slope weight', `${format(inclined.downSlopeForce)} N`],
            ['Maximum static friction', `${format(inclined.maximumStaticFriction)} N`],
            [
              activeState === 'sliding' ? 'Kinetic friction' : 'Static friction',
              `${format(activeState === 'sliding' ? inclined.kineticFriction : inclined.staticFriction)} N`,
            ],
            ['Acceleration down slope', `${format(inclined.acceleration)} m/s²`],
            ['Friction direction', inclined.frictionDirection],
          ]
          : experiment === 'graph'
            ? [
                ['Applied force', `${format(appliedForce)} N`],
                ['Current friction', `${format(horizontal.friction)} N`],
                ['Limiting friction', `${format(graph.limitingForce)} N`],
                ['Kinetic friction', `${format(graph.kineticForce)} N`],
                ['Motion state', statusLabel],
              ]
            : experiment === 'repose'
              ? [
                  ['Current angle', `${format(angleDegrees, 1)}°`],
                  ['Angle of repose', `${format(reposeAngle)}°`],
                  ['Normal reaction', `${format(inclined.normalReaction)} N`],
                  ['Down-slope weight', `${format(inclined.downSlopeForce)} N`],
                  ['Maximum static friction', `${format(inclined.maximumStaticFriction)} N`],
                  ['Motion state', statusLabel],
                ]
              : [
                  ['Angle of friction α', `${format(frictionAngle)}°`],
                  ['Coefficient μₛ', format(staticCoefficient, 2)],
                  ['Normal reaction', `${format(horizontal.normalReaction)} N`],
                  [
                    'Limiting friction',
                    `${format(staticCoefficient * horizontal.normalReaction)} N`,
                  ],
                  ['Motion state', 'Limiting equilibrium'],
                ];

  return (
    <section
      className="rounded-lg border bg-background/70 p-3"
      aria-live="polite"
      aria-label="Calculated friction results"
    >
      <div className="mb-3 flex items-center justify-between gap-2">
        <h4 className="text-sm font-semibold">Calculated results</h4>
        <span
          className={`rounded-full px-2 py-1 text-[11px] font-semibold ${
            activeState === 'sliding'
              ? 'bg-amber-500/10 text-amber-700'
              : activeState === 'limiting'
                ? 'bg-orange-500/10 text-orange-700'
                : 'bg-emerald-500/10 text-emerald-700'
          }`}
        >
          {statusLabel}
        </span>
      </div>
      <dl className="grid grid-cols-2 gap-2">
        {metrics.map(([label, value]) => (
          <div key={label} className="rounded-md bg-muted/40 p-2">
            <dt className="text-[11px] text-muted-foreground">{label}</dt>
            <dd className="mt-1 text-sm font-bold tabular-nums">{value}</dd>
          </div>
        ))}
        {experiment !== 'horizontal' && experiment !== 'graph' && (
          <div className="rounded-md bg-muted/40 p-2">
            <dt className="text-[11px] text-muted-foreground">Block mass</dt>
            <dd className="mt-1 text-sm font-bold tabular-nums">{mass} kg</dd>
          </div>
        )}
      </dl>
    </section>
  );
}

function Arrow({
  x1,
  y1,
  x2,
  y2,
  label,
  labelX,
  labelY,
  dashed = false,
}: {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  label: string;
  labelX: number;
  labelY: number;
  dashed?: boolean;
}) {
  if (x1 === x2 && y1 === y2) return null;

  return (
    <g>
      <path
        d={`M${x1} ${y1}L${x2} ${y2}`}
        fill="none"
        stroke="currentColor"
        strokeDasharray={dashed ? '5 5' : undefined}
        strokeWidth={dashed ? 2 : 3}
        markerEnd="url(#friction-arrow)"
      />
      <text
        x={labelX}
        y={labelY}
        fill="currentColor"
        fontSize="13"
        fontWeight="700"
      >
        {label}
      </text>
    </g>
  );
}

function HorizontalDiagram({
  result,
  appliedForce,
  simulationTime,
}: {
  result: ReturnType<typeof calculateHorizontalFriction>;
  appliedForce: number;
  simulationTime: number;
}) {
  const offset = Math.min(result.displacement * 5, 150);
  const x = 205 + offset;
  const center = x + 55;
  const horizontalScale = Math.max(appliedForce, result.friction, 1);
  const verticalScale = Math.max(result.weight, result.normalReaction, 1);
  const normalLength = magnitudeScale(result.normalReaction, verticalScale, 82);
  const weightLength = magnitudeScale(result.weight, verticalScale, 82);
  const appliedLength = magnitudeScale(appliedForce, horizontalScale, 88);
  const frictionLength = magnitudeScale(result.friction, horizontalScale, 88);

  return (
    <svg
      viewBox="0 0 640 350"
      role="img"
      aria-labelledby="horizontal-friction-title horizontal-friction-description"
      className="w-full text-phy"
    >
      <title id="horizontal-friction-title">Horizontal surface free-body diagram</title>
      <desc id="horizontal-friction-description">
        The block moves only after the applied force exceeds limiting static friction.
        Normal reaction and weight are vertical, while applied force and friction are
        horizontal and opposite.
      </desc>
      <defs>
        <marker
          id="friction-arrow"
          markerWidth="9"
          markerHeight="9"
          refX="8"
          refY="3"
          orient="auto"
        >
          <path d="M0 0v6l8-3z" fill="currentColor" />
        </marker>
      </defs>
      <path d="M70 270H585" stroke="currentColor" strokeWidth="4" />
      <path
        d="M82 280l-8 12m48-12-8 12m48-12-8 12m48-12-8 12m48-12-8 12m48-12-8 12m48-12-8 12m48-12-8 12m48-12-8 12m48-12-8 12"
        stroke="currentColor"
        strokeOpacity=".35"
        strokeWidth="2"
      />
      <rect
        x={x}
        y="190"
        width="110"
        height="76"
        rx="10"
        fill="currentColor"
        fillOpacity=".12"
        stroke="currentColor"
        strokeWidth="2"
      />
      <text
        x={center}
        y="232"
        textAnchor="middle"
        fill="currentColor"
        fontSize="18"
        fontWeight="700"
      >
        m
      </text>
      {normalLength > 0 && (
        <Arrow
          x1={center}
          y1={190}
          x2={center}
          y2={190 - normalLength}
          label={`N = ${format(result.normalReaction)} N`}
          labelX={center + 9}
          labelY={190 - normalLength + 3}
        />
      )}
      {weightLength > 0 && (
        <Arrow
          x1={center}
          y1={266}
          x2={center}
          y2={266 + weightLength}
          label={`mg = ${format(result.weight)} N`}
          labelX={center + 9}
          labelY={Math.min(339, 266 + weightLength)}
        />
      )}
      {appliedLength > 0 && (
        <Arrow
          x1={x + 110}
          y1={220}
          x2={x + 110 + appliedLength}
          y2={220}
          label={`F = ${format(appliedForce, 0)} N`}
          labelX={x + 111}
          labelY={208}
        />
      )}
      {frictionLength > 0 && (
        <Arrow
          x1={x}
          y1={238}
          x2={x - frictionLength}
          y2={238}
          label={`${result.state === 'sliding' ? 'fₖ' : 'fₛ'} = ${format(result.friction)} N`}
          labelX={Math.max(73, x - frictionLength - 82)}
          labelY={256}
        />
      )}
      <text x="78" y="322" fill="currentColor" fontSize="12">
        {result.state === 'sliding'
          ? `Sliding · x = ${format(result.displacement)} m after ${format(simulationTime)} s`
          : result.state === 'limiting'
            ? 'At limiting equilibrium · motion begins only if force increases'
            : 'At rest · static friction balances the applied force'}
      </text>
    </svg>
  );
}

function InclinedDiagram({
  angleDegrees,
  result,
  title,
}: {
  angleDegrees: number;
  result: ReturnType<typeof calculateInclinedFriction>;
  title: string;
}) {
  const radians = (angleDegrees * Math.PI) / 180;
  const startX = 105;
  const startY = 292;
  const planeLength = 270;
  const endX = startX + planeLength * Math.cos(radians);
  const endY = startY - planeLength * Math.sin(radians);
  const surfaceX = startX + planeLength * 0.55 * Math.cos(radians);
  const surfaceY = startY - planeLength * 0.55 * Math.sin(radians);
  const centerX = surfaceX - 24 * Math.sin(radians);
  const centerY = surfaceY - 24 * Math.cos(radians);
  const scale = magnitudeScale(
    Math.max(
      result.weight,
      result.normalReaction,
      result.downSlopeForce,
      result.maximumStaticFriction,
    ),
    Math.max(result.weight, 1),
    86,
  );
  const normalLength =
    result.normalReaction > 0
      ? Math.max(14, (result.normalReaction / Math.max(result.weight, 1)) * scale)
      : 0;
  const downLength =
    result.downSlopeForce > 0
      ? Math.max(14, (result.downSlopeForce / Math.max(result.weight, 1)) * scale)
      : 0;
  const frictionValue =
    result.state === 'sliding' ? result.kineticFriction : result.staticFriction;
  const frictionLength =
    frictionValue > 0
      ? Math.max(14, (frictionValue / Math.max(result.weight, 1)) * scale)
      : 0;
  const arcX = startX + 42 * Math.cos(radians);
  const arcY = startY - 42 * Math.sin(radians);

  return (
    <svg
      viewBox="0 0 640 350"
      role="img"
      aria-labelledby="inclined-friction-title inclined-friction-description"
      className="w-full text-phy"
    >
      <title id="inclined-friction-title">{title} force diagram</title>
      <desc id="inclined-friction-description">
        The block rests or slides on an incline. Weight acts vertically downward;
        normal reaction is perpendicular to the plane; friction acts up the plane
        against the tendency to slide down.
      </desc>
      <defs>
        <marker
          id="friction-arrow"
          markerWidth="9"
          markerHeight="9"
          refX="8"
          refY="3"
          orient="auto"
        >
          <path d="M0 0v6l8-3z" fill="currentColor" />
        </marker>
      </defs>
      <path
        d={`M${startX} ${startY}L${endX} ${endY}`}
        stroke="currentColor"
        strokeWidth="5"
      />
      <path
        d={`M${startX} ${startY}L${startX + 58} ${startY}M${startX + 42} ${startY}A42 42 0 0 0 ${arcX} ${arcY}`}
        fill="none"
        stroke="currentColor"
        strokeOpacity=".45"
        strokeWidth="2"
      />
      <text x={startX + 49} y={startY - 8} fill="currentColor" fontSize="13" fontWeight="700">
        θ = {format(angleDegrees, 1)}°
      </text>
      <g transform={`translate(${surfaceX} ${surfaceY}) rotate(${-angleDegrees})`}>
        <rect
          x="-40"
          y="-48"
          width="80"
          height="48"
          rx="8"
          fill="currentColor"
          fillOpacity=".12"
          stroke="currentColor"
          strokeWidth="2"
        />
        <text
          x="0"
          y="-19"
          textAnchor="middle"
          fill="currentColor"
          fontSize="15"
          fontWeight="700"
        >
          m
        </text>
      </g>
      <Arrow
        x1={centerX}
        y1={centerY}
        x2={centerX}
        y2={centerY + 82}
        label={`mg = ${format(result.weight)} N`}
        labelX={centerX + 9}
        labelY={centerY + 78}
      />
      {normalLength > 0 && (
        <Arrow
          x1={centerX}
          y1={centerY}
          x2={centerX - normalLength * Math.sin(radians)}
          y2={centerY - normalLength * Math.cos(radians)}
          label={`N = ${format(result.normalReaction)} N`}
          labelX={centerX - normalLength * Math.sin(radians) - 74}
          labelY={centerY - normalLength * Math.cos(radians) - 5}
        />
      )}
      {downLength > 0 && (
        <Arrow
          x1={centerX}
          y1={centerY}
          x2={centerX - downLength * Math.cos(radians)}
          y2={centerY + downLength * Math.sin(radians)}
          label={`mg sin θ = ${format(result.downSlopeForce)} N`}
          labelX={75}
          labelY={330}
          dashed
        />
      )}
      {frictionLength > 0 && (
        <Arrow
          x1={centerX}
          y1={centerY}
          x2={centerX + frictionLength * Math.cos(radians)}
          y2={centerY - frictionLength * Math.sin(radians)}
          label={`${result.state === 'sliding' ? 'fₖ' : 'fₛ'} = ${format(frictionValue)} N`}
          labelX={centerX + 28}
          labelY={centerY - frictionLength * Math.sin(radians) - 9}
        />
      )}
      {normalLength > 0 && (
        <Arrow
          x1={centerX}
          y1={centerY}
          x2={centerX + normalLength * Math.sin(radians)}
          y2={centerY + normalLength * Math.cos(radians)}
          label={`mg cos θ = ${format(result.normalReaction)} N`}
          labelX={centerX + 8}
          labelY={centerY + normalLength * Math.cos(radians) + 18}
          dashed
        />
      )}
      {result.state === 'sliding' && (
        <text x="350" y="322" fill="currentColor" fontSize="12" fontWeight="700">
          Sliding down plane · a = {format(result.acceleration)} m/s²
        </text>
      )}
    </svg>
  );
}

function FrictionGraph({
  appliedForce,
  friction,
  graph,
}: {
  appliedForce: number;
  friction: number;
  graph: ReturnType<typeof calculateFrictionGraph>;
}) {
  const plot = { left: 70, right: 590, top: 28, bottom: 270 };
  const yMax = Math.max(graph.limitingForce, graph.kineticForce, friction, 1) * 1.2;
  const toX = (value: number) =>
    plot.left + (value / graph.maximumAppliedForce) * (plot.right - plot.left);
  const toY = (value: number) =>
    plot.bottom - (value / yMax) * (plot.bottom - plot.top);
  const limitX = toX(graph.limitingForce);
  const limitY = toY(graph.limitingForce);
  const kineticY = toY(graph.kineticForce);

  return (
    <svg
      viewBox="0 0 640 340"
      role="img"
      aria-labelledby="friction-graph-title friction-graph-description"
      className="w-full text-phy"
    >
      <title id="friction-graph-title">Applied force versus friction force</title>
      <desc id="friction-graph-description">
        Friction rises with applied force until limiting static friction, then drops
        to the kinetic friction value while the block slides.
      </desc>
      <path
        d={`M${plot.left} ${plot.bottom}H${plot.right}M${plot.left} ${plot.bottom}V${plot.top}`}
        fill="none"
        stroke="currentColor"
        strokeOpacity=".5"
        strokeWidth="2"
      />
      <path
        d={`M${plot.left} ${plot.bottom}L${limitX} ${limitY}L${limitX} ${kineticY}L${plot.right} ${kineticY}`}
        fill="none"
        stroke="currentColor"
        strokeWidth="4"
      />
      <path
        d={`M${limitX} ${plot.top}V${plot.bottom}`}
        stroke="currentColor"
        strokeDasharray="5 6"
        strokeOpacity=".4"
        strokeWidth="1.5"
      />
      <circle
        cx={toX(appliedForce)}
        cy={toY(friction)}
        r="7"
        fill="currentColor"
      />
      <text x={plot.left + 5} y={plot.bottom + 27} fill="currentColor" fontSize="12">
        Applied force (N)
      </text>
      <text x={plot.left - 4} y={plot.top - 8} fill="currentColor" fontSize="12">
        Friction (N)
      </text>
      <text
        x={Math.min(limitX + 7, plot.right - 130)}
        y={plot.top + 17}
        fill="currentColor"
        fontSize="12"
        fontWeight="700"
      >
        Limiting = {format(graph.limitingForce)} N
      </text>
      <text x={plot.left + 12} y={plot.top + 32} fill="currentColor" fontSize="11">
        Static friction
      </text>
      <text x={plot.right - 115} y={kineticY - 9} fill="currentColor" fontSize="11">
        Kinetic = {format(graph.kineticForce)} N
      </text>
      <text x={plot.right - 122} y={plot.bottom - 10} fill="currentColor" fontSize="11">
        Current applied force
      </text>
      <text x={plot.left} y={plot.bottom + 46} fill="currentColor" fontSize="11">
        0
      </text>
      <text
        x={plot.right - 40}
        y={plot.bottom + 46}
        fill="currentColor"
        fontSize="11"
      >
        {format(graph.maximumAppliedForce, 0)}
      </text>
    </svg>
  );
}

function FrictionAngleDiagram({
  normalReaction,
  limitingFriction,
  angleDegrees,
}: {
  normalReaction: number;
  limitingFriction: number;
  angleDegrees: number;
}) {
  const origin = { x: 255, y: 255 };
  const scale = 110 / Math.max(normalReaction, limitingFriction, 1);
  const normalLength = normalReaction * scale;
  const frictionLength = limitingFriction * scale;
  const resultantX = origin.x + frictionLength;
  const resultantY = origin.y - normalLength;
  const arcRadians = ((90 - angleDegrees) * Math.PI) / 180;
  const arcX = origin.x + 55 * Math.cos(arcRadians);
  const arcY = origin.y - 55 * Math.sin(arcRadians);

  return (
    <svg
      viewBox="0 0 640 340"
      role="img"
      aria-labelledby="friction-angle-title friction-angle-description"
      className="w-full text-phy"
    >
      <title id="friction-angle-title">Angle of friction force diagram</title>
      <desc id="friction-angle-description">
        At limiting equilibrium, normal reaction and limiting friction are
        perpendicular. Their resultant makes angle alpha with the normal, where
        tan alpha equals the coefficient of friction.
      </desc>
      <defs>
        <marker
          id="friction-arrow"
          markerWidth="9"
          markerHeight="9"
          refX="8"
          refY="3"
          orient="auto"
        >
          <path d="M0 0v6l8-3z" fill="currentColor" />
        </marker>
      </defs>
      <path
        d={`M${origin.x} ${origin.y}H${origin.x + 160}M${origin.x} ${origin.y}V${origin.y - 160}`}
        stroke="currentColor"
        strokeOpacity=".25"
        strokeWidth="2"
      />
      <Arrow
        x1={origin.x}
        y1={origin.y}
        x2={origin.x}
        y2={origin.y - normalLength}
        label={`N = ${format(normalReaction)} N`}
        labelX={origin.x - 86}
        labelY={origin.y - normalLength - 8}
      />
      <Arrow
        x1={origin.x}
        y1={origin.y}
        x2={origin.x + frictionLength}
        y2={origin.y}
        label={`fₗᵢₘ = ${format(limitingFriction)} N`}
        labelX={origin.x + frictionLength + 6}
        labelY={origin.y + 20}
      />
      <Arrow
        x1={origin.x}
        y1={origin.y}
        x2={resultantX}
        y2={resultantY}
        label="R"
        labelX={resultantX + 4}
        labelY={resultantY - 5}
      />
      <path
        d={`M${origin.x} ${origin.y - 55}A55 55 0 0 1 ${arcX} ${arcY}`}
        fill="none"
        stroke="currentColor"
        strokeOpacity=".55"
        strokeWidth="2"
      />
      <text x={origin.x + 13} y={origin.y - 50} fill="currentColor" fontSize="14" fontWeight="700">
        α = {format(angleDegrees)}°
      </text>
      <text x={origin.x + 10} y={origin.y + 46} fill="currentColor" fontSize="12">
        Resultant contact force
      </text>
    </svg>
  );
}
