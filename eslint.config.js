import js from '@eslint/js'
import globals from 'globals'
import reactHooks from 'eslint-plugin-react-hooks'
import reactRefresh from 'eslint-plugin-react-refresh'
import { defineConfig, globalIgnores } from 'eslint/config'

export default defineConfig([
  globalIgnores(['dist', '.agents']),
  {
    files: ['**/*.{js,jsx}'],
    extends: [
      js.configs.recommended,
      reactHooks.configs.flat.recommended,
      reactRefresh.configs.vite,
    ],
    languageOptions: {
      globals: globals.browser,
      parserOptions: { ecmaFeatures: { jsx: true } },
    },
  },

  /**
   * Layering, enforced rather than described.
   *
   * component → hook → service → api. Each layer knows the one below it and
   * nothing above. Fixtures in src/data are read by services only. Hooks,
   * services and api all live in src/store/ (docs/14-state-management.md).
   */
  {
    files: ['src/pages/**/*.{js,jsx}', 'src/components/**/*.{js,jsx}',
            'src/StudioDashboard/**/*.{js,jsx}'],
    rules: {
      'no-restricted-imports': ['error', {
        patterns: [
          {
            group: ['@/store/tanstackStore/services/api/**', '**/api/client', '**/api/mock', '**/api/tokens'],
            message:
              'UI talks to a service, never to the transport. Add or reuse a function in src/store/tanstackStore/services/ and call that.',
          },
          {
            group: ['@/data/*', '**/data/*'],
            message: 'Fixtures are read through src/store/tanstackStore/services/, never imported by UI.',
          },
        ],
      }],
    },
  },

  // The Studio never reaches into the public site's pages.
  {
    files: ['src/StudioDashboard/**/*.{js,jsx}'],
    rules: {
      'no-restricted-imports': ['error', {
        patterns: [
          { group: ['@/store/tanstackStore/services/api/**', '**/api/client', '**/api/mock', '**/api/tokens'],
            message: 'UI talks to a service, never to the transport.' },
          { group: ['@/data/*', '**/data/*'],
            message: 'Fixtures are read through src/store/tanstackStore/services/, never imported by UI.' },
          { group: ['@/pages/**'],
            message: 'StudioDashboard must not import public site pages.' },
        ],
      }],
    },
  },

  // The site never reaches into the Studio, its staff door included; only the
  // route files bridge the two.
  {
    files: ['src/pages/**/*.{js,jsx}', 'src/components/**/*.{js,jsx}'],
    rules: {
      'no-restricted-imports': ['error', {
        patterns: [
          { group: ['@/store/tanstackStore/services/api/**', '**/api/client', '**/api/mock', '**/api/tokens'],
            message: 'UI talks to a service, never to the transport.' },
          { group: ['@/data/*', '**/data/*'],
            message: 'Fixtures are read through src/store/tanstackStore/services/, never imported by UI.' },
          { group: ['@/StudioDashboard/**'],
            message: 'Site pages and shared components must not import the Studio.' },
        ],
      }],
    },
  },

  // The transport must stay ignorant of the domain and of React.
  {
    files: ['src/store/tanstackStore/services/api/**/*.js'],
    rules: {
      'no-restricted-imports': ['error', {
        patterns: [{
          group: ['react', 'react-*', '@/store/tanstackStore/services/**', '!@/store/tanstackStore/services/api/**',
                  '@/store/tanstackStore/queries/**', '@/store/context/**', '@/pages/*', '@/components/*'],
          message:
            'The transport (store/tanstackStore/services/api) is the bottom layer. Importing a service, a component or React inverts the dependency.',
        }],
      }],
    },
  },
])
