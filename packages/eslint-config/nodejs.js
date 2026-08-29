const { commonEslintRules } = require('./rules/common-rules');

/** @type {import("eslint").Linter.Config} */
module.exports = {
  env: {
    node: true,
    es2021: true,
  },
  globals: {
    NodeJS: true,
  },
  parser: '@typescript-eslint/parser',
  extends: [
    'eslint:recommended',
    'prettier',
    'turbo',
    'plugin:@typescript-eslint/recommended',
    'plugin:import/recommended',
  ],
  plugins: ['@typescript-eslint'],
  rules: {
    ...commonEslintRules,
  },
};
