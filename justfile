set dotenv-load

setup:
    just sops-decrypt-dev
    sandbox pnpm install --frozen-lockfile
    just dotenv-show

run:
    sandbox pnpm vite --host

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
    fd --extension nix \
        --exec nixfmt --check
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
    PLAYWRIGHT_ARGS="{{ARGS}} --project mobile --project desktop" \
        compose run \
        --config compose.playwright.yaml \
        --env-file <(sops decrypt --output-type dotenv .env.test.yaml)

playwright-update-snapshots:
    PLAYWRIGHT_ARGS="--update-snapshots --project mobile --project desktop" \
        compose run \
        --config compose.playwright.yaml \
        --env-file <(sops decrypt --output-type dotenv .env.test.yaml)

lighthouse URL="https://jruz.io":
    #!/usr/bin/env nu
    let chrome_flags = "--no-sandbox"
    print "Running lighthouse (mobile) for {{ URL }}..."
    (^xvfb-run --auto-servernum -- sandbox pnpm exec lighthouse {{ URL }}
        $"--chrome-flags=($chrome_flags)"
        --output=json,html
        --output-path=./lighthouse-results/mobile.json
        --throttling-method=simulate
        --no-enable-error-reporting
        --quiet)
    print "Running lighthouse (desktop) for {{ URL }}..."
    (^xvfb-run --auto-servernum -- sandbox pnpm exec lighthouse {{ URL }}
        $"--chrome-flags=($chrome_flags)"
        --preset=desktop
        --output=json,html
        --output-path=./lighthouse-results/desktop.json
        --throttling-method=simulate
        --no-enable-error-reporting
        --quiet)
    print ""
    (^sandbox pnpm exec jiti
        scripts/lighthouse-report.ts
        ./lighthouse-results/mobile.report.json
        ./lighthouse-results/desktop.report.json)

lighthouse-api URL="https://jruz.io":
    sandbox pnpm exec jiti scripts/lighthouse-api.ts {{ URL }}

# ---------------- DOTENV

dotenv-show:
    sandbox pnpm exec jiti scripts/dotenv-show.ts

# ---------------- SOPS

sops-encrypt ENV:
    sops --encrypt --in-place .env.{{ENV}}.yaml

sops-edit ENV:
    sops .env.{{ENV}}.yaml

sops-decrypt-dev:
    sops --decrypt \
        --output-type dotenv \
        --output .env \
        .env.dev.yaml

sops-set ENV KEY VALUE:
    sops set .env.{{ENV}}.yaml '["{{KEY}}"]' '"{{VALUE}}"'
    sops --ignore-mac \
        --rotate \
        --in-place .env.{{ENV}}.yaml

sops-set-secret ENV KEY:
    sandbox pnpm exec jiti scripts/sops-set-secret.ts {{ENV}} {{KEY}}

sops-unset ENV KEY:
    sops unset .env.{{ENV}}.yaml '["{{KEY}}"]'

# ---------------- PODMAN

podman-ci-build:
    podman build --file Dockerfile.ci --tag woodpecker-job:latest .

podman-ci-check:
    just podman-ci-build
    podman run --rm --env CI=true woodpecker-job:latest \
        sh -c "nix develop --command just check-ci"

podman-dist-build:
    just build
    podman build --tag jruz:latest .

podman-dist-preview:
    just podman-dist-build
    podman run --rm --publish 8080:8080 jruz:latest
