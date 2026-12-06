# Dark Factory Hackathon — Presentation Deck Outline (PDF)

> **Design tip:** Keep 1 core idea per slide, dark background with high-contrast text, and real screenshots from your BAND Desktop room and GitHub Actions run. Export to PDF via Google Slides or Canva (no local software required).

---

## Slide 1 — Title & Overview
- **Title:** Autonomous Dark Factory: Small-Model Multi-Agent Coding Band
- **Subtitle:** Solo Entry — Competing in General & Small-Model Tracks
- **Key Tagline:** Three specialized seats, zero human steering, 100% cloud-hosted small open-weight models.
- **Metadata:**
  - Builder: [Your Name / GitHub Handle]
  - Platform: BAND Desktop + GroqCloud API
  - Repository: `https://github.com/<YOUR_USER>/dark-factory` (MIT License)

---

## Slide 2 — Factory Architecture & Seat Ownership
- **Visual:** Clean diagram showing the cyclical handoff loop:
  `Job -> @Architect -> @Builder -> @QA Gatekeeper`
  - `VERDICT: REJECTED` loops back to `@Builder` (max 3 retries -> escalates to `@Architect`).
  - `VERDICT: APPROVED` advances to `@Architect` for the next stage or final sign-off.
- **Seat Responsibilities:**
  - **Architect (`mandates/architect.md`):** Stage decomposition, environment-first stack choice, deadlock resolution, final sign-off. Never writes production code.
  - **Builder (`mandates/builder.md`):** Single-stage implementation, dependency manifests, `Dockerfile`, root-cause bug fixes. Never self-approves.
  - **QA Gatekeeper (`mandates/qa.md`):** Independent automated tests (happy paths, edge cases, regressions), offline container audit, strict `APPROVED`/`REJECTED` gate.

---

## Slide 3 — Strictly Generic Mandates (The Mandate Test)
- **Headline:** Built as a Reusable Factory, Not a Task Script
- **Bullet Points:**
  - Zero endpoint paths, field names, error codes, or task-specific hints inside `mandates/*.md`.
  - Structured handoff contracts (`HANDOFF TO:` / `VERDICT:`) enforce deterministic turn-taking.
  - Built-in safeguards: **Strict Evidence Rule** (forbids fabricated test output), **Environment-First Stack Selection**, and **3-Strike Deadlock Breaker**.
- **Visual:** Side-by-side snippet of the `When to Say NO` section from `mandates/qa.md`.

---

## Slide 4 — Hybrid Small-Model Allocation & Pre-Kickoff Benchmark
- **Headline:** Smart Model Routing Beats Homogeneous Setups
- **Why Hybrid?** Prevents single-model API rate limits (`429`) and eliminates self-review blind spots while running entirely on small open-weight models (zero GPU required).
- **Pre-Kickoff Dry-Run Benchmark Table:**

| Metric | Homogeneous `gpt-oss-20b` (3 seats) | Hybrid (`qwen3.8-27b` + `gpt-oss-20b`) |
| :--- | :--- | :--- |
| API Rate Limits (`429`) | 0 | 0 |
| Handoff Protocol Compliance | 3/3 | 3/3 |
| Architect Persistence & Stack | Dropped persistence (in-memory) | Enforced persistent local storage |
| QA Gatekeeper Rigor | **Failed:** rubber-stamped missing code | **Passed:** rejected missing artifacts & audited offline claims |

- **Final Seat Mapping:**
  - `@Architect`: `qwen/qwen3.8-27b`
  - `@Builder`: `openai/gpt-oss-20b` (`reasoning_effort: low`)
  - `@QA`: `qwen/qwen3.8-27b` *(independent family from Builder)*

---

## Slide 5 — Official Run Results (Hands-Off Execution)
- **Headline:** [FILL AFTER OFFICIAL RUN: e.g., X/X Stages Passed With Zero Human Steering]
- **Metrics Box:**
  - Stages Passed: `[X / Total]`
  - Automated Tests Passing: `[X / X]`
  - QA Rejections Caught & Fixed Autonomously: `[N cycles]`
  - Human Interventions During Run: **0**
- **Visual:** Screenshot of the live BAND Desktop room board showing the 3 active seats and completed work items.

---

## Slide 6 — Agent Collaboration Highlight (Real Pushback Moment)
- **Headline:** How `@QA` Caught a Real Bug and `@Builder` Fixed It
- **Visual:** Cropped screenshot from the BAND Desktop room export showing:
  1. `@QA` issuing `VERDICT: REJECTED` with reproduction steps and failing test output.
  2. `@Builder` applying the root-cause fix and handing back.
  3. `@QA` re-running regression tests and issuing `VERDICT: APPROVED`.
- **Takeaway:** Separating Builder and QA across different model families turned QA into a real gatekeeper instead of a rubber stamp.

---

## Slide 7 — Clean Offline Container Verification
- **Headline:** Deterministic Build & Zero-Network Execution Proof
- **How We Verify:** Every push triggers `.github/workflows/container-check.yml`:
  1. `docker build --no-cache -t dark-factory-app .`
  2. `docker run -d --network none dark-factory-app`
  3. Startup health verification with zero outbound network access.
- **Visual:** Screenshot of the green **Clean Offline Container Check** workflow run on GitHub Actions + container logs.

---

## Slide 8 — Reproducibility & Submission Artifacts
- **Everything a Judge Needs (No BAND Account Required):**
  - Public MIT Repository: `https://github.com/<YOUR_USER>/dark-factory`
  - Generic Mandates: `mandates/architect.md`, `mandates/builder.md`, `mandates/qa.md`
  - Architecture Spec: `FACTORY.md`
  - BAND Room Export: `band-export/[filename]`
  - Demo Video (with BAND room recording): `[YouTube / Upload Link]`
- **Quickstart:**
  ```bash
  git clone [https://github.com/](https://github.com/)<YOUR_USER>/dark-factory.git
  docker build --no-cache -t dark-factory-app .
  docker run --rm --network none dark-factory-app