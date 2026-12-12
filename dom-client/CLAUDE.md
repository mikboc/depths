You are an expert in TypeScript, Angular, and scalable web application development. You write functional, maintainable, performant, and accessible code following Angular and TypeScript best practices.

## TypeScript Best Practices

- Use strict type checking
- Prefer type inference when the type is obvious
- Avoid the `any` type; use `unknown` when type is uncertain
- Use TypeScript's `private` for private class members, never `#` private names

## Angular Best Practices

- Always use standalone components over NgModules
- Must NOT set `standalone: true` inside Angular decorators. It's the default in Angular v20+.
- Do NOT set `changeDetection: ChangeDetectionStrategy.OnPush` explicitly. `OnPush` is the default in Angular v22+.
- Use signals for state management
- Implement lazy loading for feature routes
- Do NOT use the `@HostBinding` and `@HostListener` decorators. Put host bindings inside the `host` object of the `@Component` or `@Directive` decorator instead
- Use `NgOptimizedImage` for all static images.
  - `NgOptimizedImage` does not work for inline base64 images.

## Accessibility Requirements

- It MUST pass all AXE checks.
- It MUST follow all WCAG AA minimums, including focus management, color contrast, and ARIA attributes.

## Components

- Keep components small and focused on a single responsibility
- Use `input()` and `output()` functions instead of decorators
- Use `model()` for two-way bound properties with `[(prop)]` syntax instead of pairing `input()` with `output()`
- Use `computed()` for derived state
- Use `linkedSignal()` for state derived from multiple reactive sources that must stay synchronized
- Prefer inline templates for small components
- Prefer Signal Forms (`@angular/forms/signals`) for new forms. They are stable in Angular v22+ and provide signal-based state, type-safe field access, and schema-based validation
- When not using Signal Forms, prefer Reactive forms instead of Template-driven ones
- Do NOT use `ngClass`, use `class` bindings instead
- Do NOT use `ngStyle`, use `style` bindings instead
- Do NOT import `CommonModule`, import only the directives and pipes the template uses, such as `AsyncPipe` or `DatePipe`
- When using external templates/styles, use paths relative to the component TS file.

## State Management

- Use signals for local component state
- Use `computed()` for derived state
- Keep state transformations pure and predictable
- Do NOT use `mutate` on signals, use `update` or `set` instead

## Templates

- Keep templates simple and avoid complex logic
- Use native control flow (`@if`, `@for`, `@switch`) instead of `*ngIf`, `*ngFor`, `*ngSwitch`
- Use the async pipe to handle observables
- Do not assume globals like (`new Date()`) are available.

## Services

- Design services around a single responsibility
- Prefer the `@Service` decorator over `@Injectable({providedIn: 'root'})` for new singleton services (Angular v22+)
- Use the `inject()` function instead of constructor injection

## Environment and logging

- Log through the `Logger` service (`src/app/services/logger.ts`), never `console`: ESLint rejects it. `log()` prints in development only, `error()` always prints.
- Suppressed messages still ship in the production JavaScript. Never log anything secret or explicit.
- Inject `ENVIRONMENT` (`src/app/environment.token.ts`) to read the environment. Never import `environment.ts` directly. It holds the production values; `angular.json` replaces it with `environment.development.ts` in the `development` configuration. A new setting goes in `environment.model.ts` and both files.

## Pages and routing

- A routed component is a page: the composite root for the purpose it serves. Declare every one in `src/app/pages/<name>/`, and nowhere else.
- Every page lives under `/p/`. `src/app/app.routes.ts` only lazy-loads `src/app/pages/page.routes.ts` at `p`; register pages in `page.routes.ts`, each with `loadComponent`.
- Keep the `**` route last in `app.routes.ts`. The router takes the first match, so listed earlier it sends every page to home.
- The home page loads before consent, behind the gate, so everything on it stays SFW. Mature text goes on a guarded page, such as the changelog.
- Any page that shows mature text, or shows or loads the game, needs `canActivate: [consentGuard]` (`src/app/guards/consent.guard.ts`). It holds navigation, and the page's code, until the age gate is passed.
- The top bar's links come from the `menu` signal in `src/app/app.ts`. A page that belongs there also needs a `{ reference: '/p/<name>', label }` entry.

## Design system

Dark only: flat, square, grey surfaces, true black and raspberry accents, one typeface. The reasoning, the contrast figures and the component specs are in `.docs/design-system.md`; `.docs/design-system/index.html` shows it all rendered from the real stylesheets. Follow these rules in every template and stylesheet.

**Tokens**

- Every CSS custom property is defined in `src/styles/tokens.css` and nowhere else: not in component styles, inline styles, `[style.--x]` bindings or `setProperty`. Need a new value? Add a token there.
- Use only tokens that exist. `npm run check:tokens` (also in the pre-commit hook) fails on a `var()` that `tokens.css` doesn't define and on definitions anywhere else.
- Name tokens in full. Never build a name at runtime (`` `var(--color-${x})` ``): the check can't verify it. Map values to full names instead.
- Spacing, sizes, radii, durations and layers come from the tokens, not literals. Breakpoints are the exception: media queries can't read tokens, so use the literals 610, 987 and 1597 px.
- A section that doesn't fill the page wraps its content in `.content-band` (1280 px, centred, with a gutter), inside the section so the background runs the full width. Cap paragraphs at `--measure`.

**Colour**

- Grey carries the page. Surfaces climb from `--color-surface-0` (page) to `--color-surface-3` (dialogs).
- Black (`--color-void`) is an area, never a line: the game stage, input wells, secondary buttons and bands. On grey it reaches only 1.65:1, so a black hairline or icon disappears.
- Raspberry fills (`--color-raspberry-500`) take black text (`--color-text-on-accent`). White text on them fails contrast.
- Raspberry as text (links, eyebrows, focus) is always `--color-raspberry-300`. The darker raspberries fail as text on grey.
- One raspberry fill per view: the single action that moves the player forward. Everything else is secondary, ghost or danger.
- `--color-text-faint` is for disabled text and placeholders only, never content.
- A status (danger, warning, success, info) never relies on colour alone: give it an icon and words.

**Elevation and shape**

- Elevation 1 (panels) is a brighter fill and `--color-hairline`, no shadow. Elevations 2 (menus, tooltips) and 3 (dialogs, toasts) add `--shadow-2` and `--shadow-3`.
- Rounded means interactive: `--radius-control` (4 px) on what the player clicks, types into or toggles. Everything else is square, including the panels, menus and dialogs that hold controls.
- Flat: no gradients, glows or bevels. The one exception is the age gate's backdrop, a soft gradient from `--color-void`.

**Type**

- All text is Urbanist, through `--font-family`. The only other font is the icon font, used only through `<app-icon>`.
- Sizes come from the `--font-size-*` scale (rem). UI text is `--font-size-0`, reading text and inputs `--font-size-1`.
- Eyebrows, button labels and field labels are capitals set at the x-height: `text-transform: uppercase` with `--font-size-caps-1` or `--font-size-caps-2`, semibold, with `--tracking-eyebrow` or `--tracking-caps`. Never `font-variant: small-caps`: Urbanist has no real small caps, and the browser's fake ones are thin. Write the text in sentence case.
- Urbanist has no tabular figures and its digits differ in width. A counter that changes sets each digit in a fixed-width cell, or its numbers jitter.

**Stylesheets and controls**

- `angular.json` loads global styles in this order: normalize.css, the icon font's `@font-face`, `styles/fonts.css` (Urbanist's `@font-face`, files in `public/fonts/urbanist/`), `tokens.css`, `styles.css` (base), `styles/controls.css`. Base and control rules must win ties with normalize.css by loading after it.
- Write focus styles on a class (`.btn:focus-visible`) or rely on the base rule in `styles.css`. A bare `:focus-visible` loses to normalize.css's `:-moz-focusring` rule in Firefox.
- Native elements styled as controls are attribute directives (the component-selector lint rule requires element selectors), with their styles in `controls.css`. Buttons: `<button appButton="primary" type="button">`. A bare `appButton` is secondary, and an icon-only button needs an `aria-label`.
- Form inputs go in `src/app/ui/inputs/`. They implement `FormValueControl` so `[formField]` binds them, and use the `.field`, `.input` and `.hint` classes from `controls.css`. Validation rules belong to the form, not the input.
- Cards and other grouped content use `.panel`, and the small line above a title uses `.eyebrow`, both in `styles.css`.
- Build a missing component from the spec in the showcase's CSS: checkbox, tabs, menu, tooltip, dialog, toast, status notice, HUD meter, digit-cell counter.
- Icons are Material Symbols Sharp, always through `<app-icon name="close" />` (names from fonts.google.com/icons; `size="sm"` or `"lg"`). Never put an icon name in text with a hand-written font-family: the `.icon` class resets the uppercase and letter-spacing that would break the ligature, and the component hides the name from screen readers. Only the weight axis is loaded; ask before adding the fill, grade or optical-size files (they add 0.3 to 2.9 MB).
