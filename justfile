shell:
    nix develop --command nu

claude:
    nix develop --command claude --dangerously-skip-permissions

dev:
    npx vite

outdated:
    npm outdated

update:
    npx npm-check-updates -i

lint: lint-js lint-css lint-cljs lint-yaml lint-nix

lint-js:
    npx biome check .

lint-css:
    npx stylelint "src/**/*.css"

lint-cljs:
    clj-kondo --lint src

lint-yaml:
    fd -e yaml -e yml -d 1 --hidden -x yamllint -c .yamllint.yaml

lint-nix:
    statix check .
    deadnix .

fmt:
    npx biome format --write .
    npx stylelint "src/**/*.css" --fix

build:
    npx vite build

preview:
    npx vite preview

check:
    just lint

playwright *args:
    npx playwright test {{ args }}

playwright-ui:
    npx playwright test --ui

playwright-update:
    npx playwright test --update-snapshots

status:
    @curl -s -o /dev/null -w "Site status: %{http_code}\n" https://www.jruz.io

logs:
    ssh hetzner "podman logs -f www"
