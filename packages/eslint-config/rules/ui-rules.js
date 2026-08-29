const uiEslintRules = {
  'react-hooks/exhaustive-deps': 'off',
  'react-refresh/only-export-components': ['error', { allowConstantExport: true }],
};

/** @type {import("eslint").Linter.Config.RulesRecord} */
module.exports = {
  uiEslintRules,
};
