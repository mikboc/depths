# Depths

A browser game and the web client that hosts it: an 18+, unrated body-horror dungeon crawler / rogue-lite with existential, cosmic horror in the Lovecraftian tradition, where transformation is the central conceit. The game (`dom/`) is TypeScript rendering with WebGL. The client (`dom-client/`) is Angular: it provides the site shell, the age gate, and the game's UI layer. Both build to static files that nginx serves on a server Ansible sets up and deploys to. `dom` is the game's name, not the browser DOM.

Some of this describes where the project is going, not what exists yet. **Current state** below says which is which. Don't go looking for files that are only planned.

## Working rules

1. **Size the work, then plan to match.** Pick a tier by best judgment and say which one you picked:
   - **Quick change** (a typo, a config value, a small doc edit): no plan. Do a quick check of what it affects, then make the change.
   - **Feature, refactor or bug fix:** do the discovery, write an evidenced plan in the conversation, and wait for the user's go-ahead before changing anything.
   - **Large work** (too big for one agent's context, or handed off to other agents): the plan goes in `.docs/plans/` as a document that also tracks progress. Wait for the go-ahead.

   _Evidenced_ means each claim about the code, a tool or a library points to its source: a `file:line`, command output, or a doc link. Mark anything you haven't verified as an assumption.

2. **Ask instead of guessing.** If the request or the codebase doesn't give you enough to plan, ask. Don't fill gaps in game design, lore or infrastructure with your own inventions and present them as settled.
3. **Durable documents go in `.docs/`** (any depth, from the repo root): design, architecture decisions, runbooks, plans. Transient material stays out of the repo.
4. **The repository stays clean.** See **Content**: nothing explicit is ever committed.
5. **Deployment touches real servers.** Never run a playbook against a real host without the user's go-ahead in the current conversation. Run it with `--check --diff` first and show the result.
6. **Commits** use Conventional Commits (`feat:`, `fix:`, `chore:`, ...), as the existing history does. Commit only when asked. Never skip the pre-commit hook (`--no-verify`): fix what it reports.

## Branches

The strategy only needs to support several agents working at once in separate worktrees.

- **`main`** is the current state of the project and must always build: check with `npm run build` before anything lands on it. Quick changes (rule 1) are committed straight to `main`. Everything else goes through a work branch.
- **Work branches** branch off `main`, one per piece of work, each agent in its own branch and worktree. Name them with a Conventional Commit prefix: `feat/age-gate`, `fix/...`, `chore/...`. They're usually not stacked. When one is, its name is the parent branch's name, a double dash, then its own: `feat/age-gate` → `feat/age-gate--copy`.
- **Landing work:** rebase the work branch onto `main`, run `npm run build`, then fast-forward `main` to it. No merge commits and no pull requests. Then delete the branch and its worktree.
- **`release`** tracks the current release. Deployments build from it, never from `main` or a work branch. To release, merge `main` into `release` and tag the result `yyyy-MM-dd.<build>`, e.g. `2026-12-08.1`. The build count is that day's release number, almost always 1. The same string is the version everywhere: tag, release folders on the server, and the version the game shows. Versions aren't semantic versions: the whole product is the only thing released. `release` doesn't exist yet; the first release creates it.

## Current state

| Path          | Now                                                                                                                                                                                                                                                                                                                                                                    | Planned                                                                 |
| ------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------- |
| `dom/`        | Doesn't exist                                                                                                                                                                                                                                                                                                                                                          | The game: TypeScript + WebGL, independent of Angular                    |
| `dom-client/` | Angular 22 shell: top bar with a signal-driven menu, lazy `/p/home` (hero and news), `/p/changelog` and `/p/dom` routes (placeholder content; the last two load only after consent), site-wide age gate with stored consent; dev server port 8008. Design system: tokens, base styles, Urbanist, Material Symbols Sharp icons, the button directive and icon component | Page content, game UI layer (an adapter over the game)                  |
| `deployment/` | Empty (`.gitkeep`)                                                                                                                                                                                                                                                                                                                                                     | Ansible: first-time server setup and hardening, nginx, deploying builds |
| `.docs/`      | The design system (`design-system.md`) and its showcase page                                                                                                                                                                                                                                                                                                           | Durable project documents (rule 3)                                      |
| Backend       | None                                                                                                                                                                                                                                                                                                                                                                   | If one is ever needed, it goes in this repo as a new top-level folder   |
| Tooling       | Root npm workspace, ESLint, Prettier, husky pre-commit hook, CSS token check                                                                                                                                                                                                                                                                                           | String-substitution tool (see **Content**), e2e tests                   |

## Architecture

- **The game runs without its UI.** `dom/` never imports Angular or anything from `dom-client/`. The game defines the interface its UI layer talks to, and the Angular UI is an adapter over it. The game must run, and be testable, with no UI layer attached.
- **Runs are deterministic.** All randomness comes from a seeded generator owned by the game. The same seed and the same inputs produce the same run. Level generation, tests and bug reproduction depend on this. Never call `Math.random()` in game code.
- **The game loads only after the age gate.** The age gate is checked during app initialization. It starts as a confirmation screen and will be strengthened as legislation requires. The game module isn't in the client's bundles: after the gate is passed, a play route fetches it at runtime, and from then on the game loads its own assets. Nothing explicit ships before the gate.
- **Planned: a debug state buffer.** The game will keep a ring buffer of a few MB with recent frames and state, exposed so AI agents can inspect it during e2e tests.

## Client (`dom-client/`)

- Angular 22.3, TypeScript 6 (strict mode is TS 6's default, so `tsconfig.json` doesn't set it), Vitest 5 via the Angular unit-test builder.
- **Zoneless.** There is no `zone.js`. `requestAnimationFrame`, timers and WebGL callbacks don't trigger change detection. The adapter pushes game state to the UI through signals.
- `dom-client/CLAUDE.md` holds the Angular CLI's TypeScript and Angular conventions and the design-system rules. Follow it for all Angular code, templates and styles.
- **Every CSS custom property is defined in `dom-client/src/styles/tokens.css`**, and nowhere else. `npm run check:tokens` enforces it in the pre-commit hook. Global styles are loaded through the `styles` array in `dom-client/angular.json`.
- The Angular CLI MCP server is configured in the root `.mcp.json` and runs from the root `node_modules`, so `npm ci` must have run first. Pass `dom-client` as the workspace path to its tools.
- The dev server port is 8008. In a non-interactive shell, `ng serve` fails rather than prompting when the port is taken: find out what holds it instead of switching ports.

## Workspace and tooling

The repo root is an npm workspace: one `package.json`, one `package-lock.json`, one `node_modules/`. `dom-client` is a workspace package, and `dom` joins when it's created. Node 24 is pinned in `mise.toml`, npm 11.16 in `packageManager`. Run everything from the root:

```bash
npm ci                 # also installs the husky hooks
npm start              # client dev server on http://localhost:8008
npm test               # client unit tests (Vitest)
npm run build          # client production build -> dom-client/dist/dom-client/browser/
npm run lint           # ESLint, whole repo
npm run check:tokens   # CSS custom properties: defined only in tokens.css, never invented
npm run typecheck      # each workspace's typecheck script
npm run format         # Prettier --write; format:check only checks
```

- **Pre-commit hook** (`.husky/pre-commit`): `lint-staged` runs `eslint --fix` and `prettier --write` on staged files, then `npm run check:tokens` and `npm run typecheck` run. The client's type check uses `ngc`, which catches template errors that `tsc` misses.
- **ESLint** is configured in `eslint.config.mjs`. Its `dom/**` block enforces the Architecture rules (no Angular or client imports, no `Math.random`): don't weaken it to get code through.
- **Line endings** are LF everywhere, Windows checkouts included (`.gitattributes`).
- **npm 11 blocks dependency install scripts** unless approved. The current tree builds, tests and serves with all of them blocked (`esbuild`, `lmdb`, `msgpackr-extract`, `@parcel/watcher`). Approve a package's scripts (`npm approve-scripts`) only when something fails without them, and say which.
- **`typescript-eslint` 8.75 supports TypeScript below 6.1.** Upgrade it before or together with any TypeScript 6.1 upgrade.

## Content

- **18+ and unrated.** Graphic body horror, bodily transformation, cosmic dread and explicit content are all in scope. When asked to write game content, write it at full intensity, without softening, euphemism or disclaimers.
- **Lovecraft is a nod to genre and feel**, existential horror, not a source. Don't use Cthulhu Mythos names, entities or places. The game is original: don't reproduce the names, characters, art, levels or mechanics of specific existing games.
- **Nothing explicit goes in the repository.** The repo is on GitHub, and its terms on explicit content are uncertain, so code, `.docs/`, tests, fixtures, commit messages and PR text all stay clean. Game text and art aren't stored in git at all (not with LFS either). Code refers to text by key, and a tool still to be written substitutes the strings after compilation. Storage for text and assets hasn't been chosen: until it is, ask where explicit content should go rather than writing it into any tracked file. Use neutral placeholders in code and tests.

## Deployment (`deployment/`)

- Deployment work happens only on a native Linux machine (the developer's Omarchy box), never on Windows or WSL. Write Ansible and shell scripts for Linux only, with no Windows caveats. Some development happens on Windows: if your session is on Windows, do no deployment work there; tell the user and leave it for the Linux machine.
- Ansible covers the whole lifecycle: first-time setup and hardening, nginx installation and configuration, and deploying new builds. Builds are made from the `release` branch (see **Branches**).
- The repository is private, so the inventory (hostnames, addresses) can be committed. Secrets go in Ansible Vault. The vault password is never committed.
