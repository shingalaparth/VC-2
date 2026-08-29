const commonEslintRules = {
  'no-console': ['error', { allow: ['warn', 'error'] }],
  'newline-before-return': 'error',
  'curly': 'error',
  'no-param-reassign': 'error',
  'no-debugger': 'error',
  'no-extra-semi': 'error',
  'padding-line-between-statements': [
    'error',
    { blankLine: 'never', prev: ['const'], next: ['let'] },
    { blankLine: 'never', prev: ['let'], next: ['const'] },
    {
      blankLine: 'always',
      prev: '*',
      next: ['block', 'block-like'],
    },
    {
      blankLine: 'always',
      prev: ['block', 'block-like'],
      next: '*',
    },
  ],
  'import/no-default-export': 'error',
  'import/no-unresolved': 'off',
  '@typescript-eslint/consistent-type-imports': 'error',
  'turbo/no-undeclared-env-vars': 'off',
};

/** @type {import("eslint").Linter.Config.RulesRecord} */
module.exports = {
  commonEslintRules,
};
