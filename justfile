set dotenv-load

shell:
    nix develop --command nu

claude:
    nix develop --command claude --dangerously-skip-permissions

run:
    bun vite --host

outdated:
    bun outdated

update:
    bun run npm-check-updates -i

lint:
    just ci-lint
    just css-lint
    just ts-lint
    just nix-lint
    just pug-lint
    just yaml-lint

ts-lint:
    bun run prettier --check .
    bun run tsc --noEmit
    bun run eslint .

css-lint:
    bun stylelint "src/**/*.css"

pug-lint:
    fd -e pug -x bun pug-lint

yaml-lint:
    fd -e yaml -e yml --hidden --exclude node_modules \
        -x yamllint -c .yamllint.yaml

nix-lint:
    statix check .
    deadnix --fail --exclude node_modules .

ci-lint:
    woodpecker-cli lint --strict .woodpecker/

fmt:
    bun run prettier --write .
    bun run eslint . --fix
    bun stylelint "src/**/*.css" --fix

build:
    bun vite build

preview:
    just build
    bun vite preview

check:
    just lint

check-ci:
    bun install --frozen-lockfile
    just check
    just playwright

playwright *ARGS:
    #!/usr/bin/env nu
    ^npx playwright test {{ ARGS }} --grep-invert lighthouse

playwright-production *ARGS:
    #!/usr/bin/env nu
    $env.APP_URL = "https://jruz.io"
    ^just playwright {{ ARGS }}

playwright-update-snapshots:
    #!/usr/bin/env nu
    ^npx playwright test --update-snapshots --grep-invert lighthouse

lighthouse:
    #!/usr/bin/env nu
    ^npx playwright test lighthouse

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
