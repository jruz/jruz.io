mod ts '.just/ts.just'
mod bun '.just/bun.just'
mod tools '.just/tools.just'
mod playwright '.just/playwright.just'
mod dotenv '.just/dotenv.just'
mod sops '.just/sops.just'
mod lighthouse '.just/lighthouse.just'
mod image '.just/image.just'

set dotenv-load

setup:
    direnv allow
    just git-hooks
    just dotenv::setup
    just ts::install

git-hooks:
    git config --local core.hooksPath .githooks

run:
    just traefik
    sandbox \
        --env APP_PORT \
        --publish "127.0.0.1:${APP_PORT}:${APP_PORT}" \
        -- pnpm vite

traefik:
    nu scripts/traefik.nu

check:
    just ts::check
    just sops::sync-check

fix:
    just ts::fix

test:
    just ts::test
    just bun::test
