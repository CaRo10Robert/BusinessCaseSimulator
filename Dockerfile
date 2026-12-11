# BC-76: the simulator as a container image. Static files only, served by nginx without root on port 8080.
FROM nginxinc/nginx-unprivileged:1.30.6-alpine@sha256:f5116ed4606f3eb015dd4a8e28cb9b351476dc0ad4bc6e9f93b19cec130cdf03
LABEL org.opencontainers.image.source="https://github.com/CaRo10Robert/BusinessCaseSimulator"
COPY nginx.conf /etc/nginx/conf.d/default.conf
# The page and every script it loads; nothing else of the repo (tests, docs, slides) goes into the image
COPY index.html *.js /usr/share/nginx/html/
HEALTHCHECK --interval=30s --timeout=3s --retries=3 --start-period=10s --start-interval=2s CMD wget -q --spider http://127.0.0.1:8080/
