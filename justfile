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
    just nu-lint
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

nu-lint:
    #!/usr/bin/env nu
    ^fd --absolute-path --extension nu --exec nu --commands 'nu-check --debug {}'
    nu-lint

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
    bun playwright test {{ args }} --grep-invert lighthouse

playwright-production *args:
    APP_URL=https://jruz.io just playwright {{ args }}

playwright-update-snapshots:
    bun playwright test --update-snapshots --grep-invert lighthouse

lighthouse:
    bun playwright test lighthouse

status:
    @curl -s -o /dev/null -w "Site status: %{http_code}\n" https://www.jruz.io

logs:
    ssh hetzner "podman logs -f www"

ci-local:
    docker run --rm -e CI=true -v "$(pwd):/workspace" -w /workspace --entrypoint bash codeberg.org/jruz/woodpecker-agent:latest -c "nix develop --command just check-ci"

docker-build:
    docker build -t jruz-io:local .

docker-run:
    just build
    just docker-build
    docker run -d --name jruz-io -p 8080:8080 jruz-io:local

docker-check-health:
    #!/usr/bin/env nu
    just docker-run
    sleep 2sec
    try {
        http get http://localhost:8081/health.html
        http get http://localhost:8081/
    } catch { docker rm -f jruz-io-test; exit 1 }
    docker rm -f jruz-io-test

docker-check-playwright:
    just docker-run
    APP_URL=http://localhost:8080 just playwright

docker-ci-build:
    docker build --tag jruz-io:ci .

docker-ci-exec *args: docker-ci-build
    docker run --rm jruz-io:ci nix develop --command {{ args }}
