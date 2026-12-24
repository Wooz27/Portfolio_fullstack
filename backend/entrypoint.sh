#!/bin/sh
set -eu

mkdir -p /app/data/rag /app/media /app/staticfiles

if [ "$(id -u)" = "0" ]; then
    mkdir -p /home/appuser
    chown -R appuser:appuser /app/data /app/media /app/staticfiles /home/appuser 2>/dev/null || true
    export HOME=/home/appuser
    exec setpriv --reuid=1000 --regid=1000 --clear-groups -- "$0" "$@"
fi

python manage.py collectstatic --noinput
python manage.py migrate --noinput
python manage.py sync_rag

exec gunicorn config.wsgi:application \
    --bind "0.0.0.0:${BACKEND_PORT:-8000}" \
    --workers 2 \
    --threads 4 \
    --timeout 120 \
    --access-logfile -
