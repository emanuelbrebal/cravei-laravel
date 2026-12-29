#!/bin/sh
# Boot do contêiner: migrações e, na demonstração, dados novos a cada subida.
set -e
# Migrações e reset vão pela conexão direta, quando houver: o pooler do Neon
# (PgBouncer em modo transação) não serve para DDL com estado de sessão.
direta="${DB_URL_UNPOOLED:-${DATABASE_URL_UNPOOLED:-}}"
(
    if [ -n "$direta" ]; then export DB_URL="$direta"; fi
    php artisan migrate --force
    if [ "$APP_DEMO" = "true" ]; then
        php artisan demo:reset
    fi
)
# Depois: o cache congela a URL que o app usa em requisições (a pooled).
php artisan config:cache
chown -R www-data:www-data storage bootstrap/cache
exec "$@"
