import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  calculateProjectileMotion,
  projectileStateAtTime,
} from './projectile-motion';

describe('projectile motion', () => {
  it('calculates equal-height flight, range and apex from the ideal model', () => {
    const parameters = {
      initialSpeed: 20,
      angleDegrees: 45,
      gravity: 9.8,
      initialHeight: 0,
    };
    const motion = calculateProjectileMotion(parameters);

    assert.ok(Math.abs(motion.timeOfFlight - 2.88615) < 0.0001);
    assert.ok(Math.abs(motion.horizontalRange - 40.81633) < 0.0001);
    assert.ok(Math.abs(motion.maximumHeight - 10.20408) < 0.0001);
    assert.ok(Math.abs(motion.timeToApex - motion.timeOfFlight / 2) < 0.0001);
  });

  it('handles horizontal projection from a height', () => {
    const parameters = {
      initialSpeed: 20,
      angleDegrees: 0,
      gravity: 10,
      initialHeight: 45,
    };
    const motion = calculateProjectileMotion(parameters);
    const impact = projectileStateAtTime(parameters, motion.timeOfFlight);

    assert.equal(motion.timeOfFlight, 3);
    assert.equal(motion.horizontalRange, 60);
    assert.equal(impact.y, 0);
    assert.equal(impact.verticalVelocity, -30);
  });

  it('rejects invalid physical parameters', () => {
    assert.throws(
      () =>
        calculateProjectileMotion({
          initialSpeed: 20,
          angleDegrees: 45,
          gravity: 0,
          initialHeight: 0,
        }),
      RangeError,
    );
    assert.throws(
      () =>
        calculateProjectileMotion({
          initialSpeed: 20,
          angleDegrees: 100,
          gravity: 9.8,
          initialHeight: 0,
        }),
      RangeError,
    );
  });
});
