/** Deterministic line-item parse gates for BoQ / quote text. */

export type LineItem = {
  lineNo: number | null;
  description: string;
  sizeSpec: string | null;
  qty: number | null;
  unit: string | null;
  unitRate: number | null;
  amount: number | null;
  raw: string;
};

const PAGE_MARKER = /^--\s*\d+\s+of\s+\d+\s*--$/i;
const HEADERISH =
  /^(s\.?\s*no|sl\.?\s*no|sr\.?\s*no|material description|description of goods|category|qty|unit|rate|amount|quotation|request for quotation|grand total|consolidated)/i;

function parseNumber(raw: string | undefined): number | null {
  if (!raw) return null;
  const cleaned = raw.replace(/,/g, "").replace(/[₹Rs.\s]/gi, "").trim();
  if (!cleaned || !/^-?\d+(\.\d+)?$/.test(cleaned)) return null;
  const n = Number(cleaned);
  return Number.isFinite(n) ? n : null;
}

/**
 * Heuristic row parser for tabular quote / BoQ text.
 * Prefers leading serial + trailing qty/unit/rate/amount columns.
 */
export function parseLineItemsFromText(text: string): LineItem[] {
  const lines = text
    .split(/\r?\n/)
    .map((l) => l.replace(/\u00a0/g, " ").trim())
    .filter((l) => l.length > 0 && !PAGE_MARKER.test(l));

  const items: LineItem[] = [];
  let pending: string | null = null;

  for (const line of lines) {
    if (HEADERISH.test(line) && !/^\d+\b/.test(line)) {
      pending = null;
      continue;
    }

    const joined: string = pending ? `${pending} ${line}` : line;
    const parsed = tryParseRow(joined);
    if (parsed) {
      items.push(parsed);
      pending = null;
      continue;
    }

    // BoQ wraps category / description across lines; keep short non-header fragments.
    if (/^\d+\b/.test(line) || pending !== null) {
      pending = joined.length > 400 ? null : joined;
    }
  }

  return items;
}

function tryParseRow(line: string): LineItem | null {
  // Pattern A: "1 110mm SWR Y 6 Nos 153.51 921.06"
  const trailing = line.match(
    /^(\d+)\s+(.+?)\s+(-?\d+(?:\.\d+)?)\s+([A-Za-z/%]+)\s+(-?\d[\d,]*(?:\.\d+)?)\s+(-?\d[\d,]*(?:\.\d+)?)\s*$/,
  );
  if (trailing) {
    return {
      lineNo: Number(trailing[1]),
      description: trailing[2].trim(),
      sizeSpec: null,
      qty: parseNumber(trailing[3]),
      unit: trailing[4],
      unitRate: parseNumber(trailing[5]),
      amount: parseNumber(trailing[6]),
      raw: line,
    };
  }

  // Pattern B: "1 CPVC ELBOW 1" … 50 PCS 15.30 PCS 765.00" (qty + unit + net rate + amount)
  const goods = line.match(
    /^(\d+)\s+(.+?)\s+(-?\d+(?:\.\d+)?)\s+(PCS|Nos|Length|Box|kg|Kg|MTR|mtr|Set|SET)\b.*?(-?\d[\d,]*(?:\.\d+)?)\s*$/i,
  );
  if (goods) {
    return {
      lineNo: Number(goods[1]),
      description: goods[2].replace(/\s+/g, " ").trim(),
      sizeSpec: null,
      qty: parseNumber(goods[3]),
      unit: goods[4],
      unitRate: null,
      amount: parseNumber(goods[5]),
      raw: line,
    };
  }

  // Pattern C: BoQ "1 PVC / SWR Pipes  4\"  PVC Pipe  8 Length"
  const boq = line.match(
    /^(\d+)\s+(.+?)\s+(-?\d+(?:\.\d+)?)\s+(Length|Nos|Box|kg|Kg)\s*$/i,
  );
  if (boq) {
    const body = boq[2].replace(/\s+/g, " ").trim();
    return {
      lineNo: Number(boq[1]),
      description: body,
      sizeSpec: null,
      qty: parseNumber(boq[3]),
      unit: boq[4],
      unitRate: null,
      amount: null,
      raw: line,
    };
  }

  // Pattern D: serial + description only (codes like NC032 with sparse columns elsewhere)
  const serialOnly = line.match(/^(\d+)\s+(.{8,})$/);
  if (serialOnly && !HEADERISH.test(serialOnly[2])) {
    const rest = serialOnly[2].replace(/\s+/g, " ").trim();
    const qtyUnit = rest.match(
      /^(.*?)(?:\s+)(-?\d+(?:\.\d+)?)\s+(Length|Nos|PCS|Box|kg|Kg)\b/i,
    );
    if (qtyUnit) {
      return {
        lineNo: Number(serialOnly[1]),
        description: qtyUnit[1].trim(),
        sizeSpec: null,
        qty: parseNumber(qtyUnit[2]),
        unit: qtyUnit[3],
        unitRate: null,
        amount: null,
        raw: line,
      };
    }
  }

  return null;
}

export function meaningfulTextLength(text: string): number {
  return text
    .replace(/--\s*\d+\s+of\s+\d+\s*--/gi, "")
    .replace(/\s+/g, " ")
    .trim().length;
}
