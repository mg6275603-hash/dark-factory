# Dark Factory Architecture

## Overview
This repository defines a 3-seat autonomous software factory orchestrated in **BAND Desktop** using **OpenCode** as the local coding-agent runtime. Each seat operates with an isolated role, a dedicated model, and strict handoff gates so that any incoming engineering specification is planned, built, and independently verified stage by stage without human intervention.

## Agent Roster

| Seat | Room Mention | Runtime | Model | Primary Ownership | Mandate |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Architect** | `@Architect` | OpenCode | `Nemotron 3.5 Super VL Free` | Job intake, environment-first stack selection, stage decomposition, deadlock resolution, final sign-off | `mandates/architect.md` |
| **Builder** | `@Builder` | OpenCode | `Big Pickle` | Production code implementation (one stage at a time), dependency manifests, `Dockerfile`, root-cause bug fixes | `mandates/builder.md` |
| **Inspector QA** | `@Inspector QA` | OpenCode | `DeepSeek V4.1 Flash Free` | Independent automated test authoring, regression suites, offline container audit, `APPROVED`/`REJECTED` verdicts | `mandates/qa.md` |

## Orchestration & Handoff Flow
1. **Job Intake & Planning:** `@Architect` inspects the job specification and available workspace runtimes, writes `PLAN.md` with sequential stages and observable acceptance criteria, and dispatches **Stage 1** to `@Builder`.
2. **Scoped Implementation:** `@Builder` implements only the active stage, runs local self-checks with strict evidence reporting, and hands off to `@Inspector QA`.
3. **Independent Verification Gate:** `@Inspector QA` authors and runs automated tests derived from the job specification and acceptance criteria (plus regressions from prior stages) and audits offline container readiness.
   - On any failure: issues `VERDICT: REJECTED` to `@Builder` with reproduction steps and logs.
   - On full pass: issues `VERDICT: APPROVED` to `@Architect`, who dispatches the next stage or closes the job.
4. **Deadlock Prevention:** After 3 rejections on the same stage, `@Architect` intervenes to simplify or clarify the stage design before re-dispatching.
5. **Communication Hygiene:** Each agent posts once per turn without meta-summaries and only `@`-mentions another seat during concrete handoffs, verdicts, or blockers.

## Host Environment & Offline Container Gate
- **Local Host:** Windows 10 (Host-native OpenCode agents sharing the repository working directory).
- **Available Runtimes:** Node.js v24.13.1 (native `node --test` and `node:assert` for zero-dependency test suites), Python 3.10 / 3.14.
- **Offline Container Verification:**
  - When Docker is available, `@Inspector QA` builds the image from scratch and verifies startup with `--network none`.
  - On hosts without local Docker (such as Windows 10), `@Inspector QA` executes a strict static `Dockerfile` audit (pinned base image, build-time dependency installation, valid `CMD`/`ENTRYPOINT`, zero runtime network calls) paired with a verified clean local startup, while full container build and `--network none` execution are verified in CI (GitHub Actions).

## Replicating This Factory
1. Install **BAND Desktop** and **OpenCode**.
2. Create three OpenCode agents (`Architect`, `Builder`, `Inspector QA`) pointing to the same repository working directory.
3. Load the corresponding `mandates/*.md` file into each agent's **Instructions** and assign the models listed in the roster above.
4. Add all three seats to a clean BAND room and post the job specification mentioning `@Architect`.