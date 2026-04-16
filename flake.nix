{
  description = "jruz.io";

  inputs = {
    nixpkgs.url = "github:NixOS/nixpkgs/nixos-25.11";
    flake-utils.url = "github:numtide/flake-utils";
    compose.url = "git+https://codeberg.org/jruz/compose.git?ref=refs/tags/v0.5.2";
  };

  outputs =
    {
      nixpkgs,
      flake-utils,
      compose,
      ...
    }:
    flake-utils.lib.eachDefaultSystem (
      system:
      let
        pkgs = nixpkgs.legacyPackages.${system};
        composePackage = compose.packages.${system}.default;

        nodejs = pkgs.nodejs_24.overrideAttrs {
          version = "24.14.1";
          src = pkgs.fetchurl {
            url = "https://nodejs.org/dist/v24.14.1/node-v24.14.1.tar.xz";
            hash = "sha256-eCJQdxPyAs8qVRiZ0lAllkP0d7ZxcG20Iab7VcSqCZE=";
          };
        };

        commonPackages = with pkgs; [
          composePackage
          deadnix
          fd
          git
          just
          nixfmt
          nushell
          ripgrep
          sops
          statix
          woodpecker-cli
          xvfb-run
        ];

        sandboxPackages = [
          nodejs
          pkgs.nodePackages.pnpm
        ];

        sandboxPath = pkgs.lib.makeBinPath (
          commonPackages
          ++ sandboxPackages
          ++ (with pkgs; [
            bash
            coreutils
            gnugrep
            gnused
            stdenv.cc
          ])
        );

        sandbox = pkgs.writeShellScriptBin "sandbox" ''
          ARGS=(
            --unshare-user
            --unshare-ipc
            --unshare-uts
            --unshare-cgroup
            --die-with-parent
            --dev /dev
            --proc /proc
            --ro-bind /nix /nix
            --ro-bind /etc/resolv.conf /etc/resolv.conf
            --symlink ${pkgs.coreutils}/bin/env /usr/bin/env
            --symlink ${pkgs.bash}/bin/bash /bin/sh
            --tmpfs "$HOME"
            --bind "$(pwd)" "$(pwd)"
            --bind /tmp /tmp
            --setenv PATH "${sandboxPath}"
            --setenv HOME "$HOME"
            --setenv TERM "''${TERM:-xterm}"
            --setenv npm_config_store_dir "$HOME/.local/share/pnpm/store"
            --ro-bind-try /etc/ssl /etc/ssl
            --ro-bind-try /etc/static /etc/static
            --ro-bind-try /run/current-system/sw /run/current-system/sw
            --ro-bind-try "$HOME/.gitconfig" "$HOME/.gitconfig"
            --ro-bind-try "$HOME/.ssh/known_hosts" "$HOME/.ssh/known_hosts"
          )

          mkdir -p "$HOME/.local/share/pnpm"
          ARGS+=(--bind "$HOME/.local/share/pnpm" "$HOME/.local/share/pnpm")

          exec ${pkgs.bubblewrap}/bin/bwrap "''${ARGS[@]}" -- "$@"
        '';

      in
      {
        devShells.default = pkgs.mkShell {
          buildInputs = commonPackages ++ [ sandbox ];

          shellHook = ''
            export CHROME_PATH="${pkgs.chromium}/bin/chromium"
            echo ""
            echo "  jruz.io"
            echo "  ───────────────────────────"
            echo "  node         ${nodejs.version} (sandbox)"
            echo "  pnpm         ${pkgs.nodePackages.pnpm.version} (sandbox)"
            echo "  compose      ${composePackage.version}"
            echo ""
          '';
        };
      }
    );
}
