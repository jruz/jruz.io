set dotenv-load

shell:
    nix develop --command nu

claude:
    nix develop --command claude --dangerously-skip-permissions

run:
    pnpm vite --host

setup:
    pnpm install --frozen-lockfile

outdated:
    pnpm outdated

update:
    pnpm dlx npm-check-updates -i

lint:
    just ci-lint
    just css-lint
    just ts-lint
    just nix-lint
    just pug-lint
    just yaml-lint

ts-lint:
    pnpm prettier --check .
    pnpm tsc --noEmit
    pnpm eslint .

css-lint:
    pnpm stylelint "src/**/*.css"

pug-lint:
    fd -e pug -x pnpm pug-lint

yaml-lint:
    fd -e yaml -e yml --hidden --exclude node_modules --exclude pnpm-lock.yaml \
        -x yamllint -c .yamllint.yaml

nix-lint:
    statix check .
    deadnix --fail --exclude node_modules .

ci-lint:
    woodpecker-cli lint --strict .woodpecker/

fmt:
    pnpm prettier --write .
    pnpm eslint . --fix
    pnpm stylelint "src/**/*.css" --fix

build:
    pnpm vite build

preview:
    just build
    pnpm vite preview

check:
    just lint

check-ci:
    just setup
    just check
    just playwright

playwright *ARGS:
    #!/usr/bin/env nu
    ^pnpm exec playwright test {{ ARGS }} --grep-invert lighthouse

playwright-production *ARGS:
    #!/usr/bin/env nu
    $env.APP_URL = "https://jruz.io"
    ^just playwright {{ ARGS }}

playwright-update-snapshots:
    #!/usr/bin/env nu
    ^pnpm exec playwright test --update-snapshots --grep-invert lighthouse

lighthouse:
    #!/usr/bin/env nu
    ^pnpm exec playwright test lighthouse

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
