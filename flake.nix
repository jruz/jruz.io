{
  description = "jruz.io dev environment";

  inputs = {
    nixpkgs.url = "github:NixOS/nixpkgs/nixos-unstable";
    flake-utils.url = "github:numtide/flake-utils";
  };

  outputs = { nixpkgs, flake-utils, ... }:
    flake-utils.lib.eachDefaultSystem (system:
      let
        pkgs = nixpkgs.legacyPackages.${system};
      in
      {
        devShells.default = pkgs.mkShell {
          buildInputs = with pkgs; [
            biome
            bun
            deadnix
            fd
            just
            nodejs_24
            nushell
            playwright-driver.browsers
            ripgrep
            statix
            woodpecker-cli
            yamllint
          ];

          shellHook = ''
            export PLAYWRIGHT_BROWSERS_PATH=${pkgs.playwright-driver.browsers}
            export PLAYWRIGHT_SKIP_VALIDATE_HOST_REQUIREMENTS=true
            echo "┌──────────────────────────────┐"
            echo "│  jruz.io                     │"
            echo "├──────────────────────────────┤"
            echo "│  bun         $(bun --version | tr -d '\n' | xargs printf '%-16s')│"
            echo "│  biome       $(biome --version | cut -d' ' -f2 | tr -d '\n' | xargs printf '%-16s')│"
            echo "│  node        $(node --version | tr -d 'v\n' | xargs printf '%-16s')│"
            echo "│  playwright  $(printf '%-16s' '${pkgs.playwright-driver.version}')│"
            echo "└──────────────────────────────┘"
          '';
        };
      }
    );
}
