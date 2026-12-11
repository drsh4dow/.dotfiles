#!/usr/bin/env bash
set -euo pipefail

src="$(cd "$(dirname "$0")" && pwd)"
dst="${HERDR_APP_HOME:-$HOME/.config/herdr-app}"

pending_link=""
trap 'if [[ -n "$pending_link" ]]; then rm -f "$pending_link"; fi' EXIT

link() {
  local target="$1" path="$2"
  if [[ -e "$path" && ! -L "$path" ]] && [[ "$(realpath -- "$path")" == "$(realpath -- "$target")" ]]; then
    echo "skip: $path already resolves to $target" >&2
    return
  fi
  pending_link="$(dirname "$path")/.$(basename "$path").new"
  ln -sfn "$target" "$pending_link"

  if [[ -e "$path" && ! -L "$path" ]]; then
    if diff -rq -x '*.d.ts' -x jsconfig.json "$target" "$path" >/dev/null; then
      rm -rf "$path"
    else
      local backup
      backup="$path.bak.$(date +%Y%m%d-%H%M%S)"
      mv "$path" "$backup"
      echo "kept local edits in $backup" >&2
    fi
  fi

  mv -T "$pending_link" "$path"
  pending_link=""
}

mkdir -p "$dst/mods" "$dst/layouts"
link "$src/mods/hive-brand" "$dst/mods/hive-brand"
link "$src/layouts/ow-main.json" "$dst/layouts/ow-main.json"
