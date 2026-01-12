FROM docker.io/caddy:alpine
RUN adduser -D -u 1000 appuser && \
    chown -R appuser:appuser /config /data
COPY --chown=appuser:appuser Caddyfile /etc/caddy/Caddyfile
COPY --chown=appuser:appuser dist/ /srv/
USER appuser
EXPOSE 8080

HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
    CMD wget --quiet --output-document /dev/null http://localhost:8080/health
