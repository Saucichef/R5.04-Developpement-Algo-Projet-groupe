module.exports = {
  clearMocks: true,
  collectCoverageFrom: [
    'src/**/*.{js,ts}',
    '!src/**/*.test.{js,ts}',
    '!src/**/*.spec.{js,ts}',
    '!src/server.{js,ts}',
    '!src/types/**/*.ts'
  ],
  coverageThreshold: {
    global: {
      branches: 60,
      functions: 70,
      lines: 80,
      statements: 80
    }
  },
  restoreMocks: true,
  testEnvironment: 'node',
  testMatch: ['**/?(*.)+(spec|test).js'],
  roots: ['<rootDir>/src'],
  transform: {
    '^.+\\.[jt]s$': 'babel-jest'
  },
  setupFiles: ['<rootDir>/src/config/jest.setup.js'],
};
