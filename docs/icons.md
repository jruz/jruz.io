# Site icons

`scripts/icons-generate/icon-source.svg` defines the icon in Fira Mono. The Nix development shell supplies the font and rendering tools.

Run `just icons-generate` to convert the text to vector paths. The script renders each PNG size from the vector. It converts the 32px rendering to ICO.

Open `scripts/icons-generate/icon-comparison.html` in a browser to compare all icons at matching sizes. Run `just ts::install` first to load the page font.

Edit `scripts/icons-generate/icon-source.svg` before regenerating icons. Review the comparison page after each change.
