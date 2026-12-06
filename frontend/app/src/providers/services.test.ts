import { describe, expect, it } from "vitest";
import { createServices } from "./services";

describe("createServices", () => {
  it("wires the real content into the repository Port", async () => {
    const { repo } = createServices();
    const picks = await repo.listForCard({ id: "any", title: { he: "", en: "" }, query: {} } as never);
    expect(picks.length).toBeGreaterThan(0);
  });
});
