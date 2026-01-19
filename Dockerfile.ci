FROM nixos/nix:2.33.1

ENV NIX_CONFIG="experimental-features = nix-command flakes"

WORKDIR /workspace

COPY . .

RUN git init && git add -A

CMD ["nix", "develop", "--command", "bash"]
