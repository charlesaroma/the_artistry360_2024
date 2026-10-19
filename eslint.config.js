import js from '@eslint/js'
import globals from 'globals'
import reactHooks from 'eslint-plugin-react-hooks'
import reactRefresh from 'eslint-plugin-react-refresh'
import pluginQuery from '@tanstack/eslint-plugin-query'
import tseslint from 'typescript-eslint'
import { defineConfig, globalIgnores } from 'eslint/config'

/**
 * Layering, enforced rather than described.
 *
 * component → query hook → service → api. Each layer knows the one below it
 * and nothing above. Hooks, services and api all live in src/store/
 * (docs/14-state-management.md); fixtures in src/data are read by services
 * only.
 */
const TRANSPORT = {
  group: ['@/store/tanstackStore/services/api/**', '**/api/client', '**/api/mock', '**/api/tokens'],
  message: 'UI talks to a query hook, never to the transport.',
}
const SERVICES = {
  group: ['@/store/tanstackStore/services/**'],
  message: 'UI reads and writes through src/store/tanstackStore/queries/ (site or admin), never a service directly.',
}
const DATA = {
  group: ['@/data/*', '**/data/*'],
  message: 'Fixtures are read through src/store/tanstackStore/services/, never imported by UI.',
}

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

  // The store layer is TypeScript (docs/14-state-management.md, section 14).
  {
    files: ['**/*.ts'],
    extends: [js.configs.recommended, tseslint.configs.recommended, reactHooks.configs.flat.recommended],
    languageOptions: { globals: globals.browser },
    rules: {
      '@typescript-eslint/no-unused-vars': ['error', { argsIgnorePattern: '^_', varsIgnorePattern: '^_' }],
    },
  },

  // TanStack Query's own rules: stable clients, exhaustive keys, no rest
  // destructuring of query results.
  pluginQuery.configs['flat/recommended'],

  { files: ['vite.config.js'], languageOptions: { globals: globals.node } },

  // UI: pages, shared components, the Studio and the organiser dashboard.
  {
    files: ['src/pages/**/*.{js,jsx}', 'src/components/**/*.{js,jsx}', 'src/StudioDashboard/**/*.{js,jsx}', 'src/OrganizerDashboard/**/*.{js,jsx}'],
    rules: {
      'no-restricted-imports': ['error', { patterns: [TRANSPORT, SERVICES, DATA] }],
    },
  },

  // The Studio never reaches into the public site's pages.
  {
    files: ['src/StudioDashboard/**/*.{js,jsx}'],
    rules: {
      'no-restricted-imports': ['error', {
        patterns: [
          TRANSPORT, SERVICES, DATA,
          { group: ['@/pages/**'], message: 'StudioDashboard must not import public site pages.' },
          { group: ['@/OrganizerDashboard/**', '@/store/tanstackStore/queries/organizer', '@/store/tanstackStore/queries/organizer/**'], message: 'The Studio and the organiser dashboard never import each other.' },
        ],
      }],
    },
  },

  // The organiser dashboard (partners, realm: organizer) sees only its own
  // queries: never the Studio, its admin queries, or the public site's pages.
  {
    files: ['src/OrganizerDashboard/**/*.{js,jsx}'],
    rules: {
      'no-restricted-imports': ['error', {
        patterns: [
          TRANSPORT, SERVICES, DATA,
          { group: ['@/pages/**'], message: 'OrganizerDashboard must not import public site pages.' },
          { group: ['@/StudioDashboard/**', '@/store/tanstackStore/queries/admin', '@/store/tanstackStore/queries/admin/**'], message: 'The organiser dashboard never imports the Studio or admin queries.' },
        ],
      }],
    },
  },

  // The site never reaches into the Studio, its admin door included; only the
  // route files bridge the two.
  {
    files: ['src/pages/**/*.{js,jsx}', 'src/components/**/*.{js,jsx}'],
    rules: {
      'no-restricted-imports': ['error', {
        patterns: [
          TRANSPORT, SERVICES, DATA,
          { group: ['@/StudioDashboard/**', '@/OrganizerDashboard/**'], message: 'Site pages and shared components must not import the Studio or the organiser dashboard.' },
        ],
      }],
    },
  },

  // Query factories sit above services and below every screen.
  {
    files: ['src/store/tanstackStore/queries/**/*.ts'],
    rules: {
      'no-restricted-imports': ['error', {
        patterns: [
          DATA,
          { group: ['@/pages/**', '@/components/**', '@/StudioDashboard/**', '@/OrganizerDashboard/**'],
            message: 'Queries know services, never screens.' },
        ],
      }],
    },
  },

  // The transport must stay ignorant of the domain and of React.
  {
    files: ['src/store/tanstackStore/services/api/**/*.ts'],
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
