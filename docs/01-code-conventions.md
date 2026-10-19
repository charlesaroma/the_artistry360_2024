# 01 — Code Conventions

**Rule:** read like the code around you. These are the patterns already in use; follow them rather than inventing new ones.

## 1. Files and folders

| Thing | Convention | Example |
|---|---|---|
| Numbered page folder | `<n>.<lowercase>`, from 1: nav or sidebar order, then off-nav pages | `pages/3.classes/`, `StudioDashboard/pages/3.streaming/` |
| Auth and off-nav pages | numbered too: auth, where a section has it, is always `1.`; off-nav pages follow the nav | `StudioDashboard/pages/1.auth/`, `pages/8.legal/` |
| Page file | lowercase / kebab-case, default export | `profile-detail.jsx`, `streaming.jsx` |
| Page-private parts | `sections/`, PascalCase components, camelCase helpers | `sections/library/libraryColumns.jsx` |
| Feature group inside sections | camelCase folder | `sections/campaignDetail/`, `sections/titleForm/` |
| Shared component | `PascalCase.jsx` in `src/components/<area>/` | `components/ui/Modal.jsx` |
| Hook | `useX`; data hooks live in the store | `store/tanstackStore/queries/site/index.ts`, `queries/admin/collection.ts` |
| Store file | TypeScript, camelCase | `services/content/newsApi.ts`, `queries/admin/streaming.ts` |
| Helper | camelCase `.js`, no React | `utils/format.js` |
| Service | `services/<area>/<thing>Api.js` | `services/streaming/titlesApi.js` |
| Fixture | `data/<thing>.js` | `data/streamingTitles.js` |
| Doc | `docs/NN-kebab.md`, from 01 | `docs/09-streaming.md` |

Individual files are **never** number-prefixed (no `2.Hero.jsx`). Only folders carry the order.

Renumbering: the number is the position in the nav. A new module takes the next free number; move Settings last if needed. Update `StudioDashboard/lib/constants.jsx` and `StudioPages.jsx` together.

## 2. Splitting

- About 250 lines at most per file. Split by responsibility: a table's columns go in `xColumns.jsx`, a form's schema in `xSchema.js`.
- Something shared by two pages moves to `src/components/`. Code shared inside the Studio goes to `StudioDashboard/components/` or `lib/`.
- A component file exports components only (fast refresh). Constants go in a sibling `.js` file; see `6.settings/sections/settingsStyles.js`.

## 3. Imports

- Use the `@/` alias everywhere (`@/components/ui/Button`). Relative imports only for siblings inside one feature folder.
- Order: React, then third-party, a blank line, then `@/` imports, then relatives.
- The layering rules are enforced by ESLint:
  - `pages/`, `components/` and `StudioDashboard/` may not import `@/api/*` or `@/data/*`.
  - `StudioDashboard/` may not import `@/pages/**`.
  - `api/` may not import React, services or UI.

## 4. Data flow

`component → query hook → service → api (mock or http)`, all below the component in `src/store/` (`03-data-layer.md`).

- Public data goes through `queries/site` hooks.
- Studio lists go through `useCollection(resource)` from `queries/admin`; settings documents through `useDocument(resource)`.
- Never write a query key in a component; use a factory (`titleQueries.list()`).
- Mutations name what they change (`meta.invalidates`) and refetch it; never patch a local copy of server rows.

## 5. Forms

- Use react-hook-form + zod, `zodResolver`, `noValidate` on the `<form>`.
- Put schemas beside the form (`schemas.js`, `titleSchema.js`, `organizerSchema.js`).
- Render fields with `components/ui/Field`: label, `aria-invalid`, and an error announced with `role="alert"`.
- Use `useWatch` rather than `watch()` where the React Compiler warns.
- Server errors show above the submit button, not in an `alert()`.

## 6. Styling

- Tailwind v4 utilities plus the component classes in `index.css`: `.btn`, `.btn-primary`, `.btn-ghost`, `.btn-danger`, `.input`.
- Merge conditional classes with `cn()` from `@/utils/cn`.
- Colours come from tokens only. Third-party brand colours are tokens too (`mtn`, `airtel`, `whatsapp`).

## 7. Comments

Every file reads top to bottom without the reader opening another file. Four kinds of comment, all in plain sentences: no dashes or box-drawing, no emoji.

**File header.** The first line names the file in Title Case: `/* Name */`.

**Block labels.** A Title Case label above each meaningful block in a render: the hero, a form, a list, an empty state, the footer actions.

```jsx
{/* Upload Progress */}
```

**Inline notes.** A full sentence above an element whose behaviour or data source is not obvious from the markup: where the data comes from, what a handler does, why an element is hidden, an accessibility choice.

```jsx
<div className="news__photo">
  {/* Reuse the studio photo managed with the site's home-page content. */}
  <Photo photo={content?.aboutPhoto} label="Inside the studio" wide />
</div>
{/* Validation and subscription feedback are handled by onSubmit and shown below. */}
<form noValidate onSubmit={onSubmit}>
```

**Logic notes.** A `//` line above a guard, fallback, derived value, effect, query key or invalidation, or anything to do with money and units. Longer comments explain a decision, e.g. why uploads live in a provider above the router outlet.

```js
// Bounds come from the full catalogue so the price control doesn't shift with filters.
const bounds = priceBounds(products);
```

**Don't comment** what the line already says (`// set the name`), trivial presentational components, or plans that are not in the code. Check every comment against the code it describes before keeping it; a wrong comment is worse than none.
