# Dark Factory Architecture

## Overview
This factory uses three specialized coding-agent seats orchestrated inside BAND Desktop, backed by cloud-hosted open-weight models via API. All mandates are task-agnostic and reusable across any software specification.

## Agent Seats & Roles
1. **Architect (`mandates/architect.md`)**: Breaks the job into sequential stages, defines contracts and offline container strategy, resolves deadlocks (max 3 retries), and issues final sign-off.
2. **Builder (`mandates/builder.md`)**: Implements one stage at a time, maintains dependency manifests and `Dockerfile`, and fixes defects reported by QA.
3. **QA Gatekeeper (`mandates/qa.md`)**: Writes independent automated tests (happy paths, edge cases, regressions), audits container offline readiness, and issues `APPROVED` or `REJECTED` verdicts.

## Handoff & Quality Loop
- `Architect` dispatches one stage to `Builder`.
- `Builder` implements, runs local checks, and hands off to `QA`.
- `QA` runs automated tests and either returns concrete defect reports (`REJECTED`) to `Builder` or approves (`APPROVED`) back to `Architect`.
- After 3 consecutive rejections on the same stage, control returns to `Architect` to simplify the design and prevent infinite loops.

## Clean Offline Container Verification
Every push triggers `.github/workflows/container-check.yml`, which builds the `Dockerfile` from scratch in a clean Linux runner and verifies startup with `--network none`.