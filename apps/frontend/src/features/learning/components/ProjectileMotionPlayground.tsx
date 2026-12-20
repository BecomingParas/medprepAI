'use client';

import { useMemo, useState } from 'react';
import {
  calculateProjectileMotion,
  projectileStateAtTime,
  type ProjectileParameters,
} from '../physics/projectile-motion';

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
  const decimals = step < 1 ? 1 : 0;

  return (
    <div className="rounded-lg border bg-background/70 p-4">
      <div className="flex items-center justify-between gap-3">
        <label htmlFor={id} className="text-sm font-semibold">
          {label}
        </label>
        <output htmlFor={id} className="text-sm font-bold text-phy">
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
        className="mt-4 h-2 w-full cursor-pointer accent-phy disabled:cursor-not-allowed disabled:opacity-50"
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

export function ProjectileMotionPlayground() {
  const [initialSpeed, setInitialSpeed] = useState(20);
  const [angleDegrees, setAngleDegrees] = useState(45);
  const [gravity, setGravity] = useState(9.8);
  const [initialHeight, setInitialHeight] = useState(0);
  const [selectedTime, setSelectedTime] = useState(0);

  const parameters: ProjectileParameters = {
    initialSpeed,
    angleDegrees,
    gravity,
    initialHeight,
  };
  const motion = useMemo(
    () => calculateProjectileMotion(parameters),
    [initialSpeed, angleDegrees, gravity, initialHeight],
  );
  const time = Math.min(selectedTime, motion.timeOfFlight);
  const state = useMemo(
    () => projectileStateAtTime(parameters, time),
    [initialSpeed, angleDegrees, gravity, initialHeight, time],
  );

  const plot = { left: 58, right: 600, top: 24, bottom: 294 };
  const plotWidth = plot.right - plot.left;
  const plotHeight = plot.bottom - plot.top;
  const xMax = Math.max(motion.horizontalRange, 1);
  const yMax = Math.max(motion.maximumHeight, initialHeight, 1);
  const toX = (x: number) => plot.left + (x / xMax) * plotWidth;
  const toY = (y: number) => plot.bottom - (y / yMax) * plotHeight;
  const trajectory = Array.from({ length: 61 }, (_, index) => {
    const sampleTime = (motion.timeOfFlight * index) / 60;
    return projectileStateAtTime(parameters, sampleTime);
  });
  const trajectoryPath = trajectory
    .map(
      (point, index) =>
        `${index === 0 ? 'M' : 'L'}${toX(point.x).toFixed(2)},${toY(point.y).toFixed(2)}`,
    )
    .join(' ');
  const apex = projectileStateAtTime(parameters, motion.timeToApex);
  const startX = toX(0);
  const startY = toY(initialHeight);
  const vectorScale = Math.min(2.2, 100 / Math.max(initialSpeed, 1));
  const vectorEndX = startX + motion.horizontalVelocity * vectorScale;
  const vectorEndY = startY - motion.verticalVelocity * vectorScale;
  const timeSliderMax = Math.max(motion.timeOfFlight, 0.1);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="font-semibold">Projectile motion playground</h3>
          <p className="mt-1 text-xs text-muted-foreground">
            Change a parameter to update the trajectory and calculated values.
          </p>
        </div>
        <span className="rounded-full border border-phy/20 bg-phy/5 px-3 py-1.5 text-xs font-semibold text-phy">
          Ideal model · no air resistance
        </span>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <RangeControl
          id="projectile-speed"
          label="Initial speed"
          value={initialSpeed}
          min={0}
          max={40}
          step={1}
          unit="m/s"
          onChange={setInitialSpeed}
        />
        <RangeControl
          id="projectile-angle"
          label="Launch angle"
          value={angleDegrees}
          min={0}
          max={90}
          step={1}
          unit="°"
          onChange={setAngleDegrees}
        />
        <RangeControl
          id="projectile-gravity"
          label="Gravity"
          value={gravity}
          min={1}
          max={20}
          step={0.1}
          unit="m/s²"
          onChange={setGravity}
        />
        <RangeControl
          id="projectile-height"
          label="Launch height"
          value={initialHeight}
          min={0}
          max={100}
          step={1}
          unit="m"
          onChange={setInitialHeight}
        />
      </div>

      <div className="grid gap-4 xl:grid-cols-[minmax(0,1.5fr)_minmax(17rem,0.8fr)]">
        <div className="rounded-xl border bg-gradient-to-br from-phy/5 via-background to-sky-500/5 p-3 sm:p-5">
          <svg
            viewBox="0 0 640 340"
            role="img"
            aria-labelledby="projectile-playground-title projectile-playground-description"
            className="w-full text-phy"
          >
            <title id="projectile-playground-title">
              Calculated projectile trajectory
            </title>
            <desc id="projectile-playground-description">
              The projectile path updates with the selected initial speed,
              launch angle, gravity and launch height.
            </desc>
            <defs>
              <marker
                id="projectile-playground-arrow"
                markerWidth="8"
                markerHeight="8"
                refX="7"
                refY="3"
                orient="auto"
              >
                <path d="M0 0v6l8-3z" fill="currentColor" />
              </marker>
            </defs>
            <path
              d={`M${plot.left} ${plot.bottom}H${plot.right}M${plot.left} ${plot.bottom}V${plot.top}`}
              fill="none"
              stroke="currentColor"
              strokeOpacity=".45"
              strokeWidth="2"
            />
            <path
              d={trajectoryPath}
              fill="none"
              stroke="currentColor"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="4"
            />
            <path
              d={`M${toX(apex.x)} ${toY(apex.y)}V${plot.bottom}`}
              stroke="currentColor"
              strokeDasharray="5 6"
              strokeOpacity=".35"
              strokeWidth="1.5"
            />
            <path
              d={`M${startX} ${startY}L${vectorEndX} ${vectorEndY}`}
              stroke="currentColor"
              strokeWidth="2"
              markerEnd="url(#projectile-playground-arrow)"
            />
            <path
              d={`M${startX} ${startY}h${motion.horizontalVelocity * vectorScale}`}
              stroke="currentColor"
              strokeOpacity=".6"
              strokeWidth="1.5"
              markerEnd="url(#projectile-playground-arrow)"
            />
            {motion.verticalVelocity > 0 && (
              <path
                d={`M${startX} ${startY}v${-motion.verticalVelocity * vectorScale}`}
                stroke="currentColor"
                strokeOpacity=".6"
                strokeWidth="1.5"
                markerEnd="url(#projectile-playground-arrow)"
              />
            )}
            <circle cx={toX(apex.x)} cy={toY(apex.y)} r="5" fill="currentColor" />
            <circle cx={toX(state.x)} cy={toY(state.y)} r="7" fill="currentColor" />
            <text
              x={Math.min(toX(apex.x) + 8, plot.right - 100)}
              y={Math.max(toY(apex.y) - 9, plot.top + 13)}
              fill="currentColor"
              fontSize="13"
              fontWeight="700"
            >
              H = {format(motion.maximumHeight)} m
            </text>
            <text
              x={Math.min(startX + 8, plot.right - 80)}
              y={Math.max(startY - 10, plot.top + 13)}
              fill="currentColor"
              fontSize="12"
              fontWeight="700"
            >
              u = {initialSpeed} m/s
            </text>
            <text
              x={plot.right - 58}
              y={plot.bottom + 27}
              fill="currentColor"
              fontSize="12"
            >
              x (m)
            </text>
            <text
              x={plot.left - 37}
              y={plot.top + 4}
              fill="currentColor"
              fontSize="12"
            >
              y (m)
            </text>
            <text
              x={plot.left + 5}
              y={plot.bottom + 27}
              fill="currentColor"
              fontSize="11"
            >
              0
            </text>
            <text
              x={plot.right - 55}
              y={plot.bottom + 27}
              fill="currentColor"
              fontSize="11"
            >
              {format(motion.horizontalRange, 1)}
            </text>
          </svg>
          <div className="mt-3 flex flex-wrap gap-x-4 gap-y-2 text-xs text-muted-foreground">
            <span>uₓ = {format(motion.horizontalVelocity)} m/s</span>
            <span>uᵧ = {format(motion.verticalVelocity)} m/s</span>
            <span>
              Position at selected time: ({format(state.x)}, {format(state.y)}) m
            </span>
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-1">
          <Metric label="Time of flight" value={`${format(motion.timeOfFlight)} s`} />
          <Metric label="Horizontal range" value={`${format(motion.horizontalRange)} m`} />
          <Metric label="Maximum height" value={`${format(motion.maximumHeight)} m`} />
          <Metric label="Vertical velocity now" value={`${format(state.verticalVelocity)} m/s`} />
        </div>
      </div>

      <div className="rounded-lg border bg-background/70 p-4">
        <RangeControl
          id="projectile-time"
          label="Explore at time"
          value={time}
          min={0}
          max={timeSliderMax}
          step={Math.max(timeSliderMax / 100, 0.01)}
          unit="s"
          disabled={motion.timeOfFlight === 0}
          onChange={setSelectedTime}
        />
        {motion.timeOfFlight === 0 && (
          <p className="mt-2 text-xs text-muted-foreground">
            The launch point is already at ground level with no upward
            velocity, so there is no airborne interval to scrub.
          </p>
        )}
      </div>

      <div className="rounded-lg border bg-muted/30 p-4">
        <h4 className="text-sm font-semibold">Model used</h4>
        <p className="mt-2 font-mono text-xs leading-6 text-muted-foreground sm:text-sm">
          x(t) = u cos θ · t
          <br />
          y(t) = h₀ + u sin θ · t − ½gt²
          <br />
          T = (u sin θ + √((u sin θ)² + 2gh₀)) / g
          <br />
          R = u cos θ · T
        </p>
        <p className="mt-2 text-xs leading-5 text-muted-foreground">
          The classic R = u² sin(2θ)/g shortcut is valid only when launch and
          landing heights are equal. This playground calculates the landing
          time from the selected launch height.
        </p>
      </div>
    </div>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div
      className="rounded-lg border bg-background/70 p-4"
      aria-live="polite"
    >
      <p className="text-xs font-medium text-muted-foreground">{label}</p>
      <p className="mt-1 text-xl font-bold tabular-nums text-phy">{value}</p>
    </div>
  );
}
