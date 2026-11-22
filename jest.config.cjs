module.exports = {
  testEnvironment: 'jsdom',
  transform: {
    '^.+\\.[jt]sx?$': 'babel-jest',
  },
  moduleNameMapper: {
    '\\.(css)$': '<rootDir>/jest.style-mock.cjs',
  },
  setupFilesAfterEnv: ['<rootDir>/jest.setup.js'],
};
