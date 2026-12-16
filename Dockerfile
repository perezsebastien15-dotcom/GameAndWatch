# Coup de Pression : jeu statique (HTML/CSS/JS sans build) servi par nginx, sans état ni volume.
FROM nginxinc/nginx-unprivileged:stable-alpine
# nginx ne compresse rien par défaut : ui.js passe d'environ 30 Ko à moins de 10.
RUN printf 'gzip on;\ngzip_types text/css application/javascript image/svg+xml;\ngzip_min_length 512;\n' > /etc/nginx/conf.d/gzip.conf
COPY index.html ui.js game.js icon.svg /usr/share/nginx/html/
EXPOSE 8080
HEALTHCHECK --interval=30s --timeout=5s --start-period=5s \
  CMD wget -q -O /dev/null http://127.0.0.1:8080/ || exit 1
