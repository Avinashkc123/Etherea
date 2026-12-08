---
description: "Classify plumbing BoQ and vendor quote line items into the five fixed House KNS categories. Use when segregating items or resolving unmatched lines."
---

# Category rules

Use only these category ids:

| id | Name | Include | Exclude / watch-outs |
| --- | --- | --- | --- |
| `cpvc_piping_fittings` | CPVC Piping & Fittings (Hot & Cold Water Supply) | CPVC pipes (20/25/32mm / ¾–1¼"), elbows/tees/shoes/couplings/caps, brass FTA/MTA/elbows/tees, ball/gate valves, concealed stop cocks sold as CPVC valves, tank nipples, brass NRVs, step-over and sweep bends | Plain PVC/SWR drainage; solvent cement |
| `swr_pvc_drainage` | SWR & PVC Drainage Piping & Fittings (Waste & Rain Water) | SWR/PVC pipes 50–140mm (1½–5"), bends/tees/yees/shoes/reducers, P-traps, nahani/multi traps, vent cowls, end caps | CPVC potable supply; brackets/U-bolts |
| `sanitary_concealed` | Sanitary & Concealed Bathroom Fixtures | Geberit concealed cisterns, Jaquar ALD-CHR-065M / ALD-065 diverters, Vignette Prime concealed stop cocks, flush tanks | Loose CPVC stop cocks sold as fittings stock; hardware |
| `solvents_adhesives` | Solvents, Adhesives & Consumables | CPVC/PVC solvent cement, Teflon/PTFE tape | Nails, blades, gatta (those are hardware) |
| `hardware_clamps` | Hardware, Clamps & Fasteners (Installation Support) | Pipe support brackets/channels, U-bolts, SS/Bombay nails, gatta/guttis, blades, nuts, washers, clamps | CPVC moulded pipe clamps sold as fittings may stay with CPVC if the quote groups them under CPVC fittings — prefer `cpvc_piping_fittings` when the line is clearly a CPVC pipe clamp SKU |

## Procedure

1. Prefer the BoQ’s own category column when present (map “PVC / SWR *” → `swr_pvc_drainage`, “CPVC *” → `cpvc_piping_fittings`, “Sanitary & Concealed” → `sanitary_concealed`, “Solvent & Consumables” / Teflon → `solvents_adhesives`, “Brackets & Clamps” / “Fasteners” / “Tools & Consumables” nails-blades → `hardware_clamps`).
2. For vendor SKUs/codes with opaque descriptions, use size + material keywords, then ask for clarification only if still ambiguous.
3. Pass `categoryId` into `segregate_categories` for every line you classify.
