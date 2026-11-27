/**
 * Formats the rendered plain-text contract to look like a Google Docs
 * agreement: Times New Roman, black text, a bold title, bold clause headings,
 * bold defined terms and bold key values.
 *
 * Only presentation changes here. Every word of the contract text is kept
 * exactly as rendered; the text is never rewritten.
 *
 * `parseContract` turns the text into a list of blocks. The same blocks feed
 * the on-screen preview / Word export (`renderContractHtml`) and the PDF
 * writer (`pdfWriter.ts`), so all outputs match.
 */

export interface Run {
  text: string;
  bold?: boolean;
}

export type SigRowKind = 'head' | 'line' | 'caption' | 'text' | 'gap';

export interface SigRow {
  kind: SigRowKind;
  left: Run[];
  right: Run[];
}

export interface KvRow {
  label: string;
  value: Run[];
  indent: number;
}

export type Block =
  | { kind: 'title'; runs: Run[] }
  | { kind: 'heading'; runs: Run[]; indent: number }
  | { kind: 'caps'; runs: Run[]; indent: number }
  | { kind: 'para'; runs: Run[]; indent: number }
  | { kind: 'gap' }
  | { kind: 'rule' }
  | { kind: 'kv'; rows: KvRow[] }
  | { kind: 'sig'; rows: SigRow[] };

/* ---------- Parsing ---------- */

const SIG_LINE = /^_{6,}\s+_{6,}$/;
const ALL_CAPS_LINE = /^[A-Z][A-Z0-9 &,:\/()'’\-]*$/;
const SECTION_HEADING = /^\d+\.\s+[A-Z][A-Z0-9 &,\/()'’\-]*:?$/;
const SUBCLAUSE = /^(\d+\.\d+(?:\.\d+)*)(\s+)(.*)$/;
const CLAUSE_TITLE =
  /^((?:[A-Z][\w'’]*|&|and|of|by|or|the)(?:,?\s+(?:[A-Z][\w'’]*|&|and|of|by|or|the))*:)(.*)$/;
const KEY_VALUE = /^(\s*)(-\s+)?([A-Za-z][^:]{0,60}:)\s{2,}(\S.*)$/;
const BULLET_KEY_VALUE = /^()(-\s+)([A-Za-z][^:]{0,60}:)\s+(\S.*)$/;
const PARTY_LABEL = /^([A-Z][A-Za-z ()\/\-]{0,40}:)\s+(\S.*)$/;

/** Splits text into runs, bolding defined terms in quotes, e.g. ("Agreement"). */
export function inlineRuns(text: string): Run[] {
  const runs: Run[] = [];
  const re = /(["“])([A-Z][^"“”\n]{0,48}?)(["”])/g;
  let last = 0;
  let m: RegExpExecArray | null;
  while ((m = re.exec(text))) {
    const before = text.slice(last, m.index) + m[1];
    runs.push({ text: before });
    runs.push({ text: m[2], bold: true });
    last = m.index + m[1].length + m[2].length;
  }
  runs.push({ text: text.slice(last) });
  return runs.filter((r) => r.text.length > 0);
}

const allBold = (runs: Run[]): Run[] => runs.map((r) => ({ ...r, bold: true }));

function parseSignature(lines: string[]): SigRow[] {
  const rows: SigRow[] = [];
  let lastWasGap = false;

  const cell = (text: string): Run[] => {
    if (!text) return [];
    const m = text.match(/^([A-Za-z ]{1,20}:)(\s.*)?$/);
    if (m) return [{ text: m[1], bold: true }, ...(m[2] ? [{ text: m[2] }] : [])];
    return [{ text }];
  };

  lines.forEach((raw, idx) => {
    const line = raw.replace(/\s+$/, '');
    const trimmed = line.trim();

    if (!trimmed) {
      if (!lastWasGap && idx > 0) rows.push({ kind: 'gap', left: [], right: [] });
      lastWasGap = true;
      return;
    }
    lastWasGap = false;

    if (SIG_LINE.test(trimmed)) {
      rows.push({ kind: 'line', left: [], right: [] });
      return;
    }

    let left: string;
    let right: string;
    if (/^\s{8,}\S/.test(line)) {
      left = '';
      right = trimmed;
    } else {
      const parts = trimmed.split(/\s{2,}/);
      left = parts[0] ?? '';
      right = parts.slice(1).join(' ');
    }

    if (idx === 0) {
      rows.push({
        kind: 'head',
        left: left ? [{ text: left, bold: true }] : [],
        right: right ? [{ text: right, bold: true }] : [],
      });
    } else if (/^signature$/i.test(left) || /^signature$/i.test(right)) {
      rows.push({ kind: 'caption', left: [{ text: left }], right: [{ text: right }] });
    } else {
      rows.push({ kind: 'text', left: cell(left), right: cell(right) });
    }
  });

  while (rows.length && rows[rows.length - 1].kind === 'gap') rows.pop();
  return rows;
}

export function parseContract(text: string): Block[] {
  const lines = (text || '').replace(/\r\n/g, '\n').split('\n');
  const blocks: Block[] = [];
  let kvRows: KvRow[] = [];
  let titleDone = false;

  const flushKv = () => {
    if (!kvRows.length) return;
    blocks.push({ kind: 'kv', rows: kvRows });
    kvRows = [];
  };

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].replace(/\s+$/, '');
    const trimmed = line.trim();
    const indent = line.length - line.trimStart().length;

    // Two-column signature block runs to the end of the document.
    if (/LICENSOR \(PRODUCER\):/i.test(line) && /LICENSEE \(ARTIST/i.test(line)) {
      flushKv();
      blocks.push({ kind: 'sig', rows: parseSignature(lines.slice(i)) });
      break;
    }

    // Space-aligned "Label:     value" rows (Schedule A) become a table so
    // they stay aligned in a proportional font.
    const kv = line.match(KEY_VALUE) || line.match(BULLET_KEY_VALUE);
    if (kv && !/^\s*\d/.test(line)) {
      kvRows.push({
        label: (kv[2] ?? '') + kv[3],
        value: allBold(inlineRuns(kv[4])),
        indent: kv[1].length,
      });
      continue;
    }
    flushKv();

    if (!trimmed) {
      blocks.push({ kind: 'gap' });
      continue;
    }

    if (/^={10,}$/.test(trimmed)) {
      blocks.push({ kind: 'rule' });
      continue;
    }

    if (!titleDone) {
      titleDone = true;
      if (ALL_CAPS_LINE.test(trimmed)) {
        blocks.push({ kind: 'title', runs: [{ text: trimmed, bold: true }] });
        continue;
      }
    }

    if (SECTION_HEADING.test(trimmed)) {
      blocks.push({ kind: 'heading', runs: [{ text: trimmed, bold: true }], indent });
      continue;
    }

    if (ALL_CAPS_LINE.test(trimmed) && /[A-Z]{2}/.test(trimmed) && trimmed.length < 90) {
      blocks.push({ kind: 'caps', runs: [{ text: trimmed, bold: true }], indent });
      continue;
    }

    const sub = trimmed.match(SUBCLAUSE);
    if (sub) {
      const [, num, gap, rest] = sub;
      const titled = rest.match(CLAUSE_TITLE);
      const body: Run[] = titled
        ? [{ text: titled[1], bold: true }, ...inlineRuns(titled[2])]
        : inlineRuns(rest);
      blocks.push({
        kind: 'para',
        runs: [{ text: num, bold: true }, { text: gap.length ? ' ' : '' }, ...body].filter(
          (r) => r.text
        ),
        indent,
      });
      continue;
    }

    const party = indent === 0 ? trimmed.match(PARTY_LABEL) : null;
    if (party) {
      blocks.push({
        kind: 'para',
        runs: [{ text: party[1], bold: true }, { text: ' ' }, ...inlineRuns(party[2])],
        indent: 0,
      });
      continue;
    }

    blocks.push({ kind: 'para', runs: inlineRuns(trimmed), indent });
  }

  flushKv();
  return blocks;
}

/* ---------- HTML (preview + Word) ---------- */

const FONT_STACK =
  "'Times New Roman', Times, 'Liberation Serif', Tinos, serif";

/** Simple class selectors only, so Word's HTML importer understands them too. */
export const CONTRACT_CSS = `
div.ct-doc { font-family: ${FONT_STACK}; font-size: 11pt; line-height: 138%; color: #000000; }
p.ct-p { margin: 0; font-family: ${FONT_STACK}; font-size: 11pt; line-height: 138%; color: #000000; text-align: left; }
p.ct-gap { margin: 0; font-size: 6pt; line-height: 100%; }
p.ct-title { margin: 0 0 2pt 0; font-size: 14pt; font-weight: bold; }
p.ct-h { margin-top: 4pt; font-weight: bold; }
p.ct-caps { font-weight: bold; }
hr.ct-rule { border: 0; border-top: 1px solid #000000; height: 0; margin: 3pt 0; }
table.ct-kv { width: 100%; border-collapse: collapse; margin: 1pt 0; }
div.ct-sig-block { page-break-inside: avoid; break-inside: avoid; }
table.ct-sig { width: 100%; border-collapse: collapse; margin-top: 4pt; }
td.ct-td { font-family: ${FONT_STACK}; font-size: 11pt; line-height: 138%; color: #000000; vertical-align: top; padding: 0 0 1pt 0; }
td.ct-kv-label { width: 54%; padding-right: 10pt; }
td.ct-kv-value { font-weight: bold; }
td.ct-sig-cell { width: 50%; vertical-align: bottom; padding: 0 20pt 1pt 0; }
td.ct-sig-head { font-weight: bold; }
td.ct-sig-caption { font-size: 9.5pt; }
div.ct-sig-line { border-bottom: 1px solid #000000; width: 88%; font-size: 4pt; line-height: 100%; }
img.ct-sig-img { display: block; height: 56px; width: auto; max-width: 100%; margin: 0 0 -6px 14px; }
`;

function esc(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function escAttr(text: string): string {
  return esc(text).replace(/"/g, '&quot;');
}

function runsHtml(runs: Run[]): string {
  return runs.map((r) => (r.bold ? `<b>${esc(r.text)}</b>` : esc(r.text))).join('');
}

const plainHtml = (runs: Run[]) => esc(runs.map((r) => r.text).join(''));

function indentStyle(leadingSpaces: number): string {
  if (!leadingSpaces) return '';
  return ` style="margin-left:${(leadingSpaces * 5.5).toFixed(1)}pt"`;
}

function sigHtml(rows: SigRow[], signatureImage?: string): string {
  const out = rows.map((row) => {
    if (row.kind === 'gap') {
      return '<tr><td class="ct-td ct-sig-cell" colspan="2"><p class="ct-p ct-gap">&nbsp;</p></td></tr>';
    }
    if (row.kind === 'line') {
      const img = signatureImage
        ? `<img class="ct-sig-img" src="${escAttr(signatureImage)}" height="56" alt="Producer Signature" />`
        : '';
      const spacer = signatureImage ? '' : '<p class="ct-p">&nbsp;</p>';
      return (
        `<tr style="height:62pt">` +
        `<td class="ct-td ct-sig-cell">${img}${spacer}<div class="ct-sig-line">&nbsp;</div></td>` +
        `<td class="ct-td ct-sig-cell"><p class="ct-p">&nbsp;</p><div class="ct-sig-line">&nbsp;</div></td>` +
        `</tr>`
      );
    }
    const extra =
      row.kind === 'head' ? ' ct-sig-head' : row.kind === 'caption' ? ' ct-sig-caption' : '';
    const cellHtml = (runs: Run[]) =>
      !runs.length || !runs.some((r) => r.text)
        ? '&nbsp;'
        : row.kind === 'head'
        ? plainHtml(runs)
        : runsHtml(runs);
    return (
      `<tr>` +
      `<td class="ct-td ct-sig-cell${extra}">${cellHtml(row.left)}</td>` +
      `<td class="ct-td ct-sig-cell${extra}">${cellHtml(row.right)}</td>` +
      `</tr>`
    );
  });
  return `<div class="ct-sig-block"><table class="ct-sig" cellspacing="0" cellpadding="0">${out.join('')}</table></div>`;
}

export function renderContractHtml(text: string, signatureImage?: string): string {
  const html = parseContract(text).map((b) => {
    switch (b.kind) {
      case 'title':
        return `<p class="ct-p ct-title">${plainHtml(b.runs)}</p>`;
      case 'heading':
        return `<p class="ct-p ct-h"${indentStyle(b.indent)}>${plainHtml(b.runs)}</p>`;
      case 'caps':
        return `<p class="ct-p ct-caps"${indentStyle(b.indent)}>${plainHtml(b.runs)}</p>`;
      case 'para':
        return `<p class="ct-p"${indentStyle(b.indent)}>${runsHtml(b.runs)}</p>`;
      case 'gap':
        return '<p class="ct-p ct-gap">&nbsp;</p>';
      case 'rule':
        return '<hr class="ct-rule" />';
      case 'kv':
        return (
          `<table class="ct-kv" cellspacing="0" cellpadding="0">` +
          b.rows
            .map(
              (r) =>
                `<tr><td class="ct-td ct-kv-label"${indentStyle(r.indent)}>${esc(r.label)}</td>` +
                `<td class="ct-td ct-kv-value">${runsHtml(r.value)}</td></tr>`
            )
            .join('') +
          `</table>`
        );
      case 'sig':
        return sigHtml(b.rows, signatureImage);
    }
  });
  return `<div class="ct-doc">${html.join('')}</div>`;
}
