#!/usr/bin/env nu

try {
  (rg -n
    -e '\|\|'
    -e '\?\?'
    -g '!package-lock.json'
    -g '!playwright/lighthouse-report/'
    -g '!scripts/check-fail-safe.nu'
    .)
  exit 1
}
