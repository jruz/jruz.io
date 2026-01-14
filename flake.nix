{
  description = "jruz.io dev environment";

  inputs = {
    nixpkgs.url = "github:NixOS/nixpkgs/nixos-unstable";
    flake-utils.url = "github:numtide/flake-utils";
    nu-lint = {
      url = "git+https://codeberg.org/wvhulle/nu-lint";
      inputs.nixpkgs.follows = "nixpkgs";
    };
  };

  outputs = { nixpkgs, flake-utils, nu-lint, ... }:
    flake-utils.lib.eachDefaultSystem (system:
      let
        pkgs = nixpkgs.legacyPackages.${system};
      in
      {
        devShells.default = pkgs.mkShell {
          buildInputs = [
            nu-lint.packages.${system}.default
          ] ++ (with pkgs; [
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
          ]);

          shellHook = ''
            export PLAYWRIGHT_BROWSERS_PATH=${pkgs.playwright-driver.browsers}
            export PLAYWRIGHT_SKIP_VALIDATE_HOST_REQUIREMENTS=true
            echo "┌──────────────────────────────┐"
            echo "│  jruz.io                     │"
            echo "├──────────────────────────────┤"
            echo "│  node        $(node --version | tr -d 'v\n' | xargs printf '%-16s')│"
            echo "│  biome       $(biome --version | cut -d' ' -f2 | tr -d '\n' | xargs printf '%-16s')│"
            echo "│  playwright  $(printf '%-16s' '${pkgs.playwright-driver.version}')│"
            echo "└──────────────────────────────┘"
          '';
        };
      }
    );
}
