{
  description = "jruz.io dev environment";

  inputs = {
    nixpkgs.url = "github:NixOS/nixpkgs/nixos-unstable";
    flake-utils.url = "github:numtide/flake-utils";
    nu-lint = {
      url = "git+https://codeberg.org/wvhulle/nu-lint?ref=refs/tags/v0.0.129";
      inputs.nixpkgs.follows = "nixpkgs";
    };
  };

  outputs = { nixpkgs, flake-utils, nu-lint, ... }:
    flake-utils.lib.eachDefaultSystem (system:
      let
        pkgs = nixpkgs.legacyPackages.${system};

        nu-lint-version = "0.0.129";

        nu-lint-bin = pkgs.stdenv.mkDerivation {
          pname = "nu-lint";
          version = nu-lint-version;

          src = pkgs.fetchurl {
            url = "https://codeberg.org/wvhulle/nu-lint/releases/download/v${nu-lint-version}/nu-lint-${
              if system == "x86_64-linux" then "x86_64-unknown-linux-musl"
              else if system == "aarch64-linux" then "aarch64-unknown-linux-musl"
              else throw "Unsupported Linux architecture: ${system}"
            }.tar.gz";
            sha256 = if system == "x86_64-linux" then "870173b6a9a3a28f1480d83e82a3cd7e8a472ef9cf669d150154a9ad4b7429e0"
                     else if system == "aarch64-linux" then "4ea98e20967b82e0310270867cce84c7d08492db67a12451de90fab5d6226005"
                     else "";
          };

          sourceRoot = ".";

          installPhase = ''
            install -Dm755 nu-lint $out/bin/nu-lint
          '';
        };

        nu-lint-pkg = if pkgs.stdenv.isDarwin
          then nu-lint.packages.${system}.default
          else nu-lint-bin;
      in
      {
        devShells.default = pkgs.mkShell {
          buildInputs = [
            nu-lint-pkg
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
