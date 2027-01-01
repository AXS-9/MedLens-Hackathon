const GEMINI_API_BASE = 'https://generativelanguage.googleapis.com/v1beta/models';
const PRIMARY_MODEL = 'gemini-3.5-flash-lite';
const FALLBACK_MODELS = ['gemini-3.6-flash', 'gemini-3.8-flash'];
const REQUEST_TIMEOUT_MS = 8000;

const ALLOWED_STATUSES = {
  supported: 'Supported by evidence',
  mixed: 'Needs context',
  myth: 'Common myth',
};

const OFFICIAL_DOMAINS = {
  NHS: ['nhs.uk'],
  WHO: ['who.int'],
  CDC: ['cdc.gov'],
  MedlinePlus: ['medlineplus.gov', 'nlm.nih.gov'],
};

const SYSTEM_INSTRUCTION = `You are MedLens, a careful, non-diagnostic public health education verifier.

Strict rules:
1. NEVER diagnose, prescribe, recommend specific medications/dosages for the user, or give personal medical advice.
2. Base explanations ONLY on established public health consensus from NHS, WHO, CDC, and MedlinePlus.
3. Evaluate ANY health claim or question accurately:
  - Use "supported" when strong scientific consensus clearly supports the claim (or clearly answers "yes").
  - Use "mixed" when evidence is partial, conditional, still evolving, depends on individual factors, or is a general open-ended question without a simple true/false verdict.
  - Use "myth" when established scientific consensus clearly refutes the claim (or clearly answers "no" to a common misconception).
4. Write clear, calm, neutral, empathetic educational copy free of alarmism or speculation.
5. For "sourceName", choose the single best authority from: "NHS", "WHO", "CDC", or "MedlinePlus".
6. For "sourceUrl", return a REAL official search URL for the topic on that exact site using one of these exact templates:
  - NHS: https://www.nhs.uk/search/results?q=<url-encoded short topic>
  - WHO: https://www.who.int/home/search-results?indexCatalogue=genericsearchindex1&searchQuery=<url-encoded short topic>&wordsMode=AnyWord
  - CDC: https://search.cdc.gov/search/?query=<url-encoded short topic>
  - MedlinePlus: https://vsearch.nlm.nih.gov/vivisimo/cgi-bin/query-meta?v%3Aproject=medlineplus&v%3Asources=medlineplus-bundle&query=<url-encoded short topic>
7. Return valid JSON ONLY matching the exact requested schema. Do not wrap in markdown code fences.

Required JSON schema:
{
  "title": "Short clean claim title (e.g., Cracking knuckles causes arthritis)",
  "category": "Short category (e.g., Joints & Bones, Supplements, Cold & Flu, Nutrition, Sleep)",
  "status": "supported" | "mixed" | "myth",
  "summaryLine": "Short 5-7 word verdict subtitle",
  "sourceName": "NHS" | "WHO" | "CDC" | "MedlinePlus",
  "sourceUrl": "Real official search URL for this topic on that site",
  "explanations": {
    "standard": "Clear clinical summary (3-4 sentences)",
    "simple": "Plain everyday English (2-3 short sentences)",
    "kidFriendly": "Super simple explanation an 11-year-old understands"
  },
  "doctorQuestions": ["Question 1?", "Question 2?", "Question 3?"]
}

Each doctorQuestion must be practical, non-diagnostic, and encourage a helpful conversation with a healthcare professional.`.trim();

const RESPONSE_SCHEMA = {
  type: 'OBJECT',
  properties: {
    title: { type: 'STRING' },
    category: { type: 'STRING' },
    status: {
      type: 'STRING',
      enum: ['supported', 'mixed', 'myth'],
    },
    summaryLine: { type: 'STRING' },
    sourceName: {
      type: 'STRING',
      enum: ['NHS', 'WHO', 'CDC', 'MedlinePlus'],
    },
    sourceUrl: { type: 'STRING' },
    explanations: {
      type: 'OBJECT',
      properties: {
        standard: { type: 'STRING' },
        simple: { type: 'STRING' },
        kidFriendly: { type: 'STRING' },
      },
      required: ['standard', 'simple', 'kidFriendly'],
    },
    doctorQuestions: {
      type: 'ARRAY',
      items: { type: 'STRING' },
    },
  },
  required: [
    'title',
    'category',
    'status',
    'summaryLine',
    'sourceName',
    'sourceUrl',
    'explanations',
    'doctorQuestions',
  ],
};

function buildOfficialSearchUrl(sourceName, topic) {
  const encoded = encodeURIComponent(topic.trim());
  switch (sourceName) {
    case 'NHS':
      return `https://www.nhs.uk/search/results?q=${encoded}`;
    case 'WHO':
      return `https://www.who.int/home/search-results?indexCatalogue=genericsearchindex1&searchQuery=${encoded}&wordsMode=AnyWord`;
    case 'CDC':
      return `https://search.cdc.gov/search/?query=${encoded}`;
    case 'MedlinePlus':
    default:
      return `https://vsearch.nlm.nih.gov/vivisimo/cgi-bin/query-meta?v%3Aproject=medlineplus&v%3Asources=medlineplus-bundle&query=${encoded}`;
  }
}

function isOfficialSourceUrl(rawUrl, sourceName) {
  if (!rawUrl || typeof rawUrl !== 'string') return false;
  try {
    const parsed = new URL(rawUrl);
    if (parsed.protocol !== 'https:') return false;
    if ((parsed.pathname === '/' || parsed.pathname === '') && !parsed.search) {
      return false;
    }
    const host = parsed.hostname.toLowerCase();
    const allowedHosts = OFFICIAL_DOMAINS[sourceName] || Object.values(OFFICIAL_DOMAINS).flat();
    return allowedHosts.some((domain) => host === domain || host.endsWith(`.${domain}`));
  } catch {
    return false;
  }
}

function normalizeSourceName(rawName) {
  const value = String(rawName || '').trim().toLowerCase();
  if (value.includes('nhs')) return 'NHS';
  if (value.includes('who') || value.includes('world health')) return 'WHO';
  if (value.includes('cdc')) return 'CDC';
  if (value.includes('medline') || value.includes('nlm') || value.includes('nih')) {
    return 'MedlinePlus';
  }
  return 'MedlinePlus';
}

function stripJsonFences(text) {
  const trimmed = String(text || '').trim();
  const fencedMatch = trimmed.match(/^```(?:json)?\s*([\s\S]*?)\s*```$/i);
  return fencedMatch ? fencedMatch[1].trim() : trimmed;
}

function extractTextFromResponse(payload) {
  const candidates = payload?.candidates;
  if (!Array.isArray(candidates) || candidates.length === 0) return '';
  const parts = candidates[0]?.content?.parts;
  if (!Array.isArray(parts)) return '';

  return parts
    .filter((part) => !part?.thought && typeof part?.text === 'string')
    .map((part) => part.text)
    .join('')
    .trim();
}

export function normalizeGeminiClaim(parsed, originalQuery) {
  if (!parsed || typeof parsed !== 'object') {
    throw new Error('Invalid claim payload');
  }

  const title = String(parsed.title || '').trim();
  const category = String(parsed.category || '').trim() || 'General Health';
  const rawStatus = String(parsed.status || '').trim().toLowerCase();
  const displayStatus = ALLOWED_STATUSES[rawStatus];
  const summaryLine = String(parsed.summaryLine || '').trim();
  const sourceName = normalizeSourceName(parsed.sourceName);

  const standard = String(parsed.explanations?.standard || '').trim();
  const simple = String(parsed.explanations?.simple || '').trim();
  const kidFriendly = String(parsed.explanations?.kidFriendly || '').trim();

  const doctorQuestions = Array.isArray(parsed.doctorQuestions)
    ? parsed.doctorQuestions.map((q) => String(q || '').trim()).filter(Boolean).slice(0, 3)
    : [];

  if (!title || !displayStatus || !standard || !simple || !kidFriendly) {
    throw new Error('Incomplete structured health response');
  }

  const safeUrl = isOfficialSourceUrl(parsed.sourceUrl, sourceName)
    ? parsed.sourceUrl.trim()
    : buildOfficialSearchUrl(sourceName, title || originalQuery);

  const normalizedQuestions =
    doctorQuestions.length === 3
      ? doctorQuestions
      : [
        ...doctorQuestions,
        `How does "${title}" relate to my personal health history or symptoms?`,
        'What warning signs or reliable public health resources should I review before my next visit?',
        'Are there safe next steps you recommend rather than relying on online advice alone?',
      ].slice(0, 3);

  return {
    id: `live-${rawStatus}-${Date.now()}`,
    title,
    category,
    keywords: [],
    status: displayStatus,
    rawStatus,
    summaryLine: summaryLine || '',
    sourceName,
    sourceUrl: safeUrl,
    explanations: {
      standard,
      simple,
      kidFriendly,
    },
    doctorQuestions: normalizedQuestions,
    isGenerated: true,
  };
}

function createTimedSignal(outerSignal, timeoutMs) {
  const controller = new AbortController();
  let timedOut = false;
  const timerId = globalThis.setTimeout(() => {
    timedOut = true;
    controller.abort('timeout');
  }, timeoutMs);

  const onOuterAbort = () => controller.abort('cancelled');
  if (outerSignal) {
    if (outerSignal.aborted) {
      globalThis.clearTimeout(timerId);
      controller.abort('cancelled');
    } else {
      outerSignal.addEventListener('abort', onOuterAbort, { once: true });
    }
  }

  return {
    signal: controller.signal,
    didTimeout: () => timedOut,
    cleanup: () => {
      globalThis.clearTimeout(timerId);
      if (outerSignal) outerSignal.removeEventListener('abort', onOuterAbort);
    },
  };
}

async function callGeminiModel({ model, apiKey, query, signal }) {
  const endpoint = `${GEMINI_API_BASE}/${encodeURIComponent(model)}:generateContent`;
  const response = await fetch(endpoint, {
    method: 'POST',
    signal,
    headers: {
      'Content-Type': 'application/json',
      'x-goog-api-key': apiKey,
    },
    body: JSON.stringify({
      system_instruction: {
        parts: [{ text: SYSTEM_INSTRUCTION }],
      },
      contents: [
        {
          role: 'user',
          parts: [
            {
              text: `Verify and explain this health claim or question based strictly on established public health consensus (NHS, WHO, CDC, MedlinePlus):\n\n"${query}"`,
            },
          ],
        },
      ],
      generationConfig: {
        responseMimeType: 'application/json',
        responseSchema: RESPONSE_SCHEMA,
      },
    }),
  });

  if (!response.ok) {
    const error = new Error(`Request failed with status ${response.status}`);
    error.status = response.status;
    throw error;
  }

  const payload = await response.json();
  const text = extractTextFromResponse(payload);
  if (!text) {
    throw new Error('Empty response received');
  }

  const parsed = JSON.parse(stripJsonFences(text));
  return normalizeGeminiClaim(parsed, query);
}

export async function verifyClaimWithGemini(
  query,
  { signal, timeoutMs = REQUEST_TIMEOUT_MS } = {}
) {
  const trimmed = String(query || '').trim();
  const apiKey = (import.meta.env.VITE_GEMINI_API_KEY || '').trim();

  if (!trimmed) {
    return { ok: false, claim: null, aborted: false };
  }

  if (!apiKey) {
    console.warn('[MedLens] Missing VITE_GEMINI_API_KEY; skipping live verification.');
    return { ok: false, claim: null, aborted: false };
  }

  const modelsToTry = [PRIMARY_MODEL, ...FALLBACK_MODELS];
  const retryableStatuses = new Set([404, 429, 500, 502, 503, 504]);

  for (let i = 0; i < modelsToTry.length; i += 1) {
    const model = modelsToTry[i];
    const timed = createTimedSignal(signal, timeoutMs);
    try {
      const claim = await callGeminiModel({
        model,
        apiKey,
        query: trimmed,
        signal: timed.signal,
      });
      return { ok: true, claim, aborted: false };
    } catch (err) {
      if (signal?.aborted) {
        return { ok: false, claim: null, aborted: true };
      }
      if (timed.didTimeout()) {
        console.warn(`[MedLens] Gemini request timed out on ${model}.`);
      } else {
        console.warn(`[MedLens] Model ${model} failed:`, err?.message || err);
      }
      const canFallback =
        i < modelsToTry.length - 1 &&
        (timed.didTimeout() || !err?.status || retryableStatuses.has(err.status));
      if (!canFallback) {
        return { ok: false, claim: null, aborted: false };
      }
    } finally {
      timed.cleanup();
    }
  }

  return { ok: false, claim: null, aborted: false };
}