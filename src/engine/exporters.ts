import { CONTRACT_CSS, renderContractHtml } from './contractFormatter';
import { buildContractPdf } from './pdfWriter';

function sanitizeFilename(name: string): string {
  return (name || 'Beat-License')
    .replace(/[^a-zA-Z0-9ก-๙\s\-_]/g, '')
    .trim()
    .replace(/\s+/g, '_');
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

export function exportAsTxt(trackTitle: string, renderedText: string): void {
  const blob = new Blob([renderedText], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${contractFileBaseName(trackTitle)}.txt`;
  a.click();
  URL.revokeObjectURL(url);
}

export function exportAsWordDoc(
  trackTitle: string,
  renderedText: string,
  signatureImage?: string
): void {
  const bodyHtml = renderContractHtml(renderedText, signatureImage);
  const htmlContent = `
    <html xmlns:o='urn:schemas-microsoft-com:office:office'
          xmlns:w='urn:schemas-microsoft-com:office:word'
          xmlns='http://www.w3.org/TR/REC-html40'>
    <head>
      <meta charset='utf-8'>
      <title>${escapeHtml(trackTitle)} - Beat License Agreement</title>
      <style>
        @page WordSection1 {
          size: 595.3pt 841.9pt;
          margin: 72pt 72pt 72pt 72pt;
        }
        div.WordSection1 { page: WordSection1; }
        body {
          font-family: 'Times New Roman', Times, serif;
          font-size: 11pt;
          color: #000000;
        }
        p { margin: 0; }
        ${CONTRACT_CSS}
      </style>
    </head>
    <body><div class="WordSection1">${bodyHtml}</div></body>
    </html>
  `;

  const blob = new Blob(['﻿', htmlContent], {
    type: 'application/msword;charset=utf-8',
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${contractFileBaseName(trackTitle)}.doc`;
  a.click();
  URL.revokeObjectURL(url);
}

/** Base file name (no extension) for one contract, e.g. "Divided_License_Agreement". */
export function contractFileBaseName(trackTitle: string): string {
  return `${sanitizeFilename(trackTitle)}_License_Agreement`;
}

/**
 * Builds a real A4 PDF from the formatted contract and downloads it straight
 * away (no print dialog). Text is real, selectable Times New Roman.
 */
export async function exportAsPdf(
  trackTitle: string,
  renderedText: string,
  signatureImage?: string,
  fileBaseName?: string
): Promise<void> {
  const blob = await buildContractPdf(renderedText, {
    signatureImage,
    title: `${trackTitle} - License Agreement`,
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${fileBaseName || contractFileBaseName(trackTitle)}.pdf`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}