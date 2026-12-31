import js from '@eslint/js';
import globals from 'globals';
import ts from 'typescript-eslint';

export default ts.config(
  { ignores: ['dist', 'node_modules', 'catalogue'] },
  js.configs.recommended,
  ts.configs.recommended,
  {
    languageOptions: { globals: { ...globals.browser, ...globals.node } },
    rules: {
      // `test ? faire() : autre()` et `test && faire()` sont l'écriture habituelle de ce code.
      '@typescript-eslint/no-unused-expressions': 'off',
    },
  },
);
