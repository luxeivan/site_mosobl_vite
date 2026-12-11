#!/usr/bin/env bash
# Выкладка тестовой сборки на стенд mosobl.luxeivan.ru (192.168.1.65).
#
# Стенд — обычная статика: nginx раздаёт /srv/mosobl/current, куда указывает
# симлинк на каталог релиза. Поэтому «залить готовую сборку» = распаковать dist
# в новый релиз и переставить симлинк. Откат — такая же перестановка симлинка,
# nginx перезапускать не нужно (путь открывается на каждый запрос):
#
#   ssh werstakoff@192.168.1.65 'ln -sfn /srv/mosobl/releases/<старый> /srv/mosobl/current'
#
# Запуск из корня репозитория:
#   npm run deploy:test                  # сборка + выкладка
#   SKIP_BUILD=1 npm run deploy:test     # выложить уже собранный dist/
#
# Переопределяется переменными окружения: DEPLOY_HOST, DEPLOY_DIR, DEPLOY_KEY.
#
# Про ssh: сервер ограничивает частоту новых подключений (быстрые повторы
# начинают отваливаться по таймауту), поэтому архив едет одним потоком в одном
# ssh-сеансе, а подключение повторяется с паузой.

set -euo pipefail

HOST="${DEPLOY_HOST:-werstakoff@192.168.1.65}"
DIR="${DEPLOY_DIR:-/srv/mosobl}"
KEY="${DEPLOY_KEY:-$HOME/.ssh/bitrix_deploy}"
STAMP="$(date +%Y%m%d-%H%M%S)"

cd "$(dirname "$0")/.."

if [ "${SKIP_BUILD:-0}" != "1" ]; then
  npm run build
fi

[ -f dist/index.html ] || { echo "нет dist/index.html — сначала сборка" >&2; exit 1; }

SSH_OPTS=(-i "$KEY" -o ConnectTimeout=15 -o BatchMode=yes -o StrictHostKeyChecking=accept-new)

remote() {
  local attempt
  for attempt in 1 2 3 4 5; do
    # shellcheck disable=SC2029
    if tar -czf - -C dist . | ssh "${SSH_OPTS[@]}" "$HOST" "$1"; then
      return 0
    fi
    echo "попытка $attempt не прошла, пауза 20 с…" >&2
    sleep 20
  done
  echo "не удалось выложить: сервер не отвечает" >&2
  return 1
}

remote "set -e
  mkdir -p '$DIR/releases/$STAMP'
  tar -xzf - -C '$DIR/releases/$STAMP'
  ln -sfn '$DIR/releases/$STAMP' '$DIR/current'
  # держим три последних релиза, остальные удаляем
  ls -1dt '$DIR'/releases/* | tail -n +4 | xargs -r rm -rf
  echo \"выложено: $STAMP\"
  du -sh '$DIR/releases/$STAMP'
  ls -1dt '$DIR'/releases/* | head -3"

echo "готово: https://mosobl.luxeivan.ru"
