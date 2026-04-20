#!/usr/bin/env bash
# Turn on the host-mic bridge for a running Android emulator.
# Without this, @react-native-voice/voice gets silence and the recognizer
# returns ERROR_NO_MATCH. macOS may prompt for mic permission on first run.
#
# Usage: ./scripts/emulator-host-mic.sh [port]   (default: 5554)
set -euo pipefail

PORT="${1:-5554}"
TOKEN_FILE="${HOME}/.emulator_console_auth_token"

if [[ ! -f "${TOKEN_FILE}" ]]; then
  echo "error: ${TOKEN_FILE} not found. Is an emulator running?" >&2
  exit 1
fi

{
  echo "auth $(cat "${TOKEN_FILE}")"
  sleep 0.2
  echo "avd hostmicon"
  sleep 0.2
  echo "quit"
} | nc -w 2 localhost "${PORT}" | tail -n 5

echo "host mic enabled on :${PORT}"
