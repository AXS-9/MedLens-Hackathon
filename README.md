# MedLens

> **Ditch health myths. Read trusted easy facts. Ask doctors better.**

A privacy-first public health verification web app built for the **HackTheCure - Health Education & Misinformation** track.

## How It Works

1. **Instant Local Check (`src/data/claims.json`):** Matches high-confidence health myths and medical claims using strict, discriminating keyword scoring (`src/utils/claimMatcher.js`) so example chips resolve instantaneously and single generic words never force unrelated myth cards.
2. **Dynamic Public Health Verification (`src/services/geminiApi.js`):** When there is no strong local match, queries Gemini (`gemini-3.5-flash-lite`, with automatic fallback to `gemini-flash-latest` / `gemini-3.5-flash`) with a strict non-diagnostic system prompt grounded in NHS, WHO, CDC, and MedlinePlus consensus, returning structured JSON matching the exact MedLens card schema.
3. **Graceful Fallback (`src/components/FallbackCard.jsx`):** Shows a loading skeleton while verifying and falls back cleanly to direct NHS, WHO, and MedlinePlus search links if live verification is unavailable.

## Tech Stack

- **React 18** + **Vite 6**
- **Tailwind CSS v4** (`@tailwindcss/vite`)
- **Lucide React** icons
- **Gemini API** (`gemini-3.5-flash-lite`, structured JSON output)

## Getting Started

1. Copy `.env.example` to `.env` and set your environment variable:

   ```bash
   cp .env.example .env
