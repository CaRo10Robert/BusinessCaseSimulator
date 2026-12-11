# BC-76: the simulator as a container image. Static files only, served by nginx without root on port 8080.
FROM nginxinc/nginx-unprivileged:1.31.7-alpine@sha256:b5047b9b76845eac124358373c6852377c52e4b05834a47647e955dd91cb8f1e
LABEL org.opencontainers.image.source="https://github.com/CaRo10Robert/BusinessCaseSimulator"
COPY nginx.conf /etc/nginx/conf.d/default.conf
# The page and every script it loads; nothing else of the repo (tests, docs, slides) goes into the image
COPY index.html *.js /usr/share/nginx/html/
HEALTHCHECK --interval=30s --timeout=3s --retries=3 --start-period=10s --start-interval=2s CMD wget -q --spider http://127.0.0.1:8080/
