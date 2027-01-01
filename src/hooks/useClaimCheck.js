import { useState, useCallback, useMemo, useRef, useEffect } from 'react';
import claimsData from '../data/claims.json';
import { matchHealthClaim } from '../utils/claimMatcher';
import { verifyClaimWithGemini } from '../services/geminiApi';

export const EXAMPLE_PROMPTS = [
  {
    label: 'Do antibiotics cure a cold?',
    claimId: 'antibiotics-cold-flu',
    tag: 'Common myth',
  },
  {
    label: 'Can honey soothe a cough?',
    claimId: 'honey-soothes-cough',
    tag: 'Supported by evidence',
  },
  {
    label: 'Drink 8 glasses of water daily?',
    claimId: 'eight-glasses-water',
    tag: 'Needs context',
  },
  {
    label: 'Do detox teas flush toxins?',
    claimId: 'detox-cleanses',
    tag: 'Common myth',
  },
];

export function useClaimCheck() {
  const [inputValue, setInputValue] = useState('');
  const [result, setResult] = useState(null);
  const [isVerifying, setIsVerifying] = useState(false);
  const [apiFailed, setApiFailed] = useState(false);
  const [readingLevel, setReadingLevel] = useState('standard');
  const [hasSearched, setHasSearched] = useState(false);

  const abortRef = useRef(null);
  const requestIdRef = useRef(0);

  const claims = useMemo(() => claimsData, []);

  const statusCounts = useMemo(() => {
    return claims.reduce(
      (acc, item) => {
        acc[item.status] = (acc[item.status] || 0) + 1;
        return acc;
      },
      { 'Common myth': 0, 'Needs context': 0, 'Supported by evidence': 0 }
    );
  }, [claims]);

  const cancelPendingRequest = useCallback(() => {
    if (abortRef.current) {
      abortRef.current.abort();
      abortRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => cancelPendingRequest();
  }, [cancelPendingRequest]);

  const runClaimCheck = useCallback(
    async (overrideQuery) => {
      const targetQuery = typeof overrideQuery === 'string' ? overrideQuery : inputValue;
      console.log('SUBMIT FIRED:', targetQuery);
      const trimmed = targetQuery.trim();
      if (!trimmed) return;

      cancelPendingRequest();
      const currentRequestId = requestIdRef.current + 1;
      requestIdRef.current = currentRequestId;

      if (typeof overrideQuery === 'string') {
        setInputValue(overrideQuery);
      }

      // 1. Check local claims.json first for instant matches on curated claims & example chips
      const matchResult = matchHealthClaim(trimmed, claims);
      setHasSearched(true);
      setApiFailed(false);

      if (matchResult.bestMatch) {
        setResult({ ...matchResult, sourceType: 'local' });
        setIsVerifying(false);
        return;
      }

      // 2. No strong local match -> verify dynamically with Gemini using public health consensus
      const controller = new AbortController();
      abortRef.current = controller;
      setResult({ ...matchResult, bestMatch: null, sourceType: 'none' });
      setIsVerifying(true);

      try {
        const aiResponse = await verifyClaimWithGemini(trimmed, {
          signal: controller.signal,
        });

        if (requestIdRef.current !== currentRequestId || aiResponse.aborted) {
          return;
        }

        if (aiResponse.ok && aiResponse.claim) {
          const categoryLower = aiResponse.claim.category.toLowerCase();
          const relatedClaims = claims
            .filter(
              (item) =>
                item.category.toLowerCase() === categoryLower ||
                categoryLower.includes(item.category.toLowerCase())
            )
            .slice(0, 3);

          setResult({
            query: trimmed,
            bestMatch: aiResponse.claim,
            score: 0,
            confidence: 'consensus',
            matchedTerms: [],
            relatedClaims,
            sourceType: 'gemini',
          });
          setApiFailed(false);
        } else {
          setResult({
            query: trimmed,
            bestMatch: null,
            score: 0,
            confidence: 'none',
            matchedTerms: [],
            relatedClaims: [],
            sourceType: 'none',
          });
          setApiFailed(true);
        }
      } finally {
        if (requestIdRef.current === currentRequestId) {
          setIsVerifying(false);
          abortRef.current = null;
        }
      }
    },
    [inputValue, claims, cancelPendingRequest]
  );

  const selectClaimDirect = useCallback(
    (claim) => {
      cancelPendingRequest();
      requestIdRef.current += 1;
      setInputValue(claim.title);
      setIsVerifying(false);
      setApiFailed(false);

      const relatedClaims = claims
        .filter((item) => item.id !== claim.id && item.category === claim.category)
        .slice(0, 3);

      setResult({
        query: claim.title,
        bestMatch: claim,
        score: 10,
        confidence: 'high',
        matchedTerms: claim.keywords.slice(0, 3),
        relatedClaims,
        sourceType: 'local',
      });
      setHasSearched(true);
    },
    [claims, cancelPendingRequest]
  );

  const clearSearch = useCallback(() => {
    cancelPendingRequest();
    requestIdRef.current += 1;
    setInputValue('');
    setResult(null);
    setIsVerifying(false);
    setApiFailed(false);
    setHasSearched(false);
  }, [cancelPendingRequest]);

  return {
    claims,
    statusCounts,
    inputValue,
    setInputValue,
    result,
    isVerifying,
    apiFailed,
    readingLevel,
    setReadingLevel,
    hasSearched,
    runClaimCheck,
    checkClaim: runClaimCheck,
    selectClaimDirect,
    clearSearch,
  };
}
