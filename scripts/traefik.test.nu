use std/assert
use lib/host.nu
use traefik.nu

def test-main-checkout-uses-app-name []: nothing -> nothing {
    assert equal (host "jruz.io") {name: jruz, host: jruz.dev.mini}
}

def test-worktree-prefixes-app-name []: nothing -> nothing {
    assert equal (host "feat-github") {name: feat-github-jruz, host: feat-github-jruz.dev.mini}
}

def test-routes-host-to-local-port []: nothing -> nothing {
    let dev = {name: jruz, host: jruz.dev.mini}
    assert equal (traefik config $dev "38389") {
        http: {
            routers: {
                jruz: {
                    rule: "Host(`jruz.dev.mini`)"
                    entryPoints: [web]
                    service: jruz
                    tls: {}
                }
            }
            services: {
                jruz: {
                    loadBalancer: {
                        servers: [
                            {url: "http://127.0.0.1:38389"}
                        ]
                    }
                }
            }
        }
    }
}
