import { prompt } from "@grok/agent-sdk";
import { defineTool } from "@grok/agent-sdk/tools";
import * as z from "zod/v4";
import { CATEGORY_IDS } from "../lib/categories.js";
import {
  buildComparisonOverview,
  type ComparedLine,
  type VendorBundle,
} from "../lib/comparison.js";

const comparedLineSchema = z.object({
  description: z.string(),
  qty: z.number().nullable().optional(),
  unit: z.string().nullable().optional(),
  unitRate: z.number().nullable().optional(),
  amount: z.number().nullable().optional(),
  categoryId: z.enum(CATEGORY_IDS).nullable().optional(),
  boqLineNo: z.number().nullable().optional(),
  note: z.string().optional(),
});

export default defineTool({
  description: prompt`
    Build a structured vendor comparison overview from categorized BoQ lines
    and vendor quote lines. Returns BoQ coverage by category, per-vendor mapped
    lines, unmatched/gaps, and a totals overview. Call after extract_document
    and segregate_categories.
  `,
  execution: "server",
  effect: "read",
  inputSchema: z.object({
    boqLines: z.array(comparedLineSchema).min(1),
    vendors: z
      .array(
        z.object({
          vendorName: z.string(),
          lines: z.array(comparedLineSchema),
        }),
      )
      .min(1),
  }),
  async execute({ boqLines, vendors }) {
    const toLine = (line: z.infer<typeof comparedLineSchema>): ComparedLine => ({
      description: line.description,
      qty: line.qty ?? null,
      unit: line.unit ?? null,
      unitRate: line.unitRate ?? null,
      amount: line.amount ?? null,
      categoryId: line.categoryId ?? null,
      boqLineNo: line.boqLineNo ?? null,
      note: line.note,
    });

    const overview = buildComparisonOverview({
      boqLines: boqLines.map(toLine),
      vendors: vendors.map(
        (v): VendorBundle => ({
          vendorName: v.vendorName,
          lines: v.lines.map(toLine),
        }),
      ),
    });

    return {
      ok: true as const,
      ...overview,
      outputShapeReminder: [
        "BoQ coverage by category",
        "Per-vendor mapped lines",
        "Unmatched / gaps",
        "Totals overview",
      ],
    };
  },
});
