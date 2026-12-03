ARG NODE_VERSION
FROM docker.io/library/node:${NODE_VERSION}-slim AS builder

ARG PNPM_VERSION
RUN --mount=type=cache,target=/root/.npm \
    npm install --global pnpm@${PNPM_VERSION}

WORKDIR /app

COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
RUN --mount=type=cache,target=/root/.local/share/pnpm/store \
    pnpm install --frozen-lockfile

COPY src/ src/
COPY plugins/ plugins/
COPY vite.config.ts tsconfig.json rescript.json ./

ARG REVISION
ENV REVISION=${REVISION}
RUN pnpm vite build

FROM docker.io/joseluisq/static-web-server:2.44.3-alpine
COPY config.toml /etc/config.toml
COPY --from=builder /app/dist/ /public/
EXPOSE 8080
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD wget --no-verbose --tries=1 --spider http://localhost:8080/health.html
CMD ["static-web-server", "--config-file", "/etc/config.toml"]
