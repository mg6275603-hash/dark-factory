# Dark Factory — Autonomous Multi-Agent Coding Band

A generic, task-agnostic multi-agent coding factory designed for **BAND Desktop** using cloud-hosted open-weight models.

## Factory Architecture
This factory separates planning, implementation, and independent verification across three seats:

1. **Architect (`mandates/architect.md`)** — Decomposes any incoming job into sequential stages, defines contracts and offline container strategy, resolves deadlocks (max 3 rejections per stage), and signs off only after full QA approval.
2. **Builder (`mandates/builder.md`)** — Implements one stage at a time, maintains dependency manifests and `Dockerfile`, and applies root-cause fixes to QA defect reports.
3. **QA Gatekeeper (`mandates/qa.md`)** — Designs independent automated tests (happy paths, edge cases, regressions), audits offline container readiness, and issues `APPROVED` or `REJECTED` verdicts.

See [`FACTORY.md`](./FACTORY.md) for the full orchestration workflow and handoff rules.

## Repository Contents
- `mandates/` — Generic, reusable seat mandates (zero task-specific references).
- `FACTORY.md` — Factory architecture, seat ownership, and deadlock prevention rules.
- `.github/workflows/container-check.yml` — Automated clean build and offline (`--network none`) container verification.
- `band-export/` — Exported BAND Desktop room log (added after the official kick-off run).

## Running the Generated Service (Offline Container)
```bash
docker build --no-cache -t dark-factory-app .
docker run --rm --network none dark-factory-app
```

## License
MIT — see [`LICENSE`](./LICENSE).