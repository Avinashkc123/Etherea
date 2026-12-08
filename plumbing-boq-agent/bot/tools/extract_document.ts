import { prompt } from "@grok/agent-sdk";
import { defineTool } from "@grok/agent-sdk/tools";
import * as z from "zod/v4";
import { extractDocument } from "../lib/extract.js";

export default defineTool({
  description: prompt`
    Extract text and structured line items from a local Plumbing BoQ or vendor
    quote file (PDF, image, or plain text). Use this before segregating
    categories or building a comparison. For scanned PDFs/images without OCR,
    the result sets extractionMode=needs_vision and returns the file path for
    model vision when the host supports it.
  `,
  execution: "server",
  effect: "read",
  inputSchema: z.object({
    filePath: z
      .string()
      .describe("Absolute or workspace-resolvable path to the PDF, image, or text file."),
    role: z
      .enum(["boq", "vendor_quote", "unknown"])
      .default("unknown")
      .describe("Whether this file is the master BoQ or a vendor quote."),
    vendorName: z
      .string()
      .optional()
      .describe("Vendor label when role is vendor_quote."),
  }),
  async execute({ filePath, role, vendorName }) {
    try {
      const extracted = await extractDocument(filePath);
      return {
        ok: true as const,
        role,
        vendorName: vendorName ?? null,
        ...extracted,
        lineItemCount: extracted.lineItems.length,
      };
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      return {
        ok: false as const,
        role,
        vendorName: vendorName ?? null,
        filePath,
        error: message,
        hint: "Confirm the path exists on this host. Source uploads are referenced in instructions; do not assume binaries are committed to the repo.",
      };
    }
  },
});
