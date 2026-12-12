# Design system

The client's look: flat and square, dark only. Grey surfaces carry the page, true black holds the game stage and every well, and raspberry marks the one thing on screen that wants the player's hand. One typeface, Urbanist, on golden-ratio steps.

This document holds the reasoning. The rules agents follow are the short list in `dom-client/CLAUDE.md`, under **Design system**.

## Where things are

| What                     | Where                                                                               |
| ------------------------ | ----------------------------------------------------------------------------------- |
| Tokens (every value)     | `dom-client/src/styles/tokens.css`                                                  |
| Base element styles      | `dom-client/src/styles.css`                                                         |
| Control styles           | `dom-client/src/styles/controls.css`                                                |
| UI directives and icon   | `dom-client/src/app/ui/`                                                            |
| Font files and licence   | `dom-client/public/fonts/urbanist/`, declared in `dom-client/src/styles/fonts.css`  |
| Showcase (living sample) | `.docs/design-system/index.html`                                                    |
| Token check              | `tools/check-css-tokens.mjs`, run by `npm run check:tokens` and the pre-commit hook |

**The showcase** loads the client's real stylesheets, so it shows the system as the app renders it. Run `npm ci` first (it links `node_modules/normalize.css` and the icon font), then open `.docs/design-system/index.html` in Chrome straight from disk. That was tested; other browsers may refuse to load fonts from `file:` URLs, in which case serve the repo root over HTTP. The app declares Urbanist in `src/styles/fonts.css`, from `/fonts/`, which only its own server resolves. The showcase skips that file and declares its own `@font-face` for the same files. Both can't be loaded at once: a second `@font-face` with the same descriptors doesn't replace the first, so Chrome would still try the unreachable one. Components the client hasn't built yet (checkboxes, tabs, overlays, HUD) are specified in the showcase's own CSS, which is the starting point when one is built.

## Tokens and the token check

Every CSS custom property is defined in `tokens.css` and nowhere else. `tools/check-css-tokens.mjs` reads every tracked or untracked `.css`, `.scss`, `.html` and `.ts` file that `.gitignore` doesn't exclude, and fails when:

- a custom property is defined outside `tokens.css` (`--x:` in a rule or style string, a quoted `'--x'` key, `setProperty('--x')`, `[style.--x]`, `@property --x`)
- `var()` names a property that `tokens.css` doesn't define, fallback or not
- a token name is built at runtime (`` `var(--color-${x})` ``, `'var(--color-' + x`), because the check can't verify it

It catches invented token names and keeps one source of truth. It's a text scan, not a CSS parser: comments are ignored, and plain text that merely looks like a token (a `--port` flag, `--x` in prose) isn't reported, because only definitions and `var()` count.

## Colour

Colours were chosen in OKLCH and checked against WCAG 2.2 AA: 4.5:1 for text, 3:1 for control edges and the focus ring. The showcase works the ratios out live from `tokens.css`.

**Neutrals.** Four surfaces climb in even OKLCH lightness steps from `#353232` (surface-0, the page) to `#494546` (surface-3, dialogs). Each carries a faint raspberry tint (chroma 0.005, hue 4) so grey and accent read as one family. Elevation 1 is a brighter fill and a hairline; elevations 2 and 3 add a shadow. Shadows only start once something floats above the page.

**Black is an area, never a line.** True black (`--color-void`) against the page is 1.65:1, too low for a hairline or an icon to read, and below the 3:1 WCAG asks of meaningful UI parts. Black is used as areas: the game stage, input wells, secondary buttons, and bands.

**Raspberry.** The fill is `#ED3179` (raspberry-500) with **black** text, 5.3:1. White text on it fails (3.9:1). Pressed is raspberry-600 (black text 4.75:1), hover raspberry-400. Raspberry used as text (links, eyebrows, the focus ring) is always raspberry-300 `#FE9CB5`, which passes 4.5:1 on every surface down to surface-3 (4.78:1) and on black (10.6:1). One raspberry fill per view: it marks the action that moves the player forward.

**Text.** text-strong (headings), text (body), text-muted (secondary, 5.4:1 on surface-3), text-faint (disabled and placeholders only, never content), text-on-accent (black).

**Status.** Danger `#FF9B6D` sits on the orange side of red so it doesn't read as raspberry; warning, success and info complete the set. All four pass 4.5:1 as text on every surface and take black text as fills. A status never relies on colour alone: every message has an icon and words.

## Type

**One text family: Urbanist** (icons use their own font, see **Icons**), variable weight 100 to 900, self-hosted as two woff2 subsets (Latin, 27.7 KB; Latin Extended, 16.6 KB) taken from Google Fonts' build of the open-source font. They live in `dom-client/public/fonts/urbanist/`, declared in `src/styles/fonts.css`, and are served as they are at `/fonts/urbanist/`, next to the SIL Open Font License (`OFL.txt`) that travels with them. `index.html` preloads the Latin file so the download starts before the stylesheet is read; the Latin Extended file loads only when a page uses one of its characters. The file names carry no content hash, so give a changed font file a new name, or browsers may keep the cached one.

The font file was inspected before choosing it:

- **No true small caps.** Its OpenType substitution features are `aalt ccmp frac ordn sinf subs sups`; there is no `smcp` or `c2sc`. `font-variant-caps: small-caps` would make the browser synthesise them by shrinking capitals, which come out thin and light. Eyebrows, button labels and field labels are therefore **capitals set at the x-height**: `text-transform: uppercase` at a size of step × 5/7, from Urbanist's x-height (0.5 em) over its cap height (0.7 em). Write the source text in sentence case and let CSS uppercase it, so screen readers read words, not letters.
- **No tabular figures**, and the digits have different widths (a `1` is 530 units, a `0` is 1191). `font-variant-numeric: tabular-nums` does nothing. A counter that changes sets each digit in a fixed 0.6 em cell, or its numbers jitter; the showcase's HUD panel shows both.
- **Dosis** was considered as a fallback and has the same two gaps, plus rounded terminals that fight the square look.
- Coverage is Latin, Latin-1 and most of Latin Extended-A. There is no Cyrillic or Greek: a localisation into those scripts would need another font.

**Scale.** Sizes step by √φ (1.272) from 10 pt, so every second step is the golden ratio. Pure φ steps jump from 13.3 px straight to 21.6 px, leaving no size for reading text or subheads; the half steps fill that gap. Sizes are in rem, so the reader's own font-size setting still scales them.

| Token            | px   | Use                   |
| ---------------- | ---- | --------------------- |
| `--font-size-n1` | 10.5 | Fine print only       |
| `--font-size-0`  | 13.3 | UI, hints, HUD (10pt) |
| `--font-size-1`  | 17.0 | Reading text, inputs  |
| `--font-size-2`  | 21.6 | Heading 4             |
| `--font-size-3`  | 27.4 | Heading 3             |
| `--font-size-4`  | 34.9 | Heading 2             |
| `--font-size-5`  | 44.4 | Heading 1             |
| `--font-size-6`  | 56.5 | Display               |
| `--font-size-7`  | 71.8 | Display, large        |
| `--font-size-8`  | 91.4 | Title screen          |

Weights: light 300 for display, regular 400 for body, medium 500 for UI, semibold 600 for headings and capitals. Line heights: 1.1 for headings, 1.272 (√φ) for UI, 1.618 (φ) for reading text. Reading text is at most `--measure` (66ch) wide. `ch` is the width of a "0", which is wide in Urbanist, so that holds about 87 average characters. Don't go wider: 70ch is already about 94, and 90ch about 120.

## Space, sizes and motion

Spacing is the golden ratio from 2 px, rounded to whole pixels, which gives the Fibonacci numbers: 2, 3, 5, 8, 13, 21, 34, 55, 89, 144. The same numbers set control heights (34 px, 55 px for large buttons), checkbox size (21 px), icon sizes (13, 21, 34 px), shadow offsets and blurs, motion durations (89, 144, 233, 377, 610 ms) and z-index layers (13 HUD, 21 sticky, 34 overlays, 55 dialogs, 89 toasts). Under `prefers-reduced-motion` every duration token is 0.

**Content band.** Sections that don't fill the page keep their content in `.content-band` (`styles.css`): centred, at most `--content-width` (1280 px), with a 21 px gutter on small screens. It goes inside the section, so the background still runs the full width. Paragraphs inside it are capped at `--measure`.

Breakpoints are 610, 987 and 1597 px. They are literals, because media queries can't read custom properties.

## Shape

**Rounded means interactive.** Anything the player can click, type into or toggle has 4 px corners (`--radius-control`). Everything else is square, including the panels, menus and dialogs that hold controls, meters and swatches. No glows or gradients: the look is flat. The one exception is the age gate's backdrop, a soft gradient rising out of true black, because it stands in front of the site rather than in it.

## Stylesheet order and normalize.css

`dom-client/angular.json` loads global styles in this order:

1. `normalize.css` (v8.0.1, from `node_modules`)
2. `@fontsource-variable/material-symbols-sharp/index.css`: the icon font's `@font-face`, nothing else
3. `src/styles/fonts.css`: Urbanist's `@font-face`, nothing else
4. `src/styles/tokens.css`
5. `src/styles.css`
6. `src/styles/controls.css`

Base styles load after normalize.css and override what clashes with the system. Line numbers refer to `node_modules/normalize.css/normalize.css`:

| normalize.css                                                    | Base style                                                                                                                          |
| ---------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| `button:-moz-focusring { outline: 1px dotted ButtonText }` (218) | Focus rule at specificity (0,2,0) ties with `[type='button']:-moz-focusring` and wins by order, so Firefox shows the raspberry ring |
| Form controls `line-height: 1.15; font-size: 100%` (160)         | `line-height: var(--leading-ui)`; controls set their own sizes                                                                      |
| `h1 { font-size: 2em; margin: 0.67em 0 }` (40)                   | Heading sizes and margins from the scale                                                                                            |
| `code, kbd, samp, pre` in monospace (65, 105)                    | Urbanist: one family                                                                                                                |
| `small { font-size: 80% }` (117), `b, strong { bolder }` (95)    | `--font-size-0`; semibold 600                                                                                                       |
| `[type='search'] { outline-offset: -2px }` (292)                 | The focus rule sets its own offset                                                                                                  |
| `hr { box-sizing: content-box }` (54)                            | Left as is: base sets border-box on everything, but the element selector outranks `*`. A zero-height rule looks the same either way |

A focus style written as a bare `:focus-visible` (0,1,0) would lose to normalize.css in Firefox. Write focus rules on a class (`.btn:focus-visible`) or through the base rule.

## Components

**Button** (`../dom-client/src/app/ui/button/button.ts`) is an attribute directive on a native `<button>` or `<a>`. Angular-eslint requires component selectors to be elements (`eslint.config.mjs`), so styled native elements are directives, and their styles live in `controls.css`.

```html
<button appButton="primary" type="button">Descend</button>
<button appButton type="button">Inventory</button>
<!-- secondary is the default -->
<button appButton="ghost" type="button">Cancel</button>
<button appButton="danger" type="button">Abandon run</button>
<button appButton="primary" size="lg" type="button">Descend</button>
<button appButton="ghost" iconOnly type="button" aria-label="Close">
  <app-icon name="close" />
</button>
<button appButton type="button"><app-icon name="backpack" />Inventory</button>
```

Primary is a raspberry fill with black text, one per view. Secondary is a black area that warms to raspberry on hover. Ghost has no fill until touched. Danger is outlined until hovered, then filled.

**Text field**: a label in small capitals (muted, like a button label in size and tracking), a black well with a 3:1 edge, and a hint or error below. The `.field`, `.input` and `.hint` classes live in `controls.css`.

**Age selector** (`../dom-client/src/app/ui/inputs/age-selector/age-selector.ts`) is a masked birthdate text field for Signal Forms. It types as DD/MM/YYYY, with the order always shown as the hint. Its value is a `Date` at midnight UTC, or `null` until the date is complete and real, so build the dates passed to `minDate` and `maxDate` at midnight UTC too. The age limit belongs to the form.

```html
<app-age-selector label="Date of birth" [formField]="form.birthdate" />
```

**Panel** (`.panel` in `styles.css`) is elevation 1: a brighter fill and a hairline, square, 21 px of padding. Cards are panels. **Eyebrow** (`.eyebrow`, same file) is the small raspberry line above a title.

**Timeline** (`<app-timeline>`, `../dom-client/src/app/ui/timeline/timeline.ts`) lists dated cards, newest first: a 2 px line down the left and a square marker level with each card's date. The newest marker is raspberry, the rest grey. Cards are as wide as the reading width plus their padding.

Built when a screen first needs them, from the showcase's CSS: checkbox, tabs, menu and tooltip (elevation 2), dialog and toast (elevation 3), inline status notices, HUD meters, and the digit-cell counter.

## Icons

Icons are **Material Symbols Sharp**, from `@fontsource-variable/material-symbols-sharp`. It is an icon font, the one exception to the single-family rule; its sharp corners suit the square look. Use it through the `Icon` component (`../dom-client/src/app/ui/icon/icon.ts`), named as on [fonts.google.com/icons](https://fonts.google.com/icons):

```html
<app-icon name="close" /> <app-icon name="skull" size="lg" />
```

- **Weight axis only.** `index.css` loads the variable font with its weight axis (100 to 700), one 693 KB woff2, downloaded the first time an icon renders, not with the page. The package also ships fill, grade and optical-size axes (up to 3.6 MB for all four); add one only when a design needs it.
- **Weight 300** (`--icon-weight`), lighter than the font's default 400, so icons sit with Urbanist's text weights.
- **Sizes** 13, 21 and 34 px (`size="sm"`, default, `size="lg"`; `--icon-sm`, `--icon-md`, `--icon-lg`). The colour is the surrounding text colour.
- **Ligatures.** The font turns a name (`close`) into its glyph. The `.icon` class undoes what a button label does to text, because uppercase breaks the name and Chrome turns ligatures off when letter-spacing isn't 0. It also clips to a 1 em box, so the name doesn't flash at full width while the font loads.
- **Decorative.** The component sets `aria-hidden="true"`, or screen readers would read the name out. An icon-only button needs an `aria-label`; a status icon sits next to words that carry the meaning.
- The package (5.3.12) was vetted before install: no advisories in the GitHub Advisory Database, no dependencies, no install scripts, OFL 1.1, and `npm audit` clean. Its CSS defines no custom properties.
