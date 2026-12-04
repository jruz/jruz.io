set working-directory := '..'

[positional-arguments]
run *ARGS:
    #!/usr/bin/env nu
    use {{ quote(justfile_directory() / 'scripts/container-versions.nu') }}
    def --wrapped main [...args: string]: nothing -> nothing {
        mkdir test-results
        load-env (container-versions)
        $env.REVISION = (^git rev-parse --short HEAD | str trim)
        let projects = if '--project' in $args {
            []
        } else {
            [
                '--project' 'server'
                '--project' 'mobile-small'
                '--project' 'mobile-medium'
                '--project' 'mobile-large'
                '--project' 'desktop-small'
                '--project' 'desktop-large'
            ]
        }
        $env.PLAYWRIGHT_ARGS = ($args | append $projects | to json --raw)
        ^compose run --config compose.playwright.yaml
    }

update-snapshots:
    just playwright::run --update-snapshots
