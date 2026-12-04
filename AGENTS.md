# jruz.io

Personal static website deployed to Nomad on OVH.

## Tech Stack

- **ReScript** - App code
- **ReScript React** - Prerendered page with lazy loaded islands
- **TypeScript** - Vite plugins, scripts and Playwright tests
- **Vite** - Build tool and dev server
- **regl** - Functional WebGL
- **glslify** - GLSL shader modules
- **Lightning CSS** - CSS transforms and minification

## Architecture

Woodpecker deploys `nomad.hcl` to the platform in `../server`:

- Static files served by static-web-server in container (see `config.toml`)
- Traefik handles TLS termination and routing
- Security headers, CSP, and compression configured in `config.toml`
- The reverse proxy passes headers through unchanged
- No database needed

URLs:

- `jruz.dev` - main site
- `jruz.io` - legacy site route, including the Keybase proof at `/keybase.txt`
- Site redirects are managed in `../server/server/traefik/dynamic.toml`
- `jruz-pr-{number}.jruz.dev` - PR preview deployments

## Code Style

Follow the patterns defined in the respective skills:

- CSS: `Skill(scss)`
- Justfile: `Skill(justfile)`
- Nushell: `Skill(nushell)`
- TypeScript: `Skill(typescript)`

## Directory Structure

```
src/
  Prerender.res     # Renders the complete HTML document and pages/Index.res
  Main.res          # Browser entry: mounts islands and starts the background
  pages/            # Page components
  components/       # React components, including island mounts
  data/             # Shared profile and link data
  lib/
    background/     # WebGL background and its lazy renderer
    island/         # Island ids, loader and mount helper
  bindings/         # ReScript bindings for browser APIs and regl
  style.css         # Styles (native CSS)
  shaders/
    background.vert # Vertex shader
    background.frag # Fragment shader (uses glslify)
plugins/
  vite-plugin-rescript.ts    # Runs rescript build and watch
  vite-plugin-prerender.ts   # Feeds the generated HTML document through Vite
  vite-plugin-profile-markdown.ts # Generates index.md and llms.txt from shared data
  vite-plugin-revision.ts    # Injects the revision meta tag
  vite-plugin-glslify.ts     # Compiles shaders with glslify
dist/               # Build output (deployed to server)
```

ReScript compiles in-source to gitignored `*.res.mjs` files, and genType emits gitignored `*.gen.ts` files.

Content that must stay out of the static HTML goes in an island: add a variant to `lib/island/Island.res`, render `IslandPlaceholder` in the page, and load its component in `lib/island/Islands.res`.

## Commands

- `just --list --list-submodules` lists all recipes.
- `just run` starts the dev server with hot reload at `https://jruz.dev.mini`.
- Worktrees are served at `https://<worktree>-jruz.dev.mini`.
- `just check` runs all checks.
- `just fix` applies lint and format fixes.
- `just test` runs unit tests.
- `just tools::check` runs local config linters.
- `just nushell::test` runs Nushell tests.

## Development

See `docs/icons.md` for site icon generation and review.

Run `just setup`, then `just run`.

After making changes, run `just check` to ensure linting passes.

## Git Worktrees

Worktrees live in parent directory with prefix: `feat-`, `bugs-`, `refa-`, `deps-`, `tool-`.

- Add: `git worktree add ../tool-add-linting && cd ../tool-add-linting && just setup`
- Remove: `git worktree remove ../tool-add-linting`
- List: `git worktree list`

## Testing

Keep HTML assertions in `playwright/client/`, including assertions about `<head>`.

- `playwright/client/index.no-js.spec.ts`: Test the prerendered document with JavaScript disabled.
- `playwright/client/index.spec.ts`: Test JavaScript behavior and visual snapshots.
- `playwright/server/assets.spec.ts`: Test HTTP status codes, headers, and compression.
- `playwright/server/resources.spec.ts`: Test standalone files such as the sitemap and Markdown.

- `just playwright::run` runs the browser tests for the viewports in `playwright.config.ts`.
- `just playwright::run --project lighthouse` runs the local Lighthouse audit.
- `just playwright::update-snapshots` updates the viewport baselines.
- `just lighthouse::local URL` runs Lighthouse in a container against a deployed or local dev URL.
- `just lighthouse::api` runs mobile and desktop PageSpeed Insights audits.
- `just lighthouse::api --mobile` runs only the mobile audit.
- `just lighthouse::api --desktop` runs only the desktop audit.
- Add a URL before the flag to audit a site other than `https://jruz.dev`.
- Use `Skill(chrome)` to debug UI issues in a real browser
