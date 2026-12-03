set working-directory := '..'

check:
    nix develop "path:$PWD/.tools" --command check

renovate-dry-run:
    nix develop "path:$PWD/.tools" --command \
        just --justfile .tools/justfile renovate::dry-run
