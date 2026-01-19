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
    bunx npm-check-updates -i

lint:
    just ci-lint
    just css-lint
    just js-lint
    just nix-lint
    just pug-lint
    just yaml-lint

js-lint:
    biome check .

css-lint:
    bun stylelint "src/**/*.css"

pug-lint:
    fd -e pug -x bun pug-lint

yaml-lint:
    fd -e yaml -e yml --hidden --exclude node_modules -x yamllint -c .yamllint.yaml

nix-lint:
    statix check .
    deadnix --fail --exclude node_modules .

ci-lint:
    woodpecker-cli lint --strict .woodpecker/

fmt:
    biome format --write .
    bun stylelint "src/**/*.css" --fix

build:
    bun vite build

preview: build
    bun vite preview

check:
    just lint
    just check-fail-safe

check-ci:
    bun install --frozen-lockfile
    just check
    just playwright

check-fail-safe:
    nu scripts/check-fail-safe.nu

playwright *args:
    npx playwright test {{ args }} --grep-invert lighthouse

playwright-production *args:
    APP_URL=https://jruz.io just playwright {{ args }}

playwright-update-snapshots:
    npx playwright test --update-snapshots --grep-invert lighthouse

lighthouse:
    npx playwright test lighthouse

docker-ci-build:
    docker build --file Dockerfile.ci --tag woodpecker-job:latest .

docker-ci-check: docker-ci-build
    docker run --rm --env CI=true  woodpecker-job:latest \
        sh -c "nix develop --command just check-ci"

docker-dist-build: build
    docker build --tag jruz:latest .

docker-dist-preview: docker-dist-build
    docker run --rm --publish 8080:8080 jruz:latest
