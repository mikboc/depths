// @ts-check
import eslint from '@eslint/js';
import angular from 'angular-eslint';
import { defineConfig } from 'eslint/config';
import tseslint from 'typescript-eslint';

export default defineConfig(
  { ignores: ['**/dist/', '**/.angular/', '**/coverage/'] },

  {
    files: ['**/*.{ts,mjs}'],
    extends: [eslint.configs.recommended, tseslint.configs.recommended, tseslint.configs.stylistic],
  },

  // The client: Angular rules, including those for inline templates.
  {
    files: ['dom-client/**/*.ts'],
    extends: [angular.configs.tsRecommended],
    processor: angular.processInlineTemplates,
    rules: {
      '@angular-eslint/component-selector': [
        'error',
        { type: 'element', prefix: 'app', style: 'kebab-case' },
      ],
      '@angular-eslint/directive-selector': [
        'error',
        { type: 'attribute', prefix: 'app', style: 'camelCase' },
      ],
      'no-console': 'error',
      'no-restricted-syntax': [
        'error',
        {
          // Declarations only: one report per member, not one per use.
          selector:
            ':matches(PropertyDefinition, AccessorProperty, MethodDefinition) > PrivateIdentifier.key',
          message: "Use TypeScript's `private` instead of a `#` private name.",
        },
      ],
    },
  },
  // Logger wraps the console. main.ts reports a failed start, when there is no injector yet.
  {
    files: ['dom-client/src/app/services/logger.ts', 'dom-client/src/main.ts'],
    rules: { 'no-console': 'off' },
  },
  {
    files: ['dom-client/**/*.html'],
    extends: [angular.configs.templateRecommended, angular.configs.templateAccessibility],
  },

  // The game: enforces the architecture rules in CLAUDE.md.
  {
    files: ['dom/**/*.ts'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              group: ['@angular/*', 'dom-client', 'dom-client/*', '**/dom-client/**'],
              message:
                'The game must not depend on Angular or the client: the UI layer is an adapter over the game.',
            },
          ],
        },
      ],
      'no-restricted-properties': [
        'error',
        {
          object: 'Math',
          property: 'random',
          message: "Use the game's seeded generator: runs must be deterministic.",
        },
      ],
    },
  },
);
