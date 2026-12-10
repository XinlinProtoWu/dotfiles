#!/usr/bin/env bash
# waybar button: show + cycle the TLP power profile (and stage the GPU mode).
set -u

POWER_MODE=$HOME/.local/bin/power-mode

case "${1:-}" in
  next|prev) "$POWER_MODE" "$1" >/dev/null 2>&1 || true ;;
esac

profile=$("$POWER_MODE" get 2>/dev/null) || profile=balanced
[[ -n $profile ]] || profile=balanced
gpu=$("$POWER_MODE" gpu 2>/dev/null) || gpu=unknown
[[ -n $gpu ]] || gpu=unknown

case "$profile" in
  performance) icon=$'\uf0e7'; label="Performance" ;;
  balanced)    icon=$'\uf24e'; label="Balanced" ;;
  power-saver) icon=$'\uf06c'; label="Power Saver" ;;
  *)           icon="?";       label="$profile" ;;
esac

tooltip="Power profile: $label\\nGPU boot mode: $gpu\\nLeft-click: next · Right-click: previous"

NBSP=$'\u00a0'

jq -nc \
  --arg text "${icon}${NBSP} ${label}" \
  --arg tooltip "$tooltip" \
  --arg class "$profile" \
  '{text: $text, tooltip: $tooltip, class: $class}'
