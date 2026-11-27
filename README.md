# Beat License Generator

A web app that helps music producers create beat licensing agreements in minutes instead of writing them by hand.

**Live demo:** https://beat-license-generator.vercel.app/

<!-- Add screenshots here, e.g. ![Screenshot](docs/screenshot.png) -->

## Features

- **Five license tiers:** MP3, WAV, Stems, Unlimited, and Exclusive, each with its own price and usage terms.
- **Multi-beat bundles:** license several beats in one agreement, with pro-rated pricing.
- **Royalty and publishing splits:** set the producer and artist percentages for each agreement.
- **Editable templates:** edit the contract text and click to insert fields such as artist name, beat title, and price.
- **Producer profile:** save your name, contact details, and a signature image once and reuse them in every contract.
- **Export:** download the agreement as a PDF or a Word document.
- **Thai language support:** generated documents use IBM Plex Sans Thai, so Thai text renders correctly.
- **Local storage with backup:** settings and templates are saved in the browser, and you can export or restore a backup file.

## Tech Stack

| Area | Tools |
|------|-------|
| Front end | React, TypeScript, Vite |
| PDF export | jsPDF, html2canvas |
| Storage | Browser localStorage |
| Hosting | Vercel |

## Getting Started

Requires Node.js 20 or newer.

```bash
git clone https://github.com/ron58924/beat-license-generator.git
cd beat-license-generator
npm install
npm run dev
```

Then open http://localhost:5173.

To make a production build:

```bash
npm run build
npm run preview
```

## Project Structure

```
beat-license-generator/
├── public/
├── src/
│   ├── data/       # license tiers and default templates
│   ├── engine/     # pricing, contract generation, and export logic
│   ├── types/      # TypeScript types
│   ├── App.tsx
│   ├── main.tsx
│   └── index.css
├── tests/
├── index.html
├── package.json
└── vite.config.ts
```

## Disclaimer

The generated agreements are templates and are not legal advice. Check the terms with a lawyer before using them in a real deal.
