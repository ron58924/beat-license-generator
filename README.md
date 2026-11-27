# Beat License & Contract Automation Studio

A local-first web application built with **React**, **TypeScript**, and **Vite** that automates off-platform music beat licensing agreements. Inspired by BeatStars' custom contract engine, it allows independent music producers to manage license tier presets, customize legal templates using dynamic `{VARIABLE}` placeholders, compute pro-rata pricing for multi-beat promotions (e.g., *Buy 2 Get 1 Free*), and export clean A4 PDF contracts.

## Key Features

- **BeatStars-Style Variable Interpolation Engine:** Supports 20+ dynamic placeholders (`{LICENSE_NAME}`, `{PRODUCT_TITLE}`, `{PRODUCT_PRICE}`, `{PRODUCER_IPI}`, etc.) with real-time unresolved tag validation.
- **Pro-Rata Bundle & Promotion Splitter:** Automatically divides total bundle payments across all beats in an order (`Total Paid ÷ Track Count`) and generates separate individual agreements per track.
- **Configurable License Tier Presets:** Pre-configured with 4 standard non-exclusive tiers (**MP3 Lease**, **WAV Lease**, **Stems Lease**, **Unlimited Lease**) in both THB and USD, persisted locally via `localStorage` with JSON backup export/import.
- **Print-Ready A4 PDF Output:** Dedicated `@media print` stylesheet formats the live preview into a clean legal document ready for PDF export and electronic execution.

## Architecture

```text
src/
├── types/license.ts          # Strongly-typed domain models for presets, orders, and output docs
├── data/defaultPresets.ts    # Default tier configurations, variable registry, and legal template
├── engine/templateParser.ts  # Pure functions for variable interpolation & pro-rata calculations
└── App.tsx                   # Main workspace UI (Generator, Preset Manager, Template Editor)
tests/
└── templateParser.test.ts    # Automated assertions for pro-rata math and variable replacement
```

## Getting Started

```bash
# Install dependencies
npm install

# Run development server
npm run dev

# Run unit tests (Node 22+ native TypeScript strip-types)
node --experimental-strip-types tests/templateParser.test.ts
```
