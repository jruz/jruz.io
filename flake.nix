{
  description = "jruz.io";

  inputs = {
    nixpkgs.url = "github:NixOS/nixpkgs/nixos-25.11";
    flake-utils.url = "github:numtide/flake-utils";
  };

  outputs =
    { nixpkgs, flake-utils, ... }:
    flake-utils.lib.eachDefaultSystem (
      system:
      let
        pkgs = nixpkgs.legacyPackages.${system};
        chromiumBrowsers = pkgs.playwright-driver.passthru.browsers-chromium;

        commonPackages = with pkgs; [
          deadnix
          fd
          git
          just
          nixfmt
          nushell
          ripgrep
          statix
          woodpecker-cli
        ];

        sandboxPackages = with pkgs; [
          nodejs
          nodePackages.pnpm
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
          )

          [[ -d /etc/ssl ]] && ARGS+=(--ro-bind /etc/ssl /etc/ssl)
          [[ -d /etc/static ]] && ARGS+=(--ro-bind /etc/static /etc/static)
          [[ -d /run/current-system/sw ]] && ARGS+=(--ro-bind /run/current-system/sw /run/current-system/sw)

          [[ -f "$HOME/.gitconfig" ]] && ARGS+=(--ro-bind "$HOME/.gitconfig" "$HOME/.gitconfig")
          [[ -f "$HOME/.ssh/known_hosts" ]] && ARGS+=(--ro-bind "$HOME/.ssh/known_hosts" "$HOME/.ssh/known_hosts")

          mkdir -p "$HOME/.local/share/pnpm"
          ARGS+=(--bind "$HOME/.local/share/pnpm" "$HOME/.local/share/pnpm")

          exec ${pkgs.bubblewrap}/bin/bwrap "''${ARGS[@]}" -- "$@"
        '';

      in
      {
        devShells.default = pkgs.mkShell {
          buildInputs = commonPackages ++ [ sandbox ];
          PLAYWRIGHT_BROWSERS_PATH = "${chromiumBrowsers}";
        };
      }
    );
}
