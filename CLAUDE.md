# jruz.io

Personal static website deployed to Hetzner VPS.

## Tech Stack

- **TypeScript** - Type-safe JavaScript
- **Vite** - Build tool and dev server
- **regl** - Functional WebGL
- **glslify** - GLSL shader modules
- **Lightning CSS** - CSS transforms and minification
- **Pug** - HTML templating

## Architecture

This site deploys to the shared infrastructure in `../hetzner`:

- Static files served by static-web-server in container (see `config.toml`)
- Reverse proxy: caddy-docker-proxy handles TLS termination and routing
- Security headers, CSP, and compression configured in `config.toml`
- The reverse proxy passes headers through unchanged
- No database needed

URLs:

- `jruz.io` - main site
- `www.jruz.io` - redirects to apex
- `jruz-pr-{number}.jruz.io` - PR preview deployments

## Code Style

Follow the patterns defined in the respective skills:

- CSS: `Skill(scss)`
- Justfile: `Skill(justfile)`
- Nushell: `Skill(nushell)`
- TypeScript: `Skill(typescript)`

## Directory Structure

```
src/
  index.pug         # HTML template
  main.ts           # TypeScript entry
  style.css         # Styles (native CSS)
  shaders/
    background.vert # Vertex shader
    background.frag # Fragment shader (uses glslify)
plugins/
  vite-plugin-glslify.js  # Custom vite plugin for glslify
  vite-plugin-pug.js      # Custom vite plugin for pug
dist/               # Build output (deployed to server)
```

## Commands

- `just run` - Start dev server with hot reload
- `just build` - Build for production
- `just preview` - Preview production build locally
- `just check` - Run all checks (lint)
- `just lint` - Run all linters
- `just fmt` - Format code
- `just status` - Check if site is live
- `just logs` - Tail container logs

## Development

Run `just run` to start the dev server. PORT environment variable is required (set in .env file).

After making changes, run `just check` to ensure linting passes.

## Git Worktrees

Worktrees live in parent directory with prefix: `feat-`, `bugs-`, `refa-`, `deps-`, `tool-`.

- Add: `git worktree add ../tool-add-linting && cd ../tool-add-linting && bun install`
- Remove: `git worktree remove ../tool-add-linting`
- List: `git worktree list`

## Testing

- Run `just playwright` to execute E2E tests
- Run `just lighthouse` to run Lighthouse locally (mobile + desktop)
- Run `just lighthouse-api` to run Lighthouse via PageSpeed Insights API
- Use `Skill(chrome)` to debug UI issues in a real browser
