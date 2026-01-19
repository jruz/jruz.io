FROM ubuntu:24.04

RUN apt-get update && \
  apt-get install -y curl xz-utils git sudo && \
  rm -rf /var/lib/apt/lists/*

RUN useradd -ms /bin/bash nix-user && \
  echo "nix-user ALL=(ALL) NOPASSWD:ALL" >> /etc/sudoers
USER nix-user
WORKDIR /home/nix-user
ENV USER=nix-user

RUN curl -L https://nixos.org/nix/install | sh -s -- --no-daemon

ENV PATH="/home/nix-user/.nix-profile/bin:${PATH}"
ENV NIX_PATH="nixpkgs=channel:nixpkgs-unstable"
ENV NIX_PROFILES="/nix/var/nix/profiles/default /home/nix-user/.nix-profile"
ENV NIX_SSL_CERT_FILE="/etc/ssl/certs/ca-certificates.crt"

RUN mkdir -p /home/nix-user/.config/nix && \
  echo 'experimental-features = nix-command flakes' > /home/nix-user/.config/nix/nix.conf

RUN nix run nixpkgs#hello

WORKDIR /woodpecker/src
COPY --chown=nix-user:nix-user . .
RUN git init && git add -A
