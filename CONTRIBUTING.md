# Engineering Standards & Architecture Guide

This document defines the engineering standards enforced in `purchase_frontend`. All rules here are backed by TypeScript, ESLint, and Prettier wherever possible.

---

## 1. Technology Stack

- **Core:** React 19, TypeScript (strict), Vite 8, Bun
- **Routing:** React Router 8 (`src/app/router.tsx`)
- **Server State & Data:** TanStack Query 5, Axios (`src/services/api.ts`)
- **Client State:** Zustand 5 (`src/stores/`)
- **Forms & Validation:** Ant Design ProForm (`BaseForm`, `FormFields`) + Zod 4
- **Tables:** TanStack Table 9 + TanStack Virtual 3 (`DataTable`)
- **UI:** shadcn/ui (Radix + Tailwind CSS v4) + Ant Design 6 (`App` feedback, ProComponents)

---

## 2. Architecture & Module Boundaries

### Directory Layout

```text
src/
  app/          # Router, providers, route guards, error pages
  components/   # Shared, domain-agnostic UI & layout primitives
    auth/       # <Can /> permission gate
    common/     # AppModal, AppDrawer, AppTabs, ConfirmModal, StatusBadge
    data-table/ # Virtualized DataTable & column helper
    form/       # BaseForm (modal, drawer, multi-tab page) & FormFields
    layout/     # AppShell, Header, Sidebar, ErrorBoundary
    page/       # ResourcePage & createResourceConfig CRUD template
    ui/         # shadcn/ui primitives
  config/       # Env validation, navigation, query client
  constants/    # App constants, route paths
  features/     # Domain modules (flat structure per feature)
  hooks/        # Shared hooks (useAuth, usePermission, useNotify, useDebounce, useTableQuery)
  lib/          # Pure utilities (format, cn)
  services/     # Axios client, createCrudHooks, createOptionsFetcher, API error helpers
  stores/       # Zustand stores
  types/        # Shared TypeScript types (API, permissions)
```

### Feature Module Rules (4-File Standard)

- Keep feature folders **flat** (e.g., `src/features/uom/`):
  - `<feature>.types.ts` — Server response interfaces + Zod input schemas + `z.infer` form types
  - `<feature>.api.ts` — `createCrudHooks()` instance + any module-specific endpoints
  - `<feature>-config.tsx` — Pure UI config (`fields`, `formConfig`, `columns`, `rowActions`) with no component exports
  - `<Feature>Page.tsx` — Thin route page wiring `ResourcePage` (`api`, `columns`, `form`, `permissionPrefix`, `rowActions`)
  - **Optional (only when needed):** `index.ts` (when imported by other modules), `<feature>-table.tsx` (custom modals), `<Feature>DetailPage.tsx`.
- **No cross-feature deep imports:** Other features must import from `@/features/<name>`, never internal files (except lazy route imports in `src/app/router.tsx`).
- **No circular dependencies:** `components/`, `hooks/`, `lib/`, `services/`, and `types/` must never import from `features/`.

---

## 3. Type Safety

- **`strict: true`** and **`noImplicitReturns: true`** are enabled in `tsconfig.app.json` and `tsconfig.node.json`.
- **No `any`:** `@typescript-eslint/no-explicit-any` is an error. Use `unknown` with type narrowing or Zod parsing.
- **Minimize type assertions (`as`):** Only use `as` when interfacing with untyped third-party boundaries (and document why if non-obvious). Never use `as any`.
- **Zod for untrusted inputs, `interface`/`type` for responses:**
  - Every form payload and env config must be validated with a Zod schema (`*.schema.ts`) and derive its TS type via `z.infer<typeof schema>`.
  - Read-only API responses use `interface` in `*.types.ts`.
- **Type-only imports:** Enforce `import type { ... }` via `@typescript-eslint/consistent-type-imports`.

---

## 4. Naming Conventions

| Artifact               | Convention                                                      | Example                                    |
| :--------------------- | :-------------------------------------------------------------- | :----------------------------------------- |
| Feature folder         | `kebab-case`                                                    | `feature-flags/`, `audit-logs/`            |
| React component / Page | `PascalCase.tsx`                                                | `CompanyDetailPage.tsx`, `BaseForm.tsx`    |
| API / Schema / Types   | `<feature>.api.ts`, `<feature>.schema.ts`, `<feature>.types.ts` | `companies.api.ts`                         |
| Feature config         | `<feature>-config.tsx`                                          | `company-config.tsx`, `plan-config.tsx`    |
| Hooks                  | `use-<name>.ts` exporting `use<Name>`                           | `use-debounce.ts` → `useDebounce`          |
| Query key constants    | `UPPER_SNAKE_CASE`                                              | `COMPANIES_QUERY_KEYS`                     |
| Constants & Routes     | `UPPER_SNAKE_CASE`                                              | `ROUTES.COMPANIES`                         |
| Zod schemas            | `camelCaseSchema`                                               | `companySchema`, `createCompanyUserSchema` |
| Types & Interfaces     | `PascalCase`                                                    | `Company`, `CompanyFormValues`             |

---

## 5. Code Complexity & Function Design

- **Single responsibility:** Keep functions focused, with shallow nesting (`max-depth: 4`) and early returns.
- **Cyclomatic complexity:** Keep functions under `complexity: 15` (enforced by ESLint). Extract helper functions or lookup maps instead of long `if/else` or `switch` chains.
- **Pure helpers:** Formatting, slugification, and data mapping belong in `src/lib/` or module-level pure functions, not inline inside JSX.

---

## 6. Error Handling

- **Never swallow errors:** Empty `catch` blocks are forbidden (`no-empty`).
- **Consistent API error extraction:** Always use `getApiErrorMessage(err)` from `@/services/api` when displaying mutation/query errors.
- **Avoid redundant `try/catch`:** Let TanStack Query `error` state handle query failures; use `try/catch` in event handlers only when presenting user feedback (`message.error(...)`) or recovering.
- **Crash isolation:** Top-level routes are wrapped in `ErrorBoundary`.

---

## 7. Reusability & YAGNI

- Reuse existing primitives before writing new ones:
  - CRUD pages → `ResourcePage` + `createResourceConfig` (`api`, `paginationMode`, `permissionPrefix`, `rowActions`)
  - CRUD API hooks → `createCrudHooks` & `createOptionsFetcher` (`src/services/create-crud-hooks.ts`)
  - Tables → `DataTable` + `createDataTableColumnHelper` + `useTableQuery` (`client | offset | cursor`)
  - Forms → `BaseForm` (`mode="modal" | "drawer" | "page"`, with `tabs` for multi-tab full-page forms) + `FormFields`
  - Dialogs / Tabs / Status → `AppModal`, `AppDrawer`, `AppTabs`, `useConfirm` (`ConfirmModal`), `StatusBadge`
  - Feedback → `useNotify()` (`src/hooks/use-notify.ts`)
- Do not introduce abstractions for single-use logic. Extract shared helpers only when 2+ call sites share non-trivial behavior.
- Keep dependencies minimal; prefer existing installed packages (`lucide-react`, `zod`, `antd`, `shadcn`).

---

## 8. Scalability & Performance

- **Large tables:** Use `DataTable` virtualization (enabled by default) and server-side pagination (`manualPagination`, `manualSorting`, `manualFiltering`) for any dataset that grows with tenant usage.
- **Search inputs:** Debounce server search with `useDebounce` (300ms).
- **Route splitting:** Lazy-load all route pages in `src/app/router.tsx`.
- **Query caching:** Invalidate only affected `QUERY_KEYS` on mutation success.

---

## 9. Formatting, Linting & Validation

All checks are run via:

```bash
bun run check   # Runs typecheck + eslint + prettier --check
bun run build   # Production TypeScript + Vite build
bun run format  # Auto-format with Prettier
```

Every PR / change must pass `bun run check` and `bun run build` with **0 errors**.
