# jruz.io

Personal static website built with TypeScript, Vite, and WebGL.

## Tech Stack

- TypeScript + Vite
- regl (WebGL) + glslify (shaders)
- Pug (HTML templating)
- Lightning CSS

## Deployment

The site runs on [Nomad](nomad.hcl) on OVH:

1. Static files served by static-web-server (configured in `config.toml`)
2. Traefik handles TLS termination and routing
3. Security headers, CSP, and compression configured at the container level

## CI/CD

Woodpecker CI runs on every push to `main`:

1. **check** - Linting, fail-safe checks, and Playwright E2E tests
2. **build** - Builds container image with pre-built assets, scans with Trivy

PR builds deploy previews at `jruz-pr-<number>.jruz.dev`. Closing the PR removes its preview.

## License

[CC0 1.0](LICENSE) - Public domain. Do whatever you want, no attribution needed.
