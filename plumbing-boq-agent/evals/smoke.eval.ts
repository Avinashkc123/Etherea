import { defineEval } from "@grok/agent-sdk/evals";

export default defineEval({
  tags: ["smoke"],
  description:
    "Comparison requests should call extract_document before inventing line items.",
  async test(t) {
    await t.send(
      [
        "Parse the master Plumbing BoQ at",
        "/cursor/stores/self/uploads/Plumbing BOQ_Kengeri.pdf",
        "and prepare category segregation for a vendor comparison.",
        "Use tools; do not invent line items.",
      ].join(" "),
    );
    t.succeeded();
    t.calledTool("extract_document");
    t.notCalledTool("echo");
  },
});
