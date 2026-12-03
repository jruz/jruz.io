set working-directory := '..'

run URL="https://jruz.dev":
    just lighthouse::compose scripts/lighthouse-run.ts {{ quote(URL) }}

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
