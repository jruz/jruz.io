#!/usr/bin/env nu

def main [] {
    let result = (^rg -n
        -e '\|\|'
        -e '\?\?'
        -g '!bun.lock'
        -g '!package-lock.json'
        -g '!playwright/lighthouse-report/'
        -g '!check-fail-safe.nu'
        . | complete)

    if $result.exit_code == 0 {
        print --stderr "[ERROR] Fail-safe patterns found (|| and ?? are banned):"
        print --stderr $result.stdout
        exit 1
    }
    print "OK"
}
