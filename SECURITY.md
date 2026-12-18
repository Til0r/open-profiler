# Security policy

## Reporting a vulnerability

Please do not open a public issue. Report it privately through
[GitHub security advisories](https://github.com/Til0r/open-profiler/security/advisories/new).
You will get a first answer within a few days.

## What this project handles

Open Profiler is a static site: it has no backend, no accounts and no user data. The main risks are
a leaked credential in a fork or a vulnerable dependency.

## Keeping secrets out of the repository

- Real values go in a local `.env` file, which git ignores. Copy [`.env.example`](./.env.example) and fill it in.
- In GitHub Actions, store values as repository secrets and read them as `secrets.NAME`.
- Workflows that run on pull requests must not use secrets. The CI workflow in this repository does not.
- If a secret was ever committed, revoke it first, then remove it from the history.
