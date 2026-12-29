#!/usr/bin/env bash
set -Eeuo pipefail
PROJECT_DIR="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)"
CAPTURE_URL="${CAPTURE_URL:?Set CAPTURE_URL to the exact preview URL}"
CAPTURE_DIR="${CAPTURE_DIR:?Set CAPTURE_DIR to the evidence output directory}"
mkdir -p "$CAPTURE_DIR"

run_timed() {
  printf '+ '
  printf '%q ' "$@"
  printf '\n'
  /usr/bin/time -p "$@"
}

# The runtime capture harness opens the supplied URL in its own browser, waits for
# page rendering, saves both viewports, and closes that browser on success or error.
export CAPTURE_STRICT=1
run_timed node "${RUNTIME_DIR:?}/scripts/default-capture.mjs"
