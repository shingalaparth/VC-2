# Dashboard UI Style Guide

Standard layout, styling, and UX patterns for web-admin dashboard pages. The **Agents** list and create form are the reference implementation; reuse the shared primitives below when migrating other entities.

---

## Architecture overview

```
DashboardLayout (sticky header)
├── centerArea  → FormPageHeading portals here (title · subtitle + nav icon)
├── rightArea   → settings menu (AccountDrawer) + account actions
└── Main        → page content

Page content (recommended stack)
├── FormPage                    → root padding wrapper
├── FormPageHeading             → title in header (not in body)
├── PageInfoBanner              → optional grey info row
├── FormPageSurface             → bordered card (forms)
│   └── tabbed form / fields
└── listPageTableShellSx + MuiTable   → list pages
```

---

## Module map

| Module | Path | Purpose |
| --- | --- | --- |
| **Form page kit** | `src/components/form-page/` | Page shell, header portal, form surfaces, tabs, fields, validation UX |
| **List page kit** | `src/components/list-page/` | Compact table density + elevated table shell |
| **Dashboard layout** | `src/layouts/dashboard/layout.tsx` | Header slot, compact bar height, content padding |
| **Theme** | `src/theme/` | Global MUI overrides (buttons, inputs, tables) — no entity-specific rules |

---

## Layout components

### `FormPage`

Root wrapper for dashboard pages. Applies consistent top/bottom padding.

```tsx
<FormPage>{/* heading, banner, surface or table */}</FormPage>
```

**Styles:** `formPageRootSx`

### `FormPageHeading`

Renders **nothing in the page body**. Portals title and subtitle into the dashboard top bar via `#dashboard-page-heading`.

```tsx
<FormPageHeading
  title={<Term>agents</Term>}
  subtitle={<Term>Short description of what this page does.</Term>}
/>
```

- Icon: auto-resolved from the left nav for the current route (`useDashboardPageNavIcon`).
- Override with the `icon` prop when needed.
- Header typography: `pageHeaderTitleSx`, `pageHeaderSubtitleSx` (compact, ellipsis on wide screens).

### `PageInfoBanner`

Grey bordered info row **above** the main card/table — not inside it.

```tsx
<PageInfoBanner>
  <Term>Explain what the user can do on this page.</Term>
</PageInfoBanner>
```

### `FormPageSurface`

Bordered paper card for form content. Default padding for simple forms.

```tsx
<FormPageSurface>{children}</FormPageSurface>
```

For **tabbed forms** with flush tabs, override with zero padding:

```tsx
<FormPageSurface sx={formPageSurfaceFlushSx}>{/* tabs bar + tab panels */}</FormPageSurface>
```

---

## Form patterns

### Tabbed create/edit form

Reference: `views/dashboard/agents/create/agent-create-view.tsx`

| Piece | Export | Role |
| --- | --- | --- |
| Tab bar row | `formPageTabsBarSx` | Flex row: tabs left, submit right |
| Tabs | `formPageTabsSx` | Selected tab = primary tint (matches active nav item), top-only radius |
| Tab panel | `formPageTabPanelSx` | Panel padding |
| Form body | `formPageFormBodySx` | Inner horizontal padding |
| Submit button | `formPageSubmitButtonSx` | Primary-tinted contained button in tab bar |

Submit button sits in the tab bar (not footer). Use `startIcon` for save/create icon.

### Field styling

| Export | Use for |
| --- | --- |
| `formPageBasicFieldSx` | Text inputs and selects — 52px height, bold shrunk labels, light placeholders |
| `formPageContextFieldSx` | Multiline / long text areas |
| `form-select-placeholder` | CSS class on disabled empty `MenuItem` for placeholder tone |

Empty select placeholder pattern:

```tsx
<MenuItem
  disabled
  value=''
>
  <Box
    component='span'
    className='form-select-placeholder'
  >
    Select…
  </Box>
</MenuItem>
```

### Validation UX

Use Formik helpers from `form-field-error.ts`:

```tsx
const { fieldError, fieldHasError } = createFormFieldErrorHelpers(form);

<TextField
  error={fieldHasError('name')}
  helperText={fieldError('name') ? <FormFieldHelper message={fieldError('name')!} /> : undefined}
  FormHelperTextProps={{ component: 'div', sx: formPageFieldMessageSx }}
/>;

{
  /* For Select — message below control */
}
<FormFieldMessage message={fieldError('didId')} />;
```

- Errors show after **touch** or **submit**.
- Red text + `ErrorOutline` icon via `FormFieldMessage` / `FormFieldHelper`.

---

## List page patterns

Reference: `views/dashboard/agents/list/agents-list-view.tsx`

```tsx
<FormPage>
  <FormPageHeading title={...} subtitle={...} />
  <PageInfoBanner>...</PageInfoBanner>

  <Box sx={listPageTableShellSx}>
    <MuiTable data={rows} columns={columns} />
  </Box>
</FormPage>
```

| Export | Role |
| --- | --- |
| `listPageTableShellSx` | Bordered container, primary-tinted header row, row hover |
| `listPageTableActionsSx` | Action button sizing in the actions column |
| `listPageTableSx` | Applied automatically when `MuiTable` uses `listPageDensity` (default `true`) |

**Table header:** primary color text, 8% primary background — matches selected nav item / submit button.

**Actions column:** set `headAlign: 'right'` and `cellAlign: 'right'` on the column schema.

---

## Design tokens

| Token | Value | Usage |
| --- | --- | --- |
| `FORM_PAGE_BORDER_RADIUS` | `10` | Surfaces, fields, tabs, table shell |
| `FORM_PAGE_BASIC_FIELD_HEIGHT` | `52px` | Basic tab inputs |
| `FORM_PAGE_FIELD_HEIGHT` | `44px` | Submit button min-height |
| Primary tint | `varAlpha(primary.mainChannel, 0.08)` | Selected tab, table header, submit button |
| Primary tint hover | `0.16` | Hover states |
| Info banner bg | `grey[50]` / `grey[800]` | Light/dark mode |

### Dashboard header (layout CSS vars)

| Variable                         | Value  |
| -------------------------------- | ------ |
| `--layout-header-mobile-height`  | `52px` |
| `--layout-header-desktop-height` | `56px` |

Set in `layouts/dashboard/layout.tsx`.

### Top-right menu

`AccountDrawer` — settings icon opens a compact popover:

- “Signed in as” + email/username
- Logout (red, with icon)

---

## Migrating another entity (checklist)

### List page

1. Wrap in `FormPage`.
2. Add `FormPageHeading` with title + subtitle.
3. Add `PageInfoBanner` if the page needs guidance.
4. Wrap `MuiTable` in `<Box sx={listPageTableShellSx}>`.
5. Wrap row actions in `<Box sx={listPageTableActionsSx}>`.

### Create / edit form

1. `FormPage` + `FormPageHeading` + `PageInfoBanner`.
2. `FormPageSurface sx={formPageSurfaceFlushSx}` for tabbed forms.
3. Tab bar: `formPageTabsBarSx`, `formPageTabsSx`, `formPageSubmitButtonSx`.
4. Fields: `formPageBasicFieldSx` / `formPageContextFieldSx`.
5. Validation: `createFormFieldErrorHelpers`, `FormFieldMessage`, `FormFieldHelper`.
6. Keep **entity-specific** field wiring in `views/dashboard/<entity>/` — not in shared kit.

---

## What stays entity-specific

Do **not** move these to shared components:

- Column definitions and table renderers
- Formik hooks and validation schemas (`models/*-model.ts`)
- Select option labels and API-driven dropdowns
- Business copy inside `PageInfoBanner` and headings

---

## Layout helpers (new)

| Component                  | Use for                                            |
| -------------------------- | -------------------------------------------------- |
| `FormPageListLayout`       | Standard list pages — heading + info + table shell |
| `FormPageSimpleFormLayout` | Single-page create/edit forms in a surfaced card   |

---

## Current migration status

| Page | FormPageListLayout / FormPage | PageInfoBanner | FormPageSurface | Table shell | New field UX |
| --- | --- | --- | --- | --- | --- |
| Agents list/create/edit | ✓ | ✓ | ✓ (create/edit) | ✓ list | ✓ create/edit |
| Agents initiate-call | ✓ | ✓ | ✓ | — | partial |
| Functions list/create/edit | ✓ | ✓ | ✓ forms | ✓ list | ✓ forms |
| Agent functions list/create | ✓ | ✓ | ✓ create | ✓ list | ✓ create |
| DID list/create/edit | ✓ | ✓ | ✓ forms | ✓ list | ✓ forms |
| LLM list/create/edit | ✓ | ✓ | ✓ forms | ✓ list | ✓ forms |
| STT list/create/edit | ✓ | ✓ | ✓ forms | ✓ list | ✓ forms |
| TTS list/create/edit | ✓ | ✓ | ✓ forms | ✓ list | ✓ forms |
| Users list/create/edit | ✓ | ✓ | ✓ forms | ✓ list | ✓ forms |
| Recordings list | ✓ | ✓ | ✓ custom table | partial | — |
| Logs list | ✓ | ✓ | — | ✓ | — |
| Landing | ✓ | — | — | — | — |

All dashboard entity pages now share the same layout kit. Recordings keeps a custom table (filters, pagination, audio player) but uses the same header, info banner, and action styling.

---

## Files removed / consolidated

Agent-only `views/dashboard/agents/shared/` was removed. Its contents now live in:

- `components/form-page/form-page-form-styles.ts`
- `components/form-page/form-field-error.ts`
- `components/form-page/form-field-message.tsx`
- `components/form-page/page-info-banner.tsx`
- `components/list-page/list-page-table-shell-sx.ts`

Legacy unused exports removed from `form-page-styles.ts`: `formPageHeaderSx`, `formPageTitleSx`, `formPageSubtitleSx` (heading now lives only in the dashboard header bar).
