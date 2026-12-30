const MEDLINEPLUS_ENDPOINT = 'https://wsearch.nlm.nih.gov/ws/query';
const CLINICAL_TABLES_ENDPOINT = 'https://clinicaltables.nlm.nih.gov/api/conditions/v3/search';
const DEFAULT_TIMEOUT_MS = 6500;

/**
 * Safely strip HTML markup from MedlinePlus XML fields (e.g. <p>, <span class="qt0">)
 * into clean plain text without ever injecting raw HTML into the DOM.
 */
export function stripHtmlToText(rawValue = '') {
  if (!rawValue) return '';
  if (typeof DOMParser !== 'undefined') {
    try {
      const parser = new DOMParser();
      const doc = parser.parseFromString(String(rawValue), 'text/html');
      return (doc.body.textContent || '').replace(/\s+/g, ' ').trim();
    } catch {
      // Fall through to regex sanitizer
    }
  }
  return String(rawValue)
    .replace(/<[^>]*>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    .replace(/\s+/g, ' ')
    .trim();
}

function isSafeHttpUrl(url) {
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

function truncateSummary(text, maxLength = 320) {
  if (!text || text.length <= maxLength) return text;
  const sliced = text.slice(0, maxLength);
  const lastSpace = sliced.lastIndexOf(' ');
  return `${(lastSpace > 180 ? sliced.slice(0, lastSpace) : sliced).trim()}…`;
}

/**
 * Parse MedlinePlus Web Service XML response into structured topic items.
 */
export function parseMedlinePlusXml(xmlText) {
  if (!xmlText || typeof DOMParser === 'undefined') {
    throw new Error('XML parser unavailable');
  }

  const parser = new DOMParser();
  const xmlDoc = parser.parseFromString(xmlText, 'text/xml');
  const parseError = xmlDoc.querySelector('parsererror');
  if (parseError) {
    throw new Error('Malformed XML returned by MedlinePlus');
  }

  const countNode = xmlDoc.querySelector('nlmSearchResult > count');
  const totalCount = countNode ? Number.parseInt(countNode.textContent || '0', 10) || 0 : 0;

  const docs = Array.from(xmlDoc.querySelectorAll('nlmSearchResult > list > document'));
  const items = [];

  for (const doc of docs) {
    const url = (doc.getAttribute('url') || '').trim();
    if (!isSafeHttpUrl(url)) continue;

    const getField = (name) => {
      const node = doc.querySelector(`content[name="${name}"]`);
      return node ? stripHtmlToText(node.textContent || '') : '';
    };

    const title = getField('title');
    if (!title) continue;

    const fullSummary = getField('FullSummary');
    const snippet = getField('snippet');
    const organizationName = getField('organizationName') || 'National Library of Medicine';
    const groupNodes = Array.from(doc.querySelectorAll('content[name="groupName"]'));
    const groups = groupNodes
      .map((n) => stripHtmlToText(n.textContent || ''))
      .filter(Boolean)
      .slice(0, 2);

    items.push({
      id: url,
      title,
      summary: truncateSummary(fullSummary || snippet || 'View the official MedlinePlus health topic page for full clinical overview and guidance.'),
      url,
      organization: organizationName,
      groups,
    });
  }

  return {
    items,
    totalCount: totalCount || items.length,
  };
}

/**
 * Parse NLM Clinical Table Search Service v3 JSON response defensively.
 */
export function parseClinicalTablesJson(data) {
  if (!Array.isArray(data) || data.length < 4) {
    throw new Error('Unexpected response format from NLM Clinical Tables');
  }

  const totalCount = Number(data[0]) || 0;
  const codes = Array.isArray(data[1]) ? data[1] : [];
  const extraFields = data[2] && typeof data[2] === 'object' ? data[2] : {};
  const displayRows = Array.isArray(data[3]) ? data[3] : [];
  const icd10List = Array.isArray(extraFields.icd10cm) ? extraFields.icd10cm : [];

  const items = [];
  const seenNames = new Set();

  for (let i = 0; i < displayRows.length; i += 1) {
    const row = Array.isArray(displayRows[i]) ? displayRows[i] : [];
    const consumerName = String(row[0] || '').trim();
    const primaryName = String(row[1] || '').trim();
    const displayName = consumerName || primaryName;
    if (!displayName) continue;

    const dedupeKey = displayName.toLowerCase();
    if (seenNames.has(dedupeKey)) continue;
    seenNames.add(dedupeKey);

    let icd10Code = '';
    const rawIcd = icd10List[i];
    if (Array.isArray(rawIcd) && rawIcd.length > 0) {
      const first = rawIcd[0];
      if (typeof first === 'string') {
        icd10Code = first;
      } else if (Array.isArray(first) && first[0]) {
        icd10Code = String(first[0]);
      } else if (first && typeof first === 'object' && first.code) {
        icd10Code = String(first.code);
      }
    }

    items.push({
      id: String(codes[i] || `${displayName}-${i}`),
      consumerName: displayName,
      primaryName: primaryName && primaryName !== displayName ? primaryName : '',
      icd10Code,
      searchUrl: `https://vsearch.nlm.nih.gov/vivisimo/cgi-bin/query-meta?v%3Aproject=medlineplus&v%3Asources=medlineplus-bundle&query=${encodeURIComponent(displayName)}`,
    });
  }

  return {
    items,
    totalCount: totalCount || items.length,
  };
}

function createTimedSignal(outerSignal, timeoutMs) {
  const controller = new AbortController();
  const timerId = window.setTimeout(() => controller.abort('timeout'), timeoutMs);

  const onOuterAbort = () => controller.abort('cancelled');
  if (outerSignal) {
    if (outerSignal.aborted) {
      window.clearTimeout(timerId);
      controller.abort('cancelled');
    } else {
      outerSignal.addEventListener('abort', onOuterAbort, { once: true });
    }
  }

  return {
    signal: controller.signal,
    cleanup: () => {
      window.clearTimeout(timerId);
      if (outerSignal) outerSignal.removeEventListener('abort', onOuterAbort);
    },
  };
}

async function fetchMedlinePlus(query, outerSignal, timeoutMs) {
  const timed = createTimedSignal(outerSignal, timeoutMs);
  try {
    const url = `${MEDLINEPLUS_ENDPOINT}?db=healthTopics&term=${encodeURIComponent(query)}&retmax=4`;
    const response = await fetch(url, {
      method: 'GET',
      signal: timed.signal,
      headers: { Accept: 'application/xml, text/xml, */*' },
    });

    if (!response.ok) {
      throw new Error(`MedlinePlus responded with status ${response.status}`);
    }

    const xmlText = await response.text();
    const parsed = parseMedlinePlusXml(xmlText);
    return {
      source: 'MedlinePlus',
      ok: true,
      items: parsed.items,
      totalCount: parsed.totalCount,
      error: null,
    };
  } catch (err) {
    return {
      source: 'MedlinePlus',
      ok: false,
      items: [],
      totalCount: 0,
      error: err?.name === 'AbortError' ? 'Request timed out' : err?.message || 'Unavailable',
    };
  } finally {
    timed.cleanup();
  }
}

async function fetchClinicalTables(query, outerSignal, timeoutMs) {
  const timed = createTimedSignal(outerSignal, timeoutMs);
  try {
    const url = `${CLINICAL_TABLES_ENDPOINT}?terms=${encodeURIComponent(query)}&maxList=6&df=consumer_name,primary_name&ef=icd10cm`;
    const response = await fetch(url, {
      method: 'GET',
      signal: timed.signal,
      headers: { Accept: 'application/json' },
    });

    if (!response.ok) {
      throw new Error(`NLM Clinical Tables responded with status ${response.status}`);
    }

    const json = await response.json();
    const parsed = parseClinicalTablesJson(json);
    return {
      source: 'NLM Clinical Tables',
      ok: true,
      items: parsed.items,
      totalCount: parsed.totalCount,
      error: null,
    };
  } catch (err) {
    return {
      source: 'NLM Clinical Tables',
      ok: false,
      items: [],
      totalCount: 0,
      error: err?.name === 'AbortError' ? 'Request timed out' : err?.message || 'Unavailable',
    };
  } finally {
    timed.cleanup();
  }
}

/**
 * Query MedlinePlus Web Service and NLM Clinical Table Search Service in parallel.
 * Uses Promise.allSettled so one failing or CORS-blocked source never breaks the UI.
 */
export async function searchPublicHealthApis(query, { signal, timeoutMs = DEFAULT_TIMEOUT_MS } = {}) {
  const trimmed = query.trim();
  const [medlineSettled, clinicalSettled] = await Promise.allSettled([
    fetchMedlinePlus(trimmed, signal, timeoutMs),
    fetchClinicalTables(trimmed, signal, timeoutMs),
  ]);

  const medlinePlus =
    medlineSettled.status === 'fulfilled'
      ? medlineSettled.value
      : { source: 'MedlinePlus', ok: false, items: [], totalCount: 0, error: 'Unavailable' };

  const clinicalTables =
    clinicalSettled.status === 'fulfilled'
      ? clinicalSettled.value
      : { source: 'NLM Clinical Tables', ok: false, items: [], totalCount: 0, error: 'Unavailable' };

  const hasAnyData = medlinePlus.items.length > 0 || clinicalTables.items.length > 0;
  const allFailed = !medlinePlus.ok && !clinicalTables.ok;
  const partialFailure = (medlinePlus.ok !== clinicalTables.ok);

  return {
    query: trimmed,
    medlinePlus,
    clinicalTables,
    hasAnyData,
    allFailed,
    partialFailure,
  };
}

/**
 * Build 3 practical, non-diagnostic questions tailored to the user's searched topic.
 */
export function buildDoctorQuestions(query, topConditionName) {
  const subject = (topConditionName || query).trim().replace(/[?.!]+$/g, '');
  const shortTopic = subject.length > 60 ? 'this health concern' : `“${subject}”`;

  return [
    `How might ${shortTopic} relate to my personal health history, symptoms, or medications?`,
    `What trusted public health resources or warning signs should I review before my next visit?`,
    `Are there any safe next steps or evaluations you recommend rather than self-treating based on online information?`,
  ];
}
