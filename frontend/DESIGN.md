# HodlHub Design System & UI Guidelines

## 1. Visual Direction

- **Aesthetic:** Minimal Monochrome + Data (Vercel / shadcn neutral).
- **Accent:** Pure monochrome black/white primary chrome (`bg-primary text-primary-foreground`).
- **Color discipline:** Keep all navigation, buttons, cards, and chrome strictly neutral. Reserve color exclusively for **financial data** — emerald for gains (`positive`), rose for losses (`negative`), coin brand icons, and chart series (`--chart-1..5`).
- **Exception:** The brand logo keeps its own colors. See section 7.
- **Priority rule:** Always choose consistency, clarity, and clean code over preserving quirky legacy layouts or inconsistent button/spacing sizes.

## 2. Component Ownership

Folder structure, naming and import rules live in [AGENTS.md](./AGENTS.md). `src/components/ui/` is **100% pure shadcn/ui**: never add custom files or edits there, so it can be re-synced at any time.

### Updating shadcn/ui components

Run from `frontend/`:

```bash
npm run ui:update
```

If you add a new shadcn primitive (`npx shadcn add <name>`), add its name to the `ui:update` script in `package.json` so it stays in sync.

## 3. Tokens & Color Rules (`src/index.css`)

- **Ban hardcoded colors** (`#hex`, `text-red-*`, `text-green-*`, `bg-gray-*`) in feature components.
- Use semantic tokens only:
  - Surfaces: `bg-background`, `bg-card`, `bg-muted`, `bg-popover`, `bg-sidebar`
  - Text: `text-foreground`, `text-muted-foreground`
  - Borders: `border-border` (`1px` subtle hairlines; prefer surface + border contrast over heavy shadows)
  - Primary / destructive: `bg-primary`, `bg-secondary`, `text-destructive`, `bg-destructive`
  - Finance P&L: `text-positive`, `bg-positive-subtle`, `text-negative`, `bg-negative-subtle`
  - Charts: `var(--chart-1)` through `var(--chart-5)`
  - Logo only: `fill-brand-blue`, `fill-brand-yellow`, `fill-brand-plum`, `fill-brand-purple`

## 4. Typography & Numeric Precision

- **Font:** `Inter Variable` (`@fontsource-variable/inter`).
- **Numbers:** Apply `tabular-nums` to **every** price, portfolio balance, quantity, percentage, and date/time figure so columns align and never jitter on updates.
- **Scale:**
  - Hero KPI balance: `text-3xl sm:text-4xl font-semibold tracking-tight tabular-nums`
  - Page / dialog title: `text-lg font-semibold tracking-tight`
  - Card / section title: `text-sm font-semibold`
  - Body / table cell: `text-sm`
  - Labels / metadata / captions: `text-xs text-muted-foreground`

## 5. Icons & Controls Consistency

- **One icon provider:** `lucide-react` exclusively for all UI icons (`h-4 w-4` default inside buttons/menus, `h-3.5 w-3.5` inside compact controls/badges). Custom SVGs are only for the HodlHub brand logo and cryptocurrency icons.
- **Button sizes:**
  - Standard page/dialog CTAs: `size="default"`
  - Compact toolbar/table controls: `size="sm"` or `size="icon-sm"`
  - Never mix arbitrary `p-6`, `h-[319px]`, or one-off pixel dimensions on buttons or dialogs.
- **Layout:** Use plain Tailwind `flex` / `grid` utilities. Do not create wrapper components like `<Flex>` or magic `h-[calc(100vh-...)]` offsets.

## 6. Standard Patterns for All 5 UI States

Every data view and form must handle all five states consistently:

1. **Loading:** Render layout-matching shadcn `<Skeleton />` blocks (sidebar, KPI cards, chart area, table rows) instead of full-screen spinners. The one exception is `<PageLoader />`, for the moment before we know which page to show. Never use it inside a page.
2. **Empty:** Render `<EmptyState />` from `components/shared/empty-state.tsx` with a single icon, concise title, 1-sentence guidance, and one primary CTA.
3. **Query / Runtime Errors:**
   - App root is wrapped in `<ErrorBoundary />` (`components/shared/error-boundary.tsx`).
   - Every `useQuery` view checks `isError` and renders `<ErrorState onRetry={refetch} />` (`components/shared/error-state.tsx`) — never silently fall back to an empty state on error.
4. **Form Validation & API Errors:**
   - Never apply fixed heights or `overflow-hidden` to dialogs.
   - Render field errors inline beneath the input (`text-xs text-destructive`) using shadcn `Field` primitives.
   - Render server-side form errors inside the form using shadcn `<Alert variant="destructive">`.
5. **Mutations:**
   - Disable the submit button with an inline spinner while pending.
   - Confirm destructive deletes with an explicit dialog and `variant="destructive"` button.
   - Use Sonner toasts (`toast.success` / `toast.error`) for completed or background actions — never as the sole indicator of form validation errors.

## 7. Brand

- **Logo:** the colorful pixel "HodlHub", `<BrandLogo />`. Use it wherever there is room: headers, footer, open sidebar, email, link preview.
- **Short logo:** the blue pixel "HODL", `<BrandShortLogo />`. Use it where the logo doesn't fit: browser tab, phone home screen, closed sidebar, page loader.
- **Never** replace them with a letter in a box, set the name in another font as a logo, or change their colors. Dark mode has a brighter plum and purple, because the original ones are hard to see on black.
- **Sizes:** use the normal Tailwind sizes: `h-3.5` for the logo, `size-6` or `size-12` for the short logo.
- **Only for the logo:** the pixel letters and the `brand-*` colors. Text stays in Inter, and buttons stay black and white.
- **Files outside the app:** `public/icon.ico`, `apple-touch-icon.png`, `link-preview.png` and `email-header.png`, and the logos for the README in `.github/`. Change them together with the components.
- **Loading screen:** `index.html` has a copy of `<PageLoader />` and the short logo, shown until the app starts. Change both together, or the logo jumps while the app loads.
