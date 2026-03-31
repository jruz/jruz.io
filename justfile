set dotenv-load


run:
    sandbox pnpm vite --host

setup:
    sandbox pnpm install --frozen-lockfile

outdated:
    sandbox pnpm outdated

update:
    sandbox pnpm dlx npm-check-updates --interactive

check:
    just woodpecker-check
    just css-check
    just ts-check
    just nix-check
    just pug-check

fix:
    just ts-fix
    just css-fix
    just nix-fix

ts-check:
    sandbox pnpm prettier --check .
    sandbox pnpm tsc --noEmit
    sandbox pnpm eslint .

ts-fix:
    sandbox pnpm prettier --write .
    sandbox pnpm eslint . --fix

css-check:
    sandbox pnpm stylelint "src/**/*.css"

css-fix:
    sandbox pnpm stylelint "src/**/*.css" --fix

pug-check:
    sandbox fd --extension pug --exec pnpm pug-lint

nix-check:
    fd --extension nix --exec nixfmt --check
    statix check .
    deadnix --fail --exclude node_modules .

nix-fix:
    fd --extension nix --exec nixfmt
    statix fix .
    deadnix --edit --exclude node_modules .

woodpecker-check:
    woodpecker-cli lint --strict .woodpecker/

build:
    sandbox pnpm vite build

preview:
    just build
    sandbox pnpm vite preview

check-ci:
    just setup
    just check
    just playwright

sandbox-test:
    sandbox pnpm exec jiti scripts/sandbox-test.ts

playwright *ARGS:
    sandbox pnpm exec playwright test {{ARGS}} --grep-invert lighthouse

playwright-production *ARGS:
    #!/usr/bin/env nu
    $env.APP_URL = "https://jruz.io"
    ^just playwright {{ ARGS }}

playwright-update-snapshots:
    sandbox pnpm exec playwright test \
        --update-snapshots \
        --grep-invert lighthouse

lighthouse:
    sandbox pnpm exec playwright test lighthouse

docker-ci-build:
    docker build --file Dockerfile.ci --tag woodpecker-job:latest .

docker-ci-check:
    just docker-ci-build
    docker run --rm --env CI=true woodpecker-job:latest \
        sh -c "nix develop --command just check-ci"

docker-dist-build:
    just build
    docker build --tag jruz:latest .

docker-dist-preview:
    just docker-dist-build
    docker run --rm --publish 8080:8080 jruz:latest
