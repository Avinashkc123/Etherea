import {
  CATEGORIES,
  categoryName,
  type CategoryId,
} from "./categories.js";

export type ComparedLine = {
  description: string;
  qty: number | null;
  unit: string | null;
  unitRate: number | null;
  amount: number | null;
  categoryId: CategoryId | null;
  boqLineNo: number | null;
  note?: string;
};

export type VendorBundle = {
  vendorName: string;
  lines: ComparedLine[];
};

export type ComparisonOverview = {
  categories: {
    id: CategoryId;
    name: string;
    boqLineCount: number;
    vendorCoverage: {
      vendorName: string;
      matchedLineCount: number;
      quotedAmountTotal: number | null;
    }[];
  }[];
  perVendor: {
    vendorName: string;
    byCategory: {
      id: CategoryId;
      name: string;
      lines: ComparedLine[];
      subtotal: number | null;
    }[];
    unmatched: ComparedLine[];
    quotedAmountTotal: number | null;
  }[];
  gaps: {
    boqLinesWithoutVendorMatch: ComparedLine[];
    vendorLinesUnmatched: { vendorName: string; line: ComparedLine }[];
  };
  totalsOverview: {
    boqLineCount: number;
    vendors: { vendorName: string; lineCount: number; amountTotal: number | null }[];
  };
};

function sumAmounts(lines: ComparedLine[]): number | null {
  let total = 0;
  let any = false;
  for (const line of lines) {
    if (typeof line.amount === "number") {
      total += line.amount;
      any = true;
    }
  }
  return any ? Number(total.toFixed(2)) : null;
}

function normalize(text: string): string {
  return text.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
}

function softMatch(a: string, b: string): boolean {
  const na = normalize(a);
  const nb = normalize(b);
  if (!na || !nb) return false;
  if (na === nb) return true;
  if (na.includes(nb) || nb.includes(na)) return true;
  const ta = new Set(na.split(" ").filter((t) => t.length > 2));
  const tb = nb.split(" ").filter((t) => t.length > 2);
  if (tb.length === 0) return false;
  const hits = tb.filter((t) => ta.has(t)).length;
  return hits / tb.length >= 0.6;
}

/**
 * Build a structured comparison overview. Matching is a soft gate for
 * coverage counts; the model still narrates decision wording.
 */
export function buildComparisonOverview(input: {
  boqLines: ComparedLine[];
  vendors: VendorBundle[];
}): ComparisonOverview {
  const { boqLines, vendors } = input;

  const matchedBoq = new Set<number>();
  const vendorUnmatched: ComparisonOverview["gaps"]["vendorLinesUnmatched"] = [];

  const perVendor = vendors.map((vendor) => {
    const unmatched: ComparedLine[] = [];
    const byCategoryMap = new Map<CategoryId, ComparedLine[]>();
    for (const cat of CATEGORIES) byCategoryMap.set(cat.id, []);

    for (const line of vendor.lines) {
      if (!line.categoryId) {
        unmatched.push(line);
        vendorUnmatched.push({ vendorName: vendor.vendorName, line });
        continue;
      }
      byCategoryMap.get(line.categoryId)?.push(line);

      const boqHit = boqLines.findIndex(
        (b, idx) =>
          !matchedBoq.has(idx) &&
          b.categoryId === line.categoryId &&
          softMatch(b.description, line.description),
      );
      if (boqHit >= 0) matchedBoq.add(boqHit);
    }

    const byCategory = CATEGORIES.map((cat) => {
      const lines = byCategoryMap.get(cat.id) ?? [];
      return {
        id: cat.id,
        name: cat.name,
        lines,
        subtotal: sumAmounts(lines),
      };
    });

    return {
      vendorName: vendor.vendorName,
      byCategory,
      unmatched,
      quotedAmountTotal: sumAmounts(vendor.lines),
    };
  });

  const categories = CATEGORIES.map((cat) => {
    const boqInCat = boqLines.filter((l) => l.categoryId === cat.id);
    return {
      id: cat.id,
      name: cat.name,
      boqLineCount: boqInCat.length,
      vendorCoverage: vendors.map((vendor) => {
        const lines = vendor.lines.filter((l) => l.categoryId === cat.id);
        return {
          vendorName: vendor.vendorName,
          matchedLineCount: lines.length,
          quotedAmountTotal: sumAmounts(lines),
        };
      }),
    };
  });

  const boqLinesWithoutVendorMatch = boqLines.filter((_, idx) => !matchedBoq.has(idx));

  return {
    categories,
    perVendor,
    gaps: {
      boqLinesWithoutVendorMatch,
      vendorLinesUnmatched: vendorUnmatched,
    },
    totalsOverview: {
      boqLineCount: boqLines.length,
      vendors: vendors.map((v) => ({
        vendorName: v.vendorName,
        lineCount: v.lines.length,
        amountTotal: sumAmounts(v.lines),
      })),
    },
  };
}

export { categoryName };
