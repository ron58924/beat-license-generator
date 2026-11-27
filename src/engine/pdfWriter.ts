/**
 * Writes the contract as a real A4 PDF with jsPDF: selectable Times text,
 * proper line wrapping and page breaks between lines (like Google Docs),
 * page numbers top right, and the producer signature on its line.
 *
 * jsPDF's built-in Times font only covers Western characters. Anything else
 * (Thai beat titles or names, the ฿ sign) is drawn by the browser into a
 * small image placed inline, so Thai vowels and tone marks stay correct.
 */
import type { jsPDF as JsPDF } from 'jspdf';
import { parseContract, type Block, type Run, type SigRow } from './contractFormatter';

const PAGE_W = 595.28;
const PAGE_H = 841.89;
const MARGIN_X = 72;
const MARGIN_TOP = 72;
const MARGIN_BOTTOM = 72;
const CONTENT_W = PAGE_W - MARGIN_X * 2;
const BOTTOM = PAGE_H - MARGIN_BOTTOM;

const BODY_SIZE = 11;
const LINE = 1.35; // line height multiple
const GAP = 7; // blank line between paragraphs
const INDENT_PER_SPACE = 5.5;
const KV_LABEL_W = 245;
const SIG_PAD_RIGHT = 20;

const RASTER_FONT = "'Times New Roman', Times, 'Leelawadee UI', Tahoma, Thonburi, serif";
const RASTER_SCALE = 4;

const WINANSI_EXTRA = '€‚ƒ„…†‡ˆ‰Š‹ŒŽ‘’“”•–—˜™š›œžŸ';
const isWinAnsi = (ch: string) => {
  const c = ch.codePointAt(0) ?? 0;
  return (c >= 0x20 && c <= 0x7e) || (c >= 0xa0 && c <= 0xff) || WINANSI_EXTRA.includes(ch);
};

// Intl.Segmenter is typed only in newer TS libs, so describe the bit we use.
type Segmenter = { segment(text: string): Iterable<{ segment: string }> };
const SegmenterCtor = (Intl as unknown as {
  Segmenter?: new (locale?: string, opts?: { granularity: string }) => Segmenter;
}).Segmenter;
const thaiWords = SegmenterCtor ? new SegmenterCtor('th', { granularity: 'word' }) : null;
const graphemes = SegmenterCtor ? new SegmenterCtor(undefined, { granularity: 'grapheme' }) : null;

interface Piece {
  text: string;
  bold: boolean;
  raster: boolean;
  width: number;
}

interface Group {
  pieces: Piece[];
  width: number;
  spaceBefore: boolean;
}

interface LineBox {
  groups: Group[];
}

export interface PdfOptions {
  title?: string;
  signatureImage?: string;
}

class Writer {
  private pdf: JsPDF;
  private y = MARGIN_TOP;
  private measureCtx: CanvasRenderingContext2D;
  private rasterCache = new Map<string, { data: string; ascent: number; height: number; width: number }>();

  constructor(pdf: JsPDF) {
    this.pdf = pdf;
    const ctx = document.createElement('canvas').getContext('2d');
    if (!ctx) throw new Error('Canvas not available');
    this.measureCtx = ctx;
  }

  /* ----- measuring ----- */

  private setFont(bold: boolean, size: number) {
    this.pdf.setFont('times', bold ? 'bold' : 'normal');
    this.pdf.setFontSize(size);
  }

  private textWidth(text: string, bold: boolean, size: number, raster: boolean): number {
    if (raster) {
      this.measureCtx.font = `${bold ? 'bold ' : ''}${size}pt ${RASTER_FONT}`;
      return (this.measureCtx.measureText(text).width * 72) / 96;
    }
    this.setFont(bold, size);
    // Measure without kerning: pdf.text() draws unkerned, so kerned widths
    // would be too narrow and swallow the following space.
    return (
      this.pdf.getStringUnitWidth(text, { kerning: {} } as Record<string, unknown>) * size
    );
  }

  private spaceWidth(size: number) {
    return this.textWidth(' ', false, size, false);
  }

  /** Splits runs into unbreakable groups separated by break opportunities. */
  private toGroups(runs: Run[], size: number): Group[] {
    const groups: Group[] = [];
    let current: Group | null = null;
    let pendingSpace = false;

    const startGroup = (spaceBefore: boolean) => {
      current = { pieces: [], width: 0, spaceBefore };
      groups.push(current);
    };

    const addPiece = (text: string, bold: boolean, raster: boolean, breakBefore: boolean) => {
      if (!text) return;
      if (!current || pendingSpace || breakBefore) {
        startGroup(pendingSpace && groups.length > 0);
        pendingSpace = false;
      }
      const width = this.textWidth(text, bold, size, raster);
      current!.pieces.push({ text, bold, raster, width });
      current!.width += width;
    };

    for (const run of runs) {
      const bold = !!run.bold;
      for (const token of run.text.split(/(\s+)/)) {
        if (!token) continue;
        if (/^\s+$/.test(token)) {
          pendingSpace = true;
          continue;
        }
        // split into Times / non-Times chunks
        let chunk = '';
        let chunkRaster = false;
        const flush = () => {
          if (!chunk) return;
          if (chunkRaster && thaiWords) {
            let first = true;
            for (const seg of thaiWords.segment(chunk)) {
              addPiece(seg.segment, bold, true, !first);
              first = false;
            }
          } else {
            addPiece(chunk, bold, chunkRaster, false);
          }
          chunk = '';
        };
        for (const ch of Array.from(token)) {
          const raster = !isWinAnsi(ch);
          if (chunk && raster !== chunkRaster) flush();
          chunkRaster = raster;
          chunk += ch;
        }
        flush();
      }
    }
    return groups;
  }

  /** Breaks a group that is wider than a whole line into single characters. */
  private splitGroup(group: Group, size: number): Group[] {
    const out: Group[] = [];
    group.pieces.forEach((p, pi) => {
      const chars = graphemes
        ? Array.from(graphemes.segment(p.text), (s) => s.segment)
        : Array.from(p.text);
      chars.forEach((ch, ci) => {
        const width = this.textWidth(ch, p.bold, size, p.raster);
        out.push({
          pieces: [{ text: ch, bold: p.bold, raster: p.raster, width }],
          width,
          spaceBefore: pi === 0 && ci === 0 ? group.spaceBefore : false,
        });
      });
    });
    return out;
  }

  private wrap(runs: Run[], maxWidth: number, size: number): LineBox[] {
    const space = this.spaceWidth(size);
    const lines: LineBox[] = [];
    let line: LineBox = { groups: [] };
    let width = 0;

    const queue = this.toGroups(runs, size).flatMap((g) =>
      g.width > maxWidth ? this.splitGroup(g, size) : [g]
    );

    for (const g of queue) {
      const extra = (line.groups.length && g.spaceBefore ? space : 0) + g.width;
      if (line.groups.length && width + extra > maxWidth + 0.01) {
        lines.push(line);
        line = { groups: [] };
        width = 0;
      }
      width += (line.groups.length && g.spaceBefore ? space : 0) + g.width;
      line.groups.push(g);
    }
    if (line.groups.length || !lines.length) lines.push(line);
    return lines;
  }

  /* ----- drawing ----- */

  private raster(text: string, bold: boolean, size: number) {
    const key = `${bold ? 'b' : 'n'}|${size}|${text}`;
    const hit = this.rasterCache.get(key);
    if (hit) return hit;

    const pxSize = (size * 96) / 72;
    const ascentPx = pxSize * 1.15;
    const descentPx = pxSize * 0.5;
    const font = `${bold ? 'bold ' : ''}${size}pt ${RASTER_FONT}`;
    this.measureCtx.font = font;
    const wPx = Math.max(1, this.measureCtx.measureText(text).width);

    const canvas = document.createElement('canvas');
    canvas.width = Math.ceil(wPx * RASTER_SCALE) + 2;
    canvas.height = Math.ceil((ascentPx + descentPx) * RASTER_SCALE);
    const ctx = canvas.getContext('2d')!;
    ctx.scale(RASTER_SCALE, RASTER_SCALE);
    ctx.font = font;
    ctx.fillStyle = '#000000';
    ctx.textBaseline = 'alphabetic';
    ctx.fillText(text, 0, ascentPx);

    const result = {
      data: canvas.toDataURL('image/png'),
      ascent: (ascentPx * 72) / 96,
      height: ((ascentPx + descentPx) * 72) / 96,
      width: (canvas.width / RASTER_SCALE) * 0.75,
    };
    this.rasterCache.set(key, result);
    return result;
  }

  private drawLine(line: LineBox, x: number, baseline: number, size: number) {
    const space = this.spaceWidth(size);
    let cx = x;
    line.groups.forEach((g, gi) => {
      if (gi > 0 && g.spaceBefore) cx += space;
      for (const p of g.pieces) {
        if (p.raster) {
          const r = this.raster(p.text, p.bold, size);
          this.pdf.addImage(r.data, 'PNG', cx, baseline - r.ascent, r.width, r.height, undefined, 'FAST');
        } else {
          this.setFont(p.bold, size);
          this.pdf.text(p.text, cx, baseline);
        }
        cx += p.width;
      }
    });
  }

  private newPage() {
    this.pdf.addPage();
    this.y = MARGIN_TOP;
  }

  private ensure(height: number) {
    if (this.y + height > BOTTOM && this.y > MARGIN_TOP) this.newPage();
  }

  private atPageTop() {
    return this.y <= MARGIN_TOP + 0.01;
  }

  /** Writes wrapped text line by line, breaking across pages between lines. */
  private paragraph(runs: Run[], x: number, width: number, size = BODY_SIZE, keepLines = 1) {
    const lh = size * LINE;
    const lines = this.wrap(runs, width, size);
    this.ensure(lh * Math.min(keepLines, lines.length));
    for (const line of lines) {
      this.ensure(lh);
      const baseline = this.y + (lh - size) / 2 + size * 0.8;
      this.drawLine(line, x, baseline, size);
      this.y += lh;
    }
  }

  private linesHeight(runs: Run[], width: number, size = BODY_SIZE) {
    return this.wrap(runs, width, size).length * size * LINE;
  }

  /* ----- blocks ----- */

  private kv(rows: { label: string; value: Run[]; indent: number }[]) {
    const lh = BODY_SIZE * LINE;
    for (const row of rows) {
      const x = MARGIN_X + row.indent * INDENT_PER_SPACE;
      const labelLines = this.wrap([{ text: row.label }], KV_LABEL_W - 10, BODY_SIZE);
      const valueW = CONTENT_W - KV_LABEL_W;
      const valueLines = this.wrap(row.value, valueW, BODY_SIZE);
      const h = Math.max(labelLines.length, valueLines.length) * lh + 1;
      this.ensure(h);
      const top = this.y;
      labelLines.forEach((l, i) =>
        this.drawLine(l, x, top + i * lh + (lh - BODY_SIZE) / 2 + BODY_SIZE * 0.8, BODY_SIZE)
      );
      valueLines.forEach((l, i) =>
        this.drawLine(
          l,
          MARGIN_X + KV_LABEL_W,
          top + i * lh + (lh - BODY_SIZE) / 2 + BODY_SIZE * 0.8,
          BODY_SIZE
        )
      );
      this.y = top + h;
    }
  }

  private sigRowHeight(row: SigRow, colW: number) {
    const cellW = colW - SIG_PAD_RIGHT;
    switch (row.kind) {
      case 'gap':
        return GAP;
      case 'line':
        return 52;
      case 'caption':
        return 9.5 * LINE;
      default:
        return Math.max(
          this.linesHeight(row.left, cellW),
          this.linesHeight(row.right, cellW)
        );
    }
  }

  private async signature(rows: SigRow[], signatureImage?: string) {
    const colW = CONTENT_W / 2;
    const cellW = colW - SIG_PAD_RIGHT;
    const total = rows.reduce((s, r) => s + this.sigRowHeight(r, colW), 4);
    this.ensure(total);
    this.y += 4;

    let sig: { w: number; h: number } | null = null;
    if (signatureImage) {
      sig = await new Promise((resolve) => {
        const img = new Image();
        img.onload = () => resolve({ w: img.naturalWidth || 1, h: img.naturalHeight || 1 });
        img.onerror = () => resolve(null);
        img.src = signatureImage;
      });
    }

    for (const row of rows) {
      const h = this.sigRowHeight(row, colW);
      const top = this.y;
      if (row.kind === 'line') {
        const lineY = top + h - 2;
        if (sig && signatureImage) {
          let ih = 42;
          let iw = (sig.w / sig.h) * ih;
          const maxW = cellW - 12;
          if (iw > maxW) {
            iw = maxW;
            ih = (sig.h / sig.w) * iw;
          }
          const fmt = signatureImage.startsWith('data:image/jpeg') ? 'JPEG' : 'PNG';
          this.pdf.addImage(signatureImage, fmt, MARGIN_X + 10.5, lineY + 4.5 - ih, iw, ih);
        }
        this.pdf.setDrawColor(0);
        this.pdf.setLineWidth(0.75);
        [MARGIN_X, MARGIN_X + colW].forEach((x) =>
          this.pdf.line(x, lineY, x + cellW * 0.88, lineY)
        );
      } else if (row.kind !== 'gap') {
        const size = row.kind === 'caption' ? 9.5 : BODY_SIZE;
        const lh = size * LINE;
        [row.left, row.right].forEach((runs, ci) => {
          this.wrap(runs, cellW, size).forEach((l, i) =>
            this.drawLine(
              l,
              MARGIN_X + ci * colW,
              top + i * lh + (lh - size) / 2 + size * 0.8,
              size
            )
          );
        });
      }
      this.y = top + h;
    }
  }

  async write(blocks: Block[], signatureImage?: string) {
    const lh = BODY_SIZE * LINE;
    for (const b of blocks) {
      switch (b.kind) {
        case 'title':
          this.paragraph(b.runs, MARGIN_X, CONTENT_W, 14);
          this.y += 2;
          break;
        case 'heading':
          if (!this.atPageTop()) this.y += 4;
          // keep the heading with the first lines of the clause
          this.ensure(lh * 3);
          this.paragraph(b.runs, MARGIN_X + b.indent * INDENT_PER_SPACE, CONTENT_W - b.indent * INDENT_PER_SPACE);
          break;
        case 'caps':
          this.ensure(lh * 2);
          this.paragraph(b.runs, MARGIN_X + b.indent * INDENT_PER_SPACE, CONTENT_W - b.indent * INDENT_PER_SPACE);
          break;
        case 'para': {
          const x = MARGIN_X + b.indent * INDENT_PER_SPACE;
          this.paragraph(b.runs, x, CONTENT_W - b.indent * INDENT_PER_SPACE, BODY_SIZE, 2);
          break;
        }
        case 'gap':
          if (!this.atPageTop()) this.y += GAP;
          break;
        case 'rule':
          this.ensure(8);
          this.y += 3;
          this.pdf.setDrawColor(0);
          this.pdf.setLineWidth(0.75);
          this.pdf.line(MARGIN_X, this.y, MARGIN_X + CONTENT_W, this.y);
          this.y += 4;
          break;
        case 'kv':
          this.kv(b.rows);
          break;
        case 'sig':
          await this.signature(b.rows, signatureImage);
          break;
      }
    }
  }

  pageNumbers() {
    const n = this.pdf.getNumberOfPages();
    for (let i = 1; i <= n; i++) {
      this.pdf.setPage(i);
      this.pdf.setFont('helvetica', 'normal');
      this.pdf.setFontSize(10);
      this.pdf.text(String(i), PAGE_W - 45, 40, { align: 'right' });
    }
  }
}

export async function buildContractPdf(renderedText: string, opts: PdfOptions = {}): Promise<Blob> {
  const { jsPDF } = await import('jspdf');
  const pdf = new jsPDF({ unit: 'pt', format: 'a4', orientation: 'portrait', compress: true });
  pdf.setProperties({ title: opts.title || 'License Agreement' });
  pdf.setTextColor(0, 0, 0);

  const writer = new Writer(pdf);
  await writer.write(parseContract(renderedText), opts.signatureImage);
  writer.pageNumbers();
  return pdf.output('blob');
}
