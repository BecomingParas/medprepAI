const { readFileSync } = require('node:fs');

const swcJestConfig = JSON.parse(
  readFileSync(`${__dirname}/.spec.swcrc`, 'utf8'),
);
swcJestConfig.swcrc = false;
swcJestConfig.module = { ...swcJestConfig.module, type: 'commonjs' };

module.exports = {
  ...require('@nx/jest/preset').default,
  displayName: '@sass-project/backend-unit',
  testEnvironment: 'node',
  setupFiles: ['<rootDir>/src/support/unit-test-setup.ts'],
  testMatch: ['<rootDir>/src/unit/**/*.unit.spec.ts'],
  moduleNameMapper: {
    '^(\\.{1,2}/.*)\\.js$': '$1',
  },
  transform: {
    '^.+\\.[tj]s$': ['@swc/jest', swcJestConfig],
  },
  moduleFileExtensions: ['ts', 'js', 'html'],
};
