# Submission Checklist (Anti-Disqualification)

## Mandatory Requirements
- [ ] At least 3 separate coding-agent seats in BAND Desktop (`Architect`, `Builder`, `QA`).
- [ ] Mandate test passed: ZERO endpoint paths, field names, error codes, or task-specific terms inside `mandates/*.md`.
- [ ] `FACTORY.md` updated with exact model names used in the official run.
- [ ] BAND Desktop room export committed inside the repository.
- [ ] Public GitHub repository with MIT `LICENSE`, clonable without a BAND account.
- [ ] Zero API keys, `.env` files, or credentials in git history.
- [ ] Clean offline container verified (`docker build --no-cache` + `docker run --network none` green on GitHub Actions).
- [ ] Demo video (max 5 minutes) includes the BAND Desktop room recording producing the solution + walkthrough.
- [ ] PDF presentation exported and attached to the submission form.