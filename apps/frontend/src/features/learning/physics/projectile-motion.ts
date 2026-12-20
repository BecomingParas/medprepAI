export type ProjectileParameters = {
  initialSpeed: number;
  angleDegrees: number;
  gravity: number;
  initialHeight: number;
};

export type ProjectileMotion = {
  horizontalVelocity: number;
  verticalVelocity: number;
  timeOfFlight: number;
  horizontalRange: number;
  maximumHeight: number;
  timeToApex: number;
};

export type ProjectileState = {
  time: number;
  x: number;
  y: number;
  horizontalVelocity: number;
  verticalVelocity: number;
};

function validateParameters(parameters: ProjectileParameters): void {
  const values = Object.values(parameters);
  if (!values.every(Number.isFinite)) {
    throw new RangeError('Projectile parameters must be finite numbers.');
  }
  if (parameters.initialSpeed < 0 || parameters.initialHeight < 0) {
    throw new RangeError('Speed and launch height cannot be negative.');
  }
  if (parameters.angleDegrees < 0 || parameters.angleDegrees > 90) {
    throw new RangeError('Launch angle must be between 0 and 90 degrees.');
  }
  if (parameters.gravity <= 0) {
    throw new RangeError('Gravitational acceleration must be greater than zero.');
  }
}

export function calculateProjectileMotion(
  parameters: ProjectileParameters,
): ProjectileMotion {
  validateParameters(parameters);

  const angle = (parameters.angleDegrees * Math.PI) / 180;
  const horizontalVelocity = parameters.initialSpeed * Math.cos(angle);
  const verticalVelocity = parameters.initialSpeed * Math.sin(angle);
  const impactSpeedSquared =
    verticalVelocity ** 2 + 2 * parameters.gravity * parameters.initialHeight;
  const timeOfFlight =
    (verticalVelocity + Math.sqrt(impactSpeedSquared)) / parameters.gravity;
  const timeToApex = Math.min(
    verticalVelocity / parameters.gravity,
    timeOfFlight,
  );

  return {
    horizontalVelocity,
    verticalVelocity,
    timeOfFlight,
    horizontalRange: horizontalVelocity * timeOfFlight,
    maximumHeight:
      parameters.initialHeight +
      verticalVelocity ** 2 / (2 * parameters.gravity),
    timeToApex,
  };
}

export function projectileStateAtTime(
  parameters: ProjectileParameters,
  time: number,
): ProjectileState {
  if (!Number.isFinite(time)) {
    throw new RangeError('Simulation time must be a finite number.');
  }

  const motion = calculateProjectileMotion(parameters);
  const elapsed = Math.max(0, Math.min(time, motion.timeOfFlight));
  const verticalPosition =
    parameters.initialHeight +
    motion.verticalVelocity * elapsed -
    0.5 * parameters.gravity * elapsed ** 2;

  return {
    time: elapsed,
    x: motion.horizontalVelocity * elapsed,
    y: Math.max(0, verticalPosition),
    horizontalVelocity: motion.horizontalVelocity,
    verticalVelocity:
      motion.verticalVelocity - parameters.gravity * elapsed,
  };
}
