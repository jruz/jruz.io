set dotenv-load

shell:
    nix develop --command nu

claude:
    nix develop --command claude --dangerously-skip-permissions

dev:
    bunx vite --host

outdated:
    bun outdated

update:
    bunx npm-check-updates -i

lint:
    just lint-js
    just lint-css
    just lint-pug
    just lint-yaml
    just lint-nix
    just lint-ci

lint-js:
    biome check .

lint-css:
    bunx stylelint "src/**/*.css"

lint-pug:
    fd -e pug -x bunx pug-lint

lint-yaml:
    fd -e yaml -e yml --hidden --exclude node_modules -x yamllint -c .yamllint.yaml

lint-nix:
    statix check .
    deadnix --fail --exclude node_modules .

lint-ci:
    woodpecker-cli lint --strict .woodpecker/

nushell-lint:
    #!/usr/bin/env nu
    ^fd --absolute-path --extension nu --exec nu --commands 'nu-check --debug {}'
    nu-lint --config nu-lint.toml

fmt:
    biome format --write .
    bunx stylelint "src/**/*.css" --fix

build:
    bunx vite build

preview: build
    bunx vite preview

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
    bunx playwright test {{ args }} --grep-invert lighthouse

playwright-production *args:
    APP_URL=https://jruz.io just playwright {{ args }}

playwright-ui:
    bunx playwright test --ui

playwright-update:
    bunx playwright test --update-snapshots

lighthouse:
    bunx playwright test lighthouse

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
