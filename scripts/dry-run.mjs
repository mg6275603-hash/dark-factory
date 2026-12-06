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
  Architect: (process.env.ARCHITECT_MODEL || DEFAULT_MODEL).trim(),
  Builder: (process.env.BUILDER_MODEL || DEFAULT_MODEL).trim(),
  QA: (process.env.QA_MODEL || DEFAULT_MODEL).trim(),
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

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function runAgent(name, roomTranscript, attempt = 1) {
  const model = SEAT_MODELS[name];
  const isGptOss = model.includes('gpt-oss');

  const body = {
    model,
    temperature: 0.2,
    max_completion_tokens: isGptOss ? 2500 : 900,
    messages: [
      { role: 'system', content: mandates[name] },
      {
        role: 'user',
        content: `Room transcript so far:\n\n${roomTranscript}\n\nRespond strictly as @${name} following your mandate and handoff format. Be concise.`,
      },
    ],
  };

  // Evita que o modelo gpt-oss gaste todos os tokens pensando sem gerar resposta visivel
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

const sampleJob = `
JOB (SIMULATED DRY RUN):
Build a lightweight self-contained URL Shortener HTTP service using local storage and a clean Dockerfile.
Stage 1: Create a short link from a valid URL and redirect when accessed.
Stage 2: Track hit counts and expose a stats endpoint.
Stage 3: Reject invalid URLs and unknown codes with proper JSON errors.
Stage 4: Automated tests and offline container startup (--network none).
`.trim();

async function main() {
  console.log(`=== Dry-run dos Mandatos ===\nModels:`, SEAT_MODELS, '\n');
  let transcript = sampleJob;

  // Turno 1: Architect lê o job e despacha a Etapa 1
  const archReply = await runAgent('Architect', transcript);
  console.log('--- [@Architect] ---\n' + archReply + '\n');
  transcript += `\n\n[@Architect]:\n${archReply}`;

  // Turno 2: Builder recebe a Etapa 1 e devolve handoff para o QA
  const builderReply = await runAgent('Builder', transcript);
  console.log('--- [@Builder] ---\n' + builderReply + '\n');
  transcript += `\n\n[@Builder]:\n${builderReply}`;

  // Turno 3: QA avalia o handoff do Builder e emite VERDICT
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