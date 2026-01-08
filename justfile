site := "jruz.io"
server := "hetzner"
remote_path := "/var/www/sites/" + site
traefik_path := "/etc/traefik/dynamic"

check:
    @echo "Checking files..."
    @test -f public/index.html || (echo "Missing public/index.html" && exit 1)
    @test -f deployment/traefik-route.yaml || (echo "Missing traefik-route.yaml" && exit 1)
    @echo "All checks passed"

deploy:
    just deploy-files
    just deploy-route

deploy-files:
    @echo "Deploying files to {{server}}:{{remote_path}}..."
    ssh {{server}} "bash -c 'mkdir -p {{remote_path}}'"
    rsync -avz --delete public/ {{server}}:{{remote_path}}/
    @echo "Files deployed"

deploy-route:
    @echo "Deploying Traefik route..."
    scp deployment/traefik-route.yaml {{server}}:{{traefik_path}}/{{site}}.yaml
    @echo "Route deployed (Traefik auto-reloads)"

status:
    @curl -s -o /dev/null -w "Site status: %{http_code}\n" https://{{site}}

logs:
    ssh {{server}} "journalctl -u nginx -f"
