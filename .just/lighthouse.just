set working-directory := '..'

local URL="https://jruz.dev.mini":
    just lighthouse::compose scripts/lighthouse-local.ts {{ quote(URL) }}
    sandbox bun scripts/lighthouse-report.ts

api *ARGS:
    just lighthouse::compose scripts/lighthouse-api.ts {{ quote(ARGS) }}

[private]
compose SCRIPT ARGS:
    #!/usr/bin/env nu
    use {{ quote(justfile_directory() / 'scripts/container-versions.nu') }}
    mkdir lighthouse-results
    load-env (container-versions)
    let args = ({{ quote(ARGS) }} | split row ' ' | where {|arg| $arg != '' })
    $env.LIGHTHOUSE_ARGS = (
        [{{ quote(SCRIPT) }} ...$args] | to json --raw
    )
    ^compose run --config compose.lighthouse.yaml
