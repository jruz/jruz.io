{
  inputs = {
    nixpkgs.url = "github:nixos/nixpkgs?ref=nixos-26.05";
    flake-utils.url = "github:numtide/flake-utils";
    composeSrc.url = "github:jruz/compose/v0.6.0";
  };

  outputs =
    {
      nixpkgs,
      flake-utils,
      composeSrc,
      ...
    }:
    flake-utils.lib.eachDefaultSystem (
      system:
      let
        pkgs = nixpkgs.legacyPackages.${system};
        inherit (builtins.fromJSON (builtins.readFile ./package.json)) engines;
        compose = composeSrc.packages.${system}.default;
        sandbox = pkgs.writeShellScriptBin "sandbox" ''
          export PATH=${
            pkgs.lib.makeBinPath [
              pkgs.docker-client
              pkgs.git
              pkgs.coreutils
            ]
          }:"$PATH"
          exec ${pkgs.nushell}/bin/nu ${./scripts/sandbox.nu} "$@"
        '';
        defaultPackages = with pkgs; [
          age
          compose
          deadnix
          fd
          ffmpeg
          fira-mono
          just
          nixfmt
          nu-lint
          nushell
          podman
          resvg
          ripgrep
          sandbox
          sops
          statix
        ];
      in
      {
        devShells.default = pkgs.mkShell {
          packages = defaultPackages;
          FIRA_MONO_FONT = "${pkgs.fira-mono}/share/fonts/truetype/FiraMono-Regular.ttf";

          shellHook = ''
            echo ""
            echo "  Development Shell"
            echo "  ─────────────────"
            echo "  nixpkgs      ${pkgs.lib.trivial.release}"
            echo "  node         ${engines.node} (docker)"
            echo "  pnpm         ${engines.pnpm} (docker)"
            echo "  bun          ${engines.bun} (docker)"
            echo "  compose      ${compose.version}"
            echo ""
          '';
        };
      }
    );
}
