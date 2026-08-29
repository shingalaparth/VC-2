const { commonEslintRules } = require('./rules/common-rules');
const { uiEslintRules } = require('./rules/ui-rules');

/** @type {import("eslint").Linter.Config} */
module.exports = {
  env: {
    browser: true,
    es2021: true,
  },
  globals: {
    React: true,
    JSX: true,
    NodeJS: true,
  },
  parser: '@typescript-eslint/parser',
  extends: [
    'eslint:recommended',
    'prettier',
    'turbo',
    'plugin:@typescript-eslint/recommended',
    'plugin:react-hooks/recommended',
    'plugin:import/recommended',
  ],
  plugins: ['@typescript-eslint', 'react-refresh'],
  rules: {
    ...commonEslintRules,
    ...uiEslintRules,
  },
};
