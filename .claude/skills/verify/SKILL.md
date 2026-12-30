---
name: verify
description: Run every quality check for this project (formatting, lint, type check, unit tests, E2E) and report the results. Use before committing or opening a PR, after finishing a feature or fix, or when asked to verify, check or validate the work. Runs the same checks as CI.
---

# Verify

Run all the checks, even if an early one fails, so the report is complete.

## 1. Static checks and unit tests

These are independent. Run them at the same time, as four separate Bash calls in one message:

- `yarn format:check`
- `yarn lint`
- `yarn typecheck`
- `yarn test`

## 2. E2E tests

Run this after step 1 has finished: it can start `next dev`, which rewrites the generated types in `.next/` that the type check reads.

- `yarn test:e2e --reporter=list`

Keep `--reporter=list`: the default HTML reporter opens a report server on failure and never exits.

This needs `DATABASE_URL` in `.env.local` and Playwright's Chromium. If one is missing, report E2E as not run and say why. Do not install anything without asking.

## 3. Report

Give one line per check: passed, failed or not run. For each failure, include the relevant error and its `file:line`, and say whether it comes from the current changes or was already there.

- Do not fix anything unless asked. If asked, fix the cause, then re-run the failed checks and any others the fix could affect.
- Never make a check pass by skipping or weakening a test, disabling a lint rule or adding a type cast that hides the error.
- Do not say the work is verified if a check failed or was not run.
