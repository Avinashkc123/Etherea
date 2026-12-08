import { prompt } from "@grok/agent-sdk";
import { defineTool } from "@grok/agent-sdk/tools";
import * as z from "zod/v4";
import {
  CATEGORIES,
  CATEGORY_IDS,
  isCategoryId,
  suggestCategory,
  type CategoryId,
} from "../lib/categories.js";

const lineSchema = z.object({
  description: z.string(),
  lineNo: z.number().nullable().optional(),
  sizeSpec: z.string().nullable().optional(),
  qty: z.number().nullable().optional(),
  unit: z.string().nullable().optional(),
  unitRate: z.number().nullable().optional(),
  amount: z.number().nullable().optional(),
  categoryId: z
    .enum(CATEGORY_IDS)
    .nullable()
    .optional()
    .describe("Preferred category id from the model after reading the category-rules skill."),
});

export default defineTool({
  description: prompt`
    Segregate parsed BoQ or vendor line items into the five fixed House KNS
    plumbing categories. Pass categoryId when you already classified a line
    (preferred). When categoryId is omitted, a deterministic keyword gate
    suggests a bucket; unresolved lines stay in unmatched for you to finish
    using the category-rules skill.
  `,
  execution: "server",
  effect: "read",
  inputSchema: z.object({
    sourceLabel: z
      .string()
      .describe("BoQ or vendor name for this set of lines."),
    lines: z.array(lineSchema).min(1),
  }),
  async execute({ sourceLabel, lines }) {
    type SegLine = {
      description: string;
      lineNo: number | null;
      sizeSpec: string | null;
      qty: number | null;
      unit: string | null;
      unitRate: number | null;
      amount: number | null;
      categoryId: CategoryId;
      assignment: "provided" | "keyword_gate";
    };

    const buckets: Record<CategoryId, SegLine[]> = {
      cpvc_piping_fittings: [],
      swr_pvc_drainage: [],
      sanitary_concealed: [],
      solvents_adhesives: [],
      hardware_clamps: [],
    };

    const unmatched: {
      description: string;
      lineNo: number | null;
      sizeSpec: string | null;
      qty: number | null;
      unit: string | null;
      unitRate: number | null;
      amount: number | null;
      reason: string;
    }[] = [];

    for (const line of lines) {
      const base = {
        description: line.description,
        lineNo: line.lineNo ?? null,
        sizeSpec: line.sizeSpec ?? null,
        qty: line.qty ?? null,
        unit: line.unit ?? null,
        unitRate: line.unitRate ?? null,
        amount: line.amount ?? null,
      };

      if (line.categoryId && isCategoryId(line.categoryId)) {
        buckets[line.categoryId].push({
          ...base,
          categoryId: line.categoryId,
          assignment: "provided",
        });
        continue;
      }

      const suggestion = suggestCategory(line.description);
      if (suggestion.categoryId && suggestion.confidence === "high") {
        buckets[suggestion.categoryId].push({
          ...base,
          categoryId: suggestion.categoryId,
          assignment: "keyword_gate",
        });
        continue;
      }

      unmatched.push({
        ...base,
        reason: "No categoryId provided and keyword gate found no high-confidence match.",
      });
    }

    return {
      ok: true as const,
      sourceLabel,
      taxonomy: CATEGORIES,
      byCategory: CATEGORIES.map((cat) => ({
        id: cat.id,
        name: cat.name,
        lineCount: buckets[cat.id].length,
        lines: buckets[cat.id],
      })),
      unmatched,
      counts: {
        total: lines.length,
        categorized: lines.length - unmatched.length,
        unmatched: unmatched.length,
      },
    };
  },
});
