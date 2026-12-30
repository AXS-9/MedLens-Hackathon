const STOP_WORDS = new Set([
  'a', 'an', 'the', 'is', 'are', 'was', 'were', 'be', 'been', 'being',
  'do', 'does', 'did', 'done', 'can', 'could', 'will', 'would', 'shall',
  'should', 'may', 'might', 'must', 'have', 'has', 'had', 'to', 'of',
  'in', 'on', 'at', 'by', 'for', 'with', 'about', 'against', 'into',
  'from', 'or', 'and', 'but', 'if', 'not', 'no', 'so', 'it', 'its',
  'this', 'that', 'these', 'those', 'my', 'your', 'our', 'their', 'me',
  'you', 'we', 'they', 'i', 'he', 'she', 'really', 'actually', 'true',
  'false', 'myth', 'fact', 'heard', 'read', 'tiktok', 'online', 'people',
  'say', 'says', 'make', 'makes', 'get', 'gets', 'take', 'taking', 'eat',
  'eating', 'drink', 'drinking', 'every', 'all', 'just', 'like', 'help',
  'helps', 'need', 'needs', 'give', 'gives', 'cause', 'causes', 'work',
  'works', 'good', 'bad', 'safe', 'best', 'much', 'many', 'more', 'most',
  'how', 'what', 'why', 'when', 'who', 'whether', 'does', 'will', 'some'
]);

/**
 * Broad everyday health words that should NEVER force a specific myth match
 * on their own (e.g. "cold", "common cold", "flu symptoms", "sleep").
 */
const GENERIC_HEALTH_TERMS = new Set([
  'cold', 'common', 'flu', 'influenza', 'virus', 'viral', 'bacteria', 'bacterial',
  'water', 'fluid', 'fluids', 'drink', 'drinks', 'sleep', 'rest', 'tired', 'nap',
  'naps', 'sugar', 'sweet', 'sweets', 'diet', 'food', 'foods', 'tea', 'teas',
  'juice', 'coffee', 'vitamin', 'vitamins', 'mineral', 'minerals', 'supplement',
  'supplements', 'pill', 'pills', 'cough', 'throat', 'sore', 'nose', 'runny',
  'symptom', 'symptoms', 'sign', 'signs', 'sick', 'ill', 'illness', 'infection',
  'infections', 'disease', 'condition', 'pain', 'ache', 'fever', 'headache',
  'immune', 'immunity', 'health', 'healthy', 'body', 'skin', 'eye', 'eyes',
  'vision', 'screen', 'screens', 'phone', 'laptop', 'computer', 'kid', 'kids',
  'child', 'children', 'baby', 'babies', 'infant', 'adult', 'adults', 'hour',
  'hours', 'day', 'daily', 'night', 'nights', 'week', 'weekday', 'morning',
  'winter', 'weather', 'outside', 'rain', 'coldness', 'draft', 'chilly',
  'soap', 'hand', 'hands', 'wash', 'washing', 'clean', 'germ', 'germs',
  'hygiene', 'cure', 'prevent', 'prevention', 'treat', 'treatment', 'remedy',
  'natural', 'home', 'medicine', 'drug', 'risk', 'effect', 'effects', 'side',
  'boost', 'loss', 'weight', 'blood', 'heart', 'lung', 'stomach', 'liver',
  'bone', 'bones', 'muscle', 'muscles', 'calcium', 'sun', 'sunlight', 'shot',
  'vaccine', 'vaccines', 'vaccination', 'immunization', 'glasses', 'blurry',
  'dry', 'strain', 'deficit', 'deficiency', 'balanced', 'routine', 'schedule'
]);

/**
 * High-signal discriminating terms / phrases per claim that indicate the user
 * is genuinely asking about that specific claim rather than browsing a broad topic.
 */
const DISCRIMINATING_CLAIM_SIGNALS = {
  'antibiotics-cold-flu': ['antibiotic', 'antibiotics', 'amoxicillin', 'penicillin', 'z-pak', 'cure cold', 'cure flu'],
  'vaccines-autism': ['autism', 'asd', 'mmr', 'thimerosal', 'thiomersal'],
  'flu-shot-causes-flu': ['flu shot', 'give you the flu', 'gives you the flu', 'catch the flu', 'flu vaccine', 'sick after flu', 'vaccine makes you sick'],
  'wet-hair-cold': ['wet hair', 'going outside', 'draft', 'cold weather', 'chilly', 'freezing'],
  'sugar-hyperactivity': ['hyperactive', 'hyperactivity', 'hyper', 'sugar rush', 'adhd', 'behavior', 'birthday party', 'candy'],
  'detox-cleanses': ['detox', 'cleanse', 'cleanses', 'toxin', 'toxins', 'flush toxins', 'celery juice', 'charcoal', 'weight loss tea'],
  'vitamin-c-cold': ['vitamin c', 'ascorbic', 'orange juice', 'emergen-c', 'emergenc', 'mega dose'],
  'eight-glasses-water': ['8 glasses', 'eight glasses', '2 liters', 'two liters', 'how much water', 'urine color', 'hydration'],
  'weekend-catch-up-sleep': ['catch up', 'weekend', 'sleep debt', 'sleep in', 'recovery sleep', 'sleeping in'],
  'daily-multivitamin': ['multivitamin', 'multivitamins', 'daily vitamin', 'gummy vitamin', 'gummy vitamins'],
  'blue-light-eye-strain': ['blue light', 'blue-light', '20-20-20', 'eye strain', 'eyestrain', 'computer vision', 'ruin eyes', 'ruin your eyes', 'screen time'],
  'honey-soothes-cough': ['honey', 'lemon and honey', 'soothe cough', 'soothe a cough'],
  'adult-sleep-duration': ['7 hours', '8 hours', 'how much sleep', 'adults need', 'sleep duration', 'sleep hours', 'sleep deprivation', '7 to 9', '7-9'],
  'vitamin-d-health': ['vitamin d', 'sunshine vitamin', 'osteoporosis', 'winter supplement'],
  'handwashing-prevents-illness': ['handwashing', 'hand washing', 'washing hands', 'wash hands', 'wash your hands', '20 seconds', 'sanitizer', 'soap and water', 'hands with soap'],
};

function normalizeText(text) {
  return text
    .toLowerCase()
    .replace(/['’`]/g, '')
    .replace(/[^a-z0-9\s-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function simpleStem(word) {
  if (word.length <= 3) return word;
  if (word.endsWith('ies') && word.length > 4) return word.slice(0, -3) + 'y';
  if (word.endsWith('es') && word.length > 4 && /(ss|sh|ch|x|z)es$/.test(word)) {
    return word.slice(0, -2);
  }
  if (word.endsWith('ing') && word.length > 5) return word.slice(0, -3);
  if (word.endsWith('ed') && word.length > 4) return word.slice(0, -2);
  if (word.endsWith('s') && !word.endsWith('ss')) return word.slice(0, -1);
  return word;
}

export function tokenize(text) {
  const normalized = normalizeText(text);
  if (!normalized) return [];
  const rawTokens = normalized.split(/[\s-]+/).filter(Boolean);
  return rawTokens.filter((token) => token.length > 0 && !STOP_WORDS.has(token));
}

function isInformationalOnlyQuery(normalizedQuery, queryTokens) {
  const infoPhrases = ['what is', 'symptoms of', 'signs of', 'causes of', 'how to treat'];
  const looksLikeLookup = infoPhrases.some((p) => normalizedQuery.startsWith(p));
  if (!looksLikeLookup) return false;
  // Still allow explicit myth checks like "what is the truth about detox teas"
  const hasQuestionablePair = queryTokens.length >= 3;
  return !hasQuestionablePair;
}

function scoreClaim(claim, normalizedQuery, queryTokens, queryStems) {
  let score = 0;
  let hasDiscriminatingSignal = false;
  let matchedNonGenericCount = 0;
  let matchedPhraseCount = 0;
  const matchedSet = new Set();

  const normalizedTitle = normalizeText(claim.title);
  const titleTokens = tokenize(claim.title);
  const titleStems = new Set(titleTokens.map(simpleStem));

  // Strong exact or near-exact title match
  if (normalizedQuery.length >= 12 && normalizedTitle.includes(normalizedQuery)) {
    score += 9.0;
    hasDiscriminatingSignal = true;
    matchedPhraseCount += 1;
  } else if (normalizedTitle.length >= 10 && normalizedQuery.includes(normalizedTitle)) {
    score += 10.0;
    hasDiscriminatingSignal = true;
    matchedPhraseCount += 1;
  }

  // Discriminating signal check (prevents generic single words like "cold" from hijacking)
  const signals = DISCRIMINATING_CLAIM_SIGNALS[claim.id] || [];
  for (const rawSignal of signals) {
    const signal = normalizeText(rawSignal);
    if (!signal) continue;

    if (signal.includes(' ')) {
      if (normalizedQuery.includes(signal)) {
        score += 5.0;
        hasDiscriminatingSignal = true;
        matchedPhraseCount += 1;
        matchedSet.add(rawSignal);
      }
    } else {
      const sigStem = simpleStem(signal);
      if (queryTokens.includes(signal) || (sigStem.length >= 4 && queryStems.has(sigStem))) {
        score += 3.5;
        hasDiscriminatingSignal = true;
        matchedNonGenericCount += 1;
        matchedSet.add(rawSignal);
      }
    }
  }

  // General keyword matching (phrases + single words)
  for (const rawKeyword of claim.keywords) {
    const keyword = normalizeText(rawKeyword);
    if (!keyword || matchedSet.has(rawKeyword)) continue;

    if (keyword.includes(' ')) {
      // Ignore pure generic 2-word phrases like "common cold" or "sore throat"
      const kwParts = keyword.split(' ').filter((w) => !STOP_WORDS.has(w) && w.length > 1);
      const allGenericPhrase = kwParts.every((p) => GENERIC_HEALTH_TERMS.has(p));

      if (normalizedQuery.includes(keyword)) {
        if (!allGenericPhrase) {
          score += 4.2;
          matchedPhraseCount += 1;
          matchedSet.add(rawKeyword);
        } else {
          // Mild contextual bonus only when paired with a discriminating term
          score += 1.2;
        }
        continue;
      }

      if (!allGenericPhrase && kwParts.length >= 2) {
        const kwStems = kwParts.map(simpleStem);
        const hits = kwStems.filter((st) => queryStems.has(st)).length;
        if (hits === kwStems.length) {
          score += 2.6;
          matchedSet.add(rawKeyword);
        }
      }
    } else {
      const isGeneric = GENERIC_HEALTH_TERMS.has(keyword);
      const kwStem = simpleStem(keyword);

      if (queryTokens.includes(keyword)) {
        score += isGeneric ? 0.9 : 2.2;
        if (!isGeneric) matchedNonGenericCount += 1;
        matchedSet.add(rawKeyword);
      } else if (!isGeneric && kwStem.length >= 4 && queryStems.has(kwStem)) {
        score += 1.8;
        matchedNonGenericCount += 1;
        matchedSet.add(rawKeyword);
      }
    }
  }

  // Title token overlap bonus (weighted heavily toward non-generic words)
  let titleHits = 0;
  for (const stem of queryStems) {
    if (stem.length >= 2 && titleStems.has(stem)) {
      titleHits += 1;
      score += GENERIC_HEALTH_TERMS.has(stem) ? 0.45 : 1.1;
    }
  }

  if (titleTokens.length > 0 && titleHits > 0) {
    score += (titleHits / titleTokens.length) * 1.8;
  }

  return {
    claim,
    score: Number(score.toFixed(2)),
    hasDiscriminatingSignal,
    matchedNonGenericCount,
    matchedPhraseCount,
    matchedTerms: Array.from(matchedSet).slice(0, 4),
  };
}

/**
 * Strict threshold so single generic terms (like "cold", "water", "sleep",
 * "flu", "common cold") skip local myth forcing and fall through to live
 * public health APIs (MedlinePlus + NLM Clinical Tables).
 */
const HIGH_CONFIDENCE_THRESHOLD = 6.5;

export function matchHealthClaim(query, claims) {
  const trimmed = query.trim();
  if (!trimmed) {
    return {
      query: '',
      bestMatch: null,
      score: 0,
      confidence: 'none',
      matchedTerms: [],
      relatedClaims: [],
    };
  }

  const normalizedQuery = normalizeText(trimmed);
  const queryTokens = tokenize(trimmed);
  const queryStems = new Set(queryTokens.map(simpleStem));

  // Single-word queries always go to the live public health APIs for broad,
  // accurate reference coverage rather than forcing a narrow myth card.
  if (queryTokens.length < 2) {
    return {
      query: trimmed,
      bestMatch: null,
      score: 0,
      confidence: 'none',
      matchedTerms: [],
      relatedClaims: [],
    };
  }

  // Pure informational symptom lookups ("symptoms of flu") also go straight to APIs.
  if (isInformationalOnlyQuery(normalizedQuery, queryTokens)) {
    return {
      query: trimmed,
      bestMatch: null,
      score: 0,
      confidence: 'none',
      matchedTerms: [],
      relatedClaims: [],
    };
  }

  // If every single token is generic (e.g. "common cold", "flu symptoms", "sleep health"),
  // let the multi-API public health search answer cleanly.
  const allTokensGeneric = queryTokens.every((t) => GENERIC_HEALTH_TERMS.has(t));
  if (allTokensGeneric && queryTokens.length <= 2) {
    return {
      query: trimmed,
      bestMatch: null,
      score: 0,
      confidence: 'none',
      matchedTerms: [],
      relatedClaims: [],
    };
  }

  const ranked = claims
    .map((claim) => scoreClaim(claim, normalizedQuery, queryTokens, queryStems))
    .sort((a, b) => b.score - a.score);

  const top = ranked[0];
  const qualifiesAsHighConfidence =
    top &&
    top.score >= HIGH_CONFIDENCE_THRESHOLD &&
    top.hasDiscriminatingSignal &&
    (top.matchedPhraseCount >= 1 || top.matchedNonGenericCount >= 1);

  if (!qualifiesAsHighConfidence) {
    return {
      query: trimmed,
      bestMatch: null,
      score: top ? top.score : 0,
      confidence: 'none',
      matchedTerms: [],
      relatedClaims: [],
    };
  }

  const relatedClaims = ranked
    .slice(1, 4)
    .filter((entry) => entry.score >= 3.5 && entry.hasDiscriminatingSignal)
    .map((entry) => entry.claim);

  return {
    query: trimmed,
    bestMatch: top.claim,
    score: top.score,
    confidence: 'high',
    matchedTerms: top.matchedTerms,
    relatedClaims,
  };
}
