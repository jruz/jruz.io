site := "jruz.io"
server := "hetzner"
remote_path := "/var/www/sites/" + site
traefik_path := "/etc/traefik/dynamic"

shell:
    nix develop --command nu

claude:
    nix develop --command claude --dangerously-skip-permissions

dev:
    npx vite

outdated:
    npm outdated || true

update:
    npx npm-check-updates -i

lint: lint-js lint-css lint-cljs lint-yaml lint-nix

lint-js:
    npx biome check .

lint-css:
    npx stylelint "src/**/*.css"

lint-cljs:
    nix run nixpkgs#clj-kondo -- --lint src

lint-yaml:
    nix run nixpkgs#yamllint -- -c .yamllint.yaml deployment/

lint-nix:
    nix run nixpkgs#statix -- check .
    nix run nixpkgs#deadnix -- .

fmt:
    npx biome format --write .
    npx stylelint "src/**/*.css" --fix

build:
    npx vite build

preview:
    npx vite preview

check:
    @echo "Checking files..."
    @test -d dist || (echo "Run 'just build' first" && exit 1)
    @test -f deployment/traefik-route.yaml || (echo "Missing traefik-route.yaml" && exit 1)
    @echo "All checks passed"

deploy: build
    just deploy-files
    just deploy-route

deploy-files:
    @echo "Deploying files to {{server}}:{{remote_path}}..."
    ssh {{server}} "bash -c 'mkdir -p {{remote_path}}'"
    rsync -avz --delete dist/ {{server}}:{{remote_path}}/
    @echo "Files deployed"

deploy-route:
    @echo "Deploying Traefik route..."
    scp deployment/traefik-route.yaml {{server}}:{{traefik_path}}/{{site}}.yaml
    @echo "Route deployed (Traefik auto-reloads)"

status:
    @curl -s -o /dev/null -w "Site status: %{http_code}\n" https://{{site}}

logs:
    ssh {{server}} "journalctl -u nginx -f"
