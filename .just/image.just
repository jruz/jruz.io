set working-directory := '..'

build IMAGE REVISION:
    #!/usr/bin/env nu
    use {{ quote(justfile_directory() / 'scripts/container-versions.nu') }}
    load-env (container-versions)
    let revision = {{ quote(REVISION) }}
    (^podman build --layers
        --build-arg NODE_VERSION
        --build-arg PNPM_VERSION
        --build-arg $"REVISION=($revision | str substring 0..<7)"
        --label $"org.opencontainers.image.revision=($revision)"
        --tag {{ quote(IMAGE) }} .)
