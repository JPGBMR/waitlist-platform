# Waitlist Platform PoC

Local waitlist intake/list/filter/export application.

## Scope

- Add entries with `name`, `email`, `source`, `status`.
- Validate email and block duplicate emails.
- Filter/search and export local JSON.
- Deterministic sample seed mode.

## Persistence

- Local storage only (`waitlist-platform-v1`).
- Falls back to session mode if storage is unavailable.

## Exclusions

- No email delivery.
- No external database.
- No auth or backend APIs.
