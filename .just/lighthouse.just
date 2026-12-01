set working-directory := '..'

run URL="https://jruz.dev":
    just lighthouse::compose scripts/lighthouse-run.ts {{ quote(URL) }}

api URL="https://jruz.dev":
    just lighthouse::compose scripts/lighthouse-api.ts {{ quote(URL) }}

[private]
compose SCRIPT URL:
    #!/usr/bin/env nu
    use {{ quote(justfile_directory() / 'scripts/container-versions.nu') }}
    mkdir lighthouse-results
    load-env (container-versions)
    $env.LIGHTHOUSE_ARGS = (
        [{{ quote(SCRIPT) }} {{ quote(URL) }}] | to json --raw
    )
    ^compose run --config compose.lighthouse.yaml
