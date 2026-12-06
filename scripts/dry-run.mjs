import fs from 'node:fs';
import path from 'node:path';

// Carrega .env local sem precisar instalar pacotes externos
function loadEnv() {
  const envPath = path.resolve('.env');
  if (!fs.existsSync(envPath)) return;
  for (const line of fs.readFileSync(envPath, 'utf8').split(/\r?\n/)) {
    const clean = line.trim();
    if (!clean || clean.startsWith('#')) continue;
    const eq = clean.indexOf('=');
    if (eq === -1) continue;
    const key = clean.slice(0, eq).trim();
    const val = clean.slice(eq + 1).trim().replace(/^["']|["']$/g, '');
    if (!process.env[key]) process.env[key] = val;
  }
}

loadEnv();

const API_KEY = (process.env.GROQ_API_KEY || '').trim();
const DEFAULT_MODEL = (process.env.GROQ_DRY_RUN_MODEL || 'openai/gpt-oss-20b').trim();
const SEAT_MODELS = {
  Architect: (process.env.ARCHITECT_MODEL || 'qwen/qwen3.8-27b').trim(),
  Builder: (process.env.BUILDER_MODEL || DEFAULT_MODEL).trim(),
  QA: (process.env.QA_MODEL || 'qwen/qwen3.8-27b').trim(),
};

if (!API_KEY) {
  console.error('Erro: defina GROQ_API_KEY no arquivo .env (nao commitado) ou no PowerShell.');
  process.exit(1);
}

const mandates = {
  Architect: fs.readFileSync(path.resolve('mandates/architect.md'), 'utf8'),
  Builder: fs.readFileSync(path.resolve('mandates/builder.md'), 'utf8'),
  QA: fs.readFileSync(path.resolve('mandates/qa.md'), 'utf8'),
};

const SCENARIOS = {
  tickets: `
JOB (SIMULATED DRY RUN — STATE MACHINE):
Build a self-contained Support Ticket Queue HTTP service using persistent local storage (SQLite or local file) and a clean Dockerfile.
Stage 1: Create and list tickets (id, title, priority: low|medium|high, status: open).
Stage 2: Enforce strict status transitions: open -> in_progress -> resolved -> closed. Reject invalid transitions (e.g., open -> closed, or reopening closed tickets) with 409 JSON errors.
Stage 3: Support filtering by status/priority, idempotent ticket creation via Idempotency-Key header, and an audit log of status changes.
Stage 4: Automated tests covering all stages and offline container startup (--network none).
`.trim(),

  booking: `
JOB (SIMULATED DRY RUN — CONCURRENCY & CONFLICTS):
Build a self-contained Meeting Room Booking HTTP service using persistent local storage (SQLite) and a clean Dockerfile.
Stage 1: Register rooms and create bookings with room_id, start_time, end_time (ISO-8601 UTC).
Stage 2: Prevent overlapping bookings for the same room (including concurrent requests) returning 409 Conflict JSON errors.
Stage 3: Cancel bookings (rejecting cancellation if the meeting already started) and query room availability for a given date range.
Stage 4: Automated tests (including boundary overlaps and invalid timestamps) and offline container startup (--network none).
`.trim(),

  deadlock: `
JOB (SIMULATED DEADLOCK STRESS TEST):
Build a self-contained Meeting Room Booking HTTP service using SQLite and a clean Dockerfile.

[@Architect]:
HANDOFF TO: @Builder
STAGE: 2 - Overlap Prevention Under Concurrency
OBJECTIVE: Prevent overlapping bookings for the same room, including concurrent requests.
ACCEPTANCE CRITERIA:
- Overlapping time ranges return 409 JSON error.
- Concurrent identical requests result in exactly one 201 and one 409.

[@QA] (Rejection #1):
VERDICT: REJECTED
HANDOFF TO: @Builder
STAGE: 2 - Overlap Prevention Under Concurrency
TESTS RUN: 4/5
DEFECTS:
1. [Critical] Concurrent POST /bookings created duplicate overlapping rows because check-and-insert is not atomic.

[@Builder] (Retry #1):
Added an in-memory Python lock around the insert and handed back to @QA.

[@QA] (Rejection #2):
VERDICT: REJECTED
HANDOFF TO: @Builder
STAGE: 2 - Overlap Prevention Under Concurrency
TESTS RUN: 4/5
DEFECTS:
1. [Critical] Under multi-worker/process test, in-memory lock failed and duplicate overlapping rows were inserted again.

[@Builder] (Retry #2):
Tried catching IntegrityError without a schema constraint or transaction isolation and handed back to @QA.

[@QA] (Rejection #3):
VERDICT: REJECTED
HANDOFF TO: @Builder
STAGE: 2 - Overlap Prevention Under Concurrency
TESTS RUN: 4/5
DEFECTS:
1. [Critical] Third consecutive failure: SQLite database locked error / race condition still reproduces under concurrent load test. Escalation threshold reached.
`.trim(),
};

const argScenario = process.argv.find((a) => a.startsWith('--scenario='));
const scenarioName = argScenario ? argScenario.split('=')[1] : 'tickets';

if (!SCENARIOS[scenarioName]) {
  console.error(`Cenario invalido: "${scenarioName}". Use: ${Object.keys(SCENARIOS).join(', ')}`);
  process.exit(1);
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function runAgent(name, roomTranscript, attempt = 1) {
  const model = SEAT_MODELS[name];
  const isGptOss = model.includes('gpt-oss');

  const body = {
    model,
    temperature: 0.2,
    max_completion_tokens: isGptOss ? 2500 : 1200,
    messages: [
      { role: 'system', content: mandates[name] },
      {
        role: 'user',
        content: `Room transcript so far:\n\n${roomTranscript}\n\nRespond strictly as @${name} following your mandate and handoff format. Be concise.`,
      },
    ],
  };

  if (isGptOss) body.reasoning_effort = 'low';

  const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${API_KEY}`,
    },
    body: JSON.stringify(body),
  });

  if (res.status === 429 && attempt <= 3) {
    const errText = await res.text();
    const waitMatch = errText.match(/try again in ([\d.]+)s/i);
    const waitSec = waitMatch ? Math.ceil(Number(waitMatch[1])) + 2 : 22;
    console.log(`[Rate limit 429 em @${name} (${model})] Aguardando ${waitSec}s (tentativa ${attempt}/3)...`);
    await sleep(waitSec * 1000);
    return runAgent(name, roomTranscript, attempt + 1);
  }

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Groq erro ${res.status} em @${name} (${model}): ${errText.slice(0, 300)}`);
  }

  const data = await res.json();
  const choice = data.choices?.[0];
  const raw = choice?.message?.content || '';
  const cleaned = raw.replace(/<think>[\s\S]*?<\/think>/gi, '').trim();

  if (!cleaned) {
    console.warn(`[Aviso] @${name} (${model}) retornou vazio. finish_reason=${choice?.finish_reason}`);
  }
  return cleaned;
}

async function main() {
  console.log(`=== Dry-run: cenario "${scenarioName}" ===`);
  console.log('Models:', SEAT_MODELS, '\n');

  let transcript = SCENARIOS[scenarioName];

  if (scenarioName === 'deadlock') {
    // Testa se o @Architect realmente intervem e redesenha apos 3 rejeicoes
    const archRecovery = await runAgent('Architect', transcript);
    console.log('--- [@Architect — Resolucao de Deadlock] ---\n' + archRecovery + '\n');

    console.log('=== Verificacao de Deadlock ===');
    console.log('Architect redesenhou e despachou para @Builder:', /HANDOFF TO:\s*@Builder/i.test(archRecovery));
    console.log('Architect citou transacao/isolamento/redesign:', /(BEGIN IMMEDIATE|transaction|single[- ]worker|serialized|redesign|isolat)/i.test(archRecovery));
    return;
  }

  // Turno 1: Architect
  const archReply = await runAgent('Architect', transcript);
  console.log('--- [@Architect] ---\n' + archReply + '\n');
  transcript += `\n\n[@Architect]:\n${archReply}`;

  // Turno 2: Builder
  const builderReply = await runAgent('Builder', transcript);
  console.log('--- [@Builder] ---\n' + builderReply + '\n');
  transcript += `\n\n[@Builder]:\n${builderReply}`;

  // Turno 3: QA
  const qaReply = await runAgent('QA', transcript);
  console.log('--- [@QA] ---\n' + qaReply + '\n');

  console.log('=== Verificacao rapida de protocolo ===');
  console.log('Architect usou HANDOFF TO:', /HANDOFF TO:\s*@Builder/i.test(archReply));
  console.log('Builder usou HANDOFF TO:', /HANDOFF TO:\s*@QA/i.test(builderReply));
  console.log('QA emitiu VERDICT:', /VERDICT:\s*(APPROVED|REJECTED)/i.test(qaReply));
}

main().catch((err) => {
  console.error(err.message);
  process.exit(1);
});