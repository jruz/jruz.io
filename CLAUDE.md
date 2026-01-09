# jruz.io

Personal static website deployed to Hetzner VPS.

## Tech Stack

- **squint** - ClojureScript to ES modules compiler
- **vite** - Build tool and dev server
- **regl** - Functional WebGL
- **glslify** - GLSL shader modules
- **Lightning CSS** - CSS transforms and minification

## Architecture

This site deploys to the shared infrastructure in `../hetzner`:
- Static files served by nginx on the VPS
- Traefik handles SSL and routing
- No database needed

## Directory Structure

```
src/
  index.html        # Entry point
  main.cljs         # Squint entry
  style.css         # Styles (native CSS)
  shaders/
    background.vert # Vertex shader
    background.frag # Fragment shader (uses glslify)
plugins/
  vite-plugin-squint.js  # Custom vite plugin for squint
dist/               # Build output (deployed to server)
deployment/
  traefik-route.yaml
```

## Commands

- `just dev` - Start dev server with hot reload
- `just build` - Build for production
- `just preview` - Preview production build locally
- `just deploy` - Build and deploy files and route
- `just deploy-files` - Deploy only built files
- `just deploy-route` - Deploy only Traefik route
- `just status` - Check if site is live
- `just logs` - Tail nginx logs

## Development

Enter nix shell for pinned Node.js:
```
nix develop
```

Install dependencies and start dev server:
```
npm install
just dev
```

## Deployment

Built files are deployed to `/var/www/sites/jruz.io/` on the server.
Traefik route is deployed to `/etc/traefik/dynamic/jruz.io.yaml`.

## Prerequisites

- Nix with flakes enabled (or Node.js 24+)
- SSH access to `hetzner` (configured in ~/.ssh/config)
- Infrastructure deployed via `../hetzner`
