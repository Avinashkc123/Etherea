/** Fixed House KNS plumbing BoQ category taxonomy. Code owns the ids; model owns classification wording. */

export const CATEGORY_IDS = [
  "cpvc_piping_fittings",
  "swr_pvc_drainage",
  "sanitary_concealed",
  "solvents_adhesives",
  "hardware_clamps",
] as const;

export type CategoryId = (typeof CATEGORY_IDS)[number];

export type CategoryDef = {
  id: CategoryId;
  name: string;
};

export const CATEGORIES: readonly CategoryDef[] = [
  {
    id: "cpvc_piping_fittings",
    name: "CPVC Piping & Fittings (Hot & Cold Water Supply)",
  },
  {
    id: "swr_pvc_drainage",
    name: "SWR & PVC Drainage Piping & Fittings (Waste & Rain Water)",
  },
  {
    id: "sanitary_concealed",
    name: "Sanitary & Concealed Bathroom Fixtures",
  },
  {
    id: "solvents_adhesives",
    name: "Solvents, Adhesives & Consumables",
  },
  {
    id: "hardware_clamps",
    name: "Hardware, Clamps & Fasteners (Installation Support)",
  },
] as const;

export function isCategoryId(value: string): value is CategoryId {
  return (CATEGORY_IDS as readonly string[]).includes(value);
}

export function categoryName(id: CategoryId): string {
  return CATEGORIES.find((c) => c.id === id)?.name ?? id;
}

/** Keyword hints used only as a deterministic gate when the model omits categoryId. */
const KEYWORD_RULES: { id: CategoryId; patterns: RegExp[] }[] = [
  {
    id: "sanitary_concealed",
    patterns: [
      /\bgeberit\b/i,
      /\bjaquar\b/i,
      /\bconcealed\s+(cistern|diverter|stop\s*cock)/i,
      /\bdiverter\b/i,
      /\bvignette\s*prime\b/i,
      /\bald[- ]?chr[- ]?065/i,
      /\bflush\s*tank\b/i,
    ],
  },
  {
    id: "solvents_adhesives",
    patterns: [
      /\bsolvent\b/i,
      /\badhesive\b/i,
      /\bteflon\b/i,
      /\bptfe\b/i,
      /\bcement\b/i,
    ],
  },
  {
    id: "hardware_clamps",
    patterns: [
      /\bclamp\b/i,
      /\bbracket\b/i,
      /\bu[- ]?bolt\b/i,
      /\bnails?\b/i,
      /\bgutt?a\b/i,
      /\bguttis?\b/i,
      /\bwasher\b/i,
      /\bhacksaw\b/i,
      /\bblade\b/i,
      /\bfastener\b/i,
      /\bnuts?\b/i,
      /\bchannel\b/i,
    ],
  },
  {
    id: "cpvc_piping_fittings",
    patterns: [
      /\bcpvc\b/i,
      /\bbrass\s+(mta|fta|nrv|elbow|tee)\b/i,
      /\btank\s*nipple\b/i,
      /\bball\s*valve\b/i,
      /\bgate\s*valve\b/i,
      /\bstep[- ]?over\b/i,
      /\bsweep\s*bend\b/i,
    ],
  },
  {
    id: "swr_pvc_drainage",
    patterns: [
      /\bswr\b/i,
      /\bpvc\b/i,
      /\bp[- ]?trap\b/i,
      /\bnahani\b/i,
      /\bmulti\s*(floor\s*)?trap\b/i,
      /\bvent\s*cowl\b/i,
      /\byee\b/i,
      /\bdrainage\b/i,
    ],
  },
];

export type SuggestResult = {
  categoryId: CategoryId | null;
  confidence: "high" | "low" | "none";
  matchedRule: string | null;
};

export function suggestCategory(description: string): SuggestResult {
  const text = description.trim();
  if (!text) {
    return { categoryId: null, confidence: "none", matchedRule: null };
  }

  for (const rule of KEYWORD_RULES) {
    for (const pattern of rule.patterns) {
      if (pattern.test(text)) {
        return {
          categoryId: rule.id,
          confidence: "high",
          matchedRule: pattern.source,
        };
      }
    }
  }

  return { categoryId: null, confidence: "none", matchedRule: null };
}
