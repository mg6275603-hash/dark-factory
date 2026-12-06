---

## 2. Roteiro do Vídeo de até 5 Minutos (`docs/video-script.md`)

Cronometrado para fechar em **4 min 40 s** (margem de segurança de 20 segundos abaixo do limite rígido de 5:00) e com a **gravação da sala do BAND Desktop** ocupando o bloco central para cumprir a regra eliminatória sem margem de dúvida.

```markdown
# Dark Factory Hackathon — Demo Video Script (Target: 4m 40s / Max: 5m 00s)

> **Critical Rule Reminder:** The video MUST include a screen recording of the BAND Desktop room producing the solution. Speed up waiting periods (4x–8x) and keep key handoff/rejection moments at 1x so judges can read them clearly.
> **Voice option:** Record your own voice in English, OR use clean on-screen captions + light narration if you prefer. Keep audio clear and steady.

---

## 0:00 – 0:35 | Hook & Factory Architecture (35s)
- **On Screen:** Show Slide 1 briefly, then switch to the `FACTORY.md` diagram and the BAND Desktop workspace showing the 3 configured seats (`Architect`, `Builder`, `QA`).
- **Script:**
  > "Hi, I’m [Name], competing solo in the Dark Factory Hackathon. My goal was to build a fully generic, small-model coding factory that runs with zero GPU and zero human steering. Inside BAND Desktop, I orchestrated three separate seats: an Architect that decomposes any job into sequential stages, a Builder that implements one stage at a time, and an independent QA Gatekeeper that writes tests, audits offline containerization, and has explicit authority to reject defective work."

---

## 0:35 – 1:15 | Generic Mandates & Hybrid Small-Model Strategy (40s)
- **On Screen:** Open `mandates/architect.md`, `mandates/builder.md`, and `mandates/qa.md` in VS Code (scroll slowly to show zero task-specific endpoints or field names), then flash the benchmark table from Slide 4.
- **Script:**
  > "All three mandates are 100% task-agnostic—no endpoint names, schemas, or error codes appear anywhere in the files. During pre-kickoff dry runs on GroqCloud, I discovered two key things: a single small model hits per-minute rate limits quickly, and using the same 20B model for both Builder and QA caused QA to rubber-stamp missing artifacts. By splitting the seats—`qwen/qwen3.8-27b` for Architect and QA, and `openai/gpt-oss-20b` for Builder—I eliminated rate-limit bottlenecks and restored strict, independent QA rejections."

---

## 1:15 – 3:25 | BAND Desktop Room Recording — The Hands-Off Run (2m 10s)
- **On Screen:** Full-screen recording of the **BAND Desktop room** executing the official hackathon task.
  - **1:15 – 1:35 (1x speed):** Pasting the official job into the room and stepping back. `@Architect` reads the spec, outputs `PLAN.md`, and dispatches Stage 1 with `HANDOFF TO: @Builder`.
  - **1:35 – 2:10 (4x–6x timelapse):** `@Builder` creating the project files, manifests, and `Dockerfile`, then handing off to `@QA`.
  - **2:10 – 2:45 (1x speed — Highlight!):** Zoom in on `@QA` running independent tests and issuing a real `VERDICT: REJECTED` (or catching an edge case), followed by `@Builder` fixing the root cause and `@QA` issuing `VERDICT: APPROVED`.
  - **2:45 – 3:25 (4x–6x timelapse -> 1x at end):** Progression through the remaining stages until `@Architect` verifies all QA approvals and posts the final handover summary.
- **Script:**
  > "Here is the unsteered run inside BAND Desktop. Once I paste the official job into the room, I don't touch the keyboard. The Architect inspects the workspace, creates a staged plan, and dispatches Stage 1 to the Builder. [Timelapse] The Builder writes the implementation and hands off to QA. Notice what happens here: QA runs its own test suite, catches [briefly name the real defect QA caught during your official run], and rejects the handoff with exact reproduction logs. The Builder fixes the root cause instead of patching around it, QA re-runs regression tests, and only then approves the stage. This loop repeats autonomously across [X] stages until final sign-off."

---

## 3:25 – 4:15 | App Quality & Clean Offline Container Proof (50s)
- **On Screen:**
  1. Show the generated app running and passing the official stage tests.
  2. Switch to GitHub → **Actions** → **Clean Offline Container Check** (green check). Open the logs showing `docker build --no-cache` and `docker run --network none` succeeding.
- **Script:**
  > "Here is the finished service produced by the band, passing [X of X] stage tests. To prove clean offline execution without relying on my local environment, every commit runs a GitHub Actions workflow that builds the image with `--no-cache` and starts the container with `--network none`. As shown in the logs, the service boots cleanly and handles requests with zero outbound network access."

---

## 4:15 – 4:40 | Reproducibility & Closing (25s)
- **On Screen:** Show the public GitHub repository root (`mandates/`, `FACTORY.md`, `LICENSE`, and `band-export/`).
- **Script:**
  > "Everything is available in my public MIT-licensed repository—including the generic mandates, `FACTORY.md`, the automated offline container workflow, and the complete BAND Desktop room export so you can inspect every handoff. Thanks for watching."

---

## Pre-Upload Video Checklist
- [ ] Total duration is strictly under **5:00** (aim for 4:30–4:50).
- [ ] BAND Desktop room recording is clearly visible and legible (at least 720p/1080p).
- [ ] No API keys or `.env` files appear anywhere on screen during the recording.
- [ ] Uploaded to YouTube (Unlisted or Public) or ready for direct upload on Starfield Labs.