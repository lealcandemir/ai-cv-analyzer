# ResumeLens — AI CV Analyzer

A local-first resume self-review tool using **Next.js, TypeScript, React, PDF.js, and a server-side Google Gemini API integration**. The app compares a CV with a job posting and offers transparent feedback. It is not an employer ATS, hiring decision system, or hiring probability predictor.

## Preview

![Application screenshot](docs/analyzer.png)

## Features
- PDF/TXT upload and editable text extraction (PDF text layers only, no OCR)
- Job description input and built-in fictional sample
- Recognized keyword matching, missing keywords and a structure checklist
- Transparent heuristic score: 70% skill coverage + 30% text-based structure signals
- Optional Gemini coaching, with explicit consent
- Downloadable text report
- Responsive UI and unit tests

## Quick start
Requires Node.js 22.16+ and npm.
```bash
npm ci
npm run dev
```
Open http://localhost:3000. Try the sample without an account or API key.

## Enable optional AI coaching
1. Obtain an API key from [Google AI Studio](https://aistudio.google.com/apikey).
2. Copy `.env.example` to `.env.local` and fill in `GEMINI_API_KEY`.
3. Set `GEMINI_MODEL` to a text-generation model available to your Google project. The example uses `gemini-4-neon`; model access and quotas may vary.
4. Restart the dev server. Select **Include Gemini AI coaching** before analyzing.

Never prefix this key with `NEXT_PUBLIC_` or commit `.env.local`. The API key is read only in the server route. API implementation follows Google's [generateContent reference](https://ai.google.dev/api/generate-content).

## Privacy and limitations
Offline analysis and PDF extraction stay in the browser. There is no database or resume storage. Optional AI sends the supplied resume and job text to Gemini; remove sensitive information first. Provider handling is subject to its terms. Do not use real personal information for the portfolio demo. The heuristic is based on a small explicit skill vocabulary and simple text checks, not an actual ATS. A scanned PDF may need external OCR. Suggestions should be checked for accuracy; never invent experience.

The AI route has a small in-memory demo request cap and input validation; it is not production-grade authentication, abuse prevention, or a distributed rate limiter. For a public deployment with a paid key, add authentication and durable quota protection. You can publish the offline demo without configuring a key.

## Verification
```bash
npm test
npm run typecheck
npm run build
```

## Structure
- `app/`: user interface and server-only Gemini endpoint
- `lib/analyze.ts`: deterministic matching and scoring
- `scripts/`: copies PDF.js worker at install/build
- `tests/`: unit tests
