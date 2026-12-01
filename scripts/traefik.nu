use lib/host.nu

export def config [dev: record<name: string, host: string>, port: string]: nothing -> record {
    let router = {
        rule: $"Host\(`($dev.host)`\)"
        entryPoints: [web]
        service: $dev.name
        tls: {}
    }
    let server = {url: $"http://127.0.0.1:($port)"}
    let service = {
        loadBalancer: {
            servers: [$server]
        }
    }
    {
        http: {
            routers: {$dev.name: $router}
            services: {$dev.name: $service}
        }
    }
}

export def main []: nothing -> nothing {
    let dev = host (pwd | path basename)
    config $dev $env.APP_PORT | to yaml | save --force $"/run/traefik-dev/($dev.name).yml"
    print $"Serving at https://($dev.host)"
}
