mod ts '.just/ts.just'
mod bun '.just/bun.just'
mod nushell '.just/nushell.just'
mod just '.just/just.just'
mod nix '.just/nix.just'
mod tools '.just/tools.just'
mod playwright '.just/playwright.just'
mod dotenv '.just/dotenv.just'
mod sops '.just/sops.just'
mod lighthouse '.just/lighthouse.just'
mod image '.just/image.just'

import '.just/parallel.just'

set dotenv-load

setup:
    direnv allow
    just git-hooks
    just dotenv::setup
    just ts::install

git-hooks:
    git config --local core.hooksPath .githooks

icons-generate:
    nu scripts/icons-generate.nu

run:
    just traefik
    sandbox \
        --env APP_PORT \
        --publish "127.0.0.1:${APP_PORT}:${APP_PORT}" \
        -- pnpm vite

traefik:
    nu scripts/traefik.nu

check:
    just parallel \
        just::check \
        nix::check \
        nushell::check \
        ts::check \
        sops::sync-check

fix:
    just parallel \
        just::fix \
        nix::fix \
        nushell::fix \
        ts::fix

test:
    just parallel \
        ts::test \
        bun::test \
        nushell::test
