# jruz.io

Personal static website deployed to Hetzner VPS.

## Architecture

This site deploys to the shared infrastructure in `../hetzner`:
- Static files served by nginx on the VPS
- Traefik handles SSL and routing
- No database needed

## Directory Structure

```
public/           # Static files (deployed to server)
deployment/
  traefik-route.yaml  # Routing config
```

## Commands

- `just deploy` - Deploy files and route
- `just deploy-files` - Deploy only static files
- `just deploy-route` - Deploy only Traefik route
- `just status` - Check if site is live
- `just logs` - Tail nginx logs

## Deployment

Files are deployed to `/var/www/sites/jruz.io/` on the server.
Traefik route is deployed to `/etc/traefik/dynamic/jruz.io.yaml`.

## Prerequisites

- SSH access to `hetzner` (configured in ~/.ssh/config)
- Infrastructure deployed via `../hetzner`
