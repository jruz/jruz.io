FROM docker.io/joseluisq/static-web-server:2-alpine
COPY config.toml /etc/config.toml
COPY dist/ /public/
EXPOSE 8080
CMD ["static-web-server", "--config-file", "/etc/config.toml"]
