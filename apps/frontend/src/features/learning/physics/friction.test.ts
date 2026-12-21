import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  calculateAngleOfFriction,
  calculateAngleOfRepose,
  calculateFrictionGraph,
  calculateHorizontalFriction,
  calculateInclinedFriction,
  validateFrictionDiagramSpecification,
} from './friction';

describe('solid friction calculations', () => {
  it('lets static friction match an applied force below its limit', () => {
    const result = calculateHorizontalFriction({
      mass: 10,
      appliedForce: 20,
      staticCoefficient: 0.5,
      kineticCoefficient: 0.3,
      gravity: 10,
      time: 2,
    });

    assert.equal(result.normalReaction, 100);
    assert.equal(result.maximumStaticFriction, 50);
    assert.equal(result.staticFriction, 20);
    assert.equal(result.friction, 20);
    assert.equal(result.acceleration, 0);
    assert.equal(result.displacement, 0);
    assert.equal(result.state, 'static');
  });

  it('identifies limiting friction and transitions to kinetic friction above it', () => {
    const limiting = calculateHorizontalFriction({
      mass: 10,
      appliedForce: 50,
      staticCoefficient: 0.5,
      kineticCoefficient: 0.3,
      gravity: 10,
      time: 0,
    });
    const sliding = calculateHorizontalFriction({
      mass: 10,
      appliedForce: 51,
      staticCoefficient: 0.5,
      kineticCoefficient: 0.3,
      gravity: 10,
      time: 2,
    });

    assert.equal(limiting.state, 'limiting');
    assert.equal(limiting.staticFriction, 50);
    assert.equal(sliding.state, 'sliding');
    assert.equal(sliding.kineticFriction, 30);
    assert.equal(sliding.acceleration, 2.1);
    assert.equal(sliding.velocity, 4.2);
    assert.equal(sliding.displacement, 4.2);
  });

  it('handles zero applied force and a frictionless surface', () => {
    const resting = calculateHorizontalFriction({
      mass: 10,
      appliedForce: 0,
      staticCoefficient: 0.5,
      kineticCoefficient: 0.3,
      gravity: 10,
      time: 1,
    });
    const frictionless = calculateHorizontalFriction({
      mass: 10,
      appliedForce: 20,
      staticCoefficient: 0,
      kineticCoefficient: 0,
      gravity: 10,
      time: 1,
    });

    assert.equal(resting.friction, 0);
    assert.equal(resting.state, 'static');
    assert.equal(frictionless.state, 'sliding');
    assert.equal(frictionless.acceleration, 2);
  });

  it('keeps an incline below its repose angle at rest', () => {
    const result = calculateInclinedFriction({
      mass: 10,
      angleDegrees: 20,
      staticCoefficient: 0.5,
      kineticCoefficient: 0.3,
      gravity: 10,
    });

    assert.equal(result.state, 'static');
    assert.equal(result.frictionDirection, 'up-slope');
    assert.ok(
      Math.abs(result.staticFriction - result.downSlopeForce) < 1e-10,
    );
    assert.equal(result.acceleration, 0);
  });

  it('recognizes the angle of repose and calculates sliding acceleration', () => {
    const reposeAngle = calculateAngleOfRepose(0.5);
    const limiting = calculateInclinedFriction({
      mass: 10,
      angleDegrees: reposeAngle,
      staticCoefficient: 0.5,
      kineticCoefficient: 0.2,
      gravity: 10,
    });
    const sliding = calculateInclinedFriction({
      mass: 10,
      angleDegrees: 30,
      staticCoefficient: 0.5,
      kineticCoefficient: 0.2,
      gravity: 10,
    });

    assert.ok(Math.abs(reposeAngle - 26.56505) < 0.0001);
    assert.equal(calculateAngleOfFriction(0.5), reposeAngle);
    assert.equal(limiting.state, 'limiting');
    assert.equal(sliding.state, 'sliding');
    assert.equal(sliding.frictionDirection, 'up-slope');
    assert.ok(Math.abs(sliding.acceleration - 3.267949) < 0.00001);
  });

  it('returns graph thresholds from the same deterministic model', () => {
    const graph = calculateFrictionGraph({
      mass: 10,
      appliedForce: 60,
      staticCoefficient: 0.5,
      kineticCoefficient: 0.3,
      gravity: 10,
    });

    assert.equal(graph.limitingForce, 50);
    assert.equal(graph.kineticForce, 30);
    assert.equal(graph.maximumAppliedForce, 72);
  });

  it('rejects invalid physical values and malformed diagram specifications', () => {
    assert.throws(
      () =>
        calculateHorizontalFriction({
          mass: -1,
          appliedForce: 10,
          staticCoefficient: 0.5,
          kineticCoefficient: 0.3,
          gravity: 10,
          time: 1,
        }),
    );
    assert.throws(
      () =>
        calculateInclinedFriction({
          mass: 10,
          angleDegrees: 61,
          staticCoefficient: 0.5,
          kineticCoefficient: 0.3,
          gravity: 10,
        }),
    );
    assert.throws(() =>
      validateFrictionDiagramSpecification({
        type: 'HORIZONTAL_FRICTION',
        title: 'Bad diagram',
        objects: [],
        forces: [{ label: 'N', magnitude: Number.NaN, direction: 'up', unit: 'N' }],
        parameters: [],
        relationships: [],
        explanation: 'Invalid magnitude',
        equations: [],
      }),
    );
  });
});
