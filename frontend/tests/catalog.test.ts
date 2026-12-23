// @vitest-environment node
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

beforeEach(() => {
  vi.stubEnv("VITE_STATIC_SITE", "1");
  vi.stubGlobal(
    "fetch",
    vi.fn(() => Promise.reject(new Error("Unexpected backend request"))),
  );
});
afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

describe("Published static learning catalog", () => {
  it("publishes all six subjects without requiring the retired API", async () => {
    const { getSheets } = await import("../src/api/sheets");
    const sheets = await getSheets();
    expect(sheets.map((sheet) => sheet.slug)).toEqual([
      "dsa",
      "cn",
      "os",
      "dbms",
      "oops",
      "system-design",
    ]);
    expect(sheets.every((sheet) => sheet.is_published)).toBe(true);
    expect(fetch).not.toHaveBeenCalled();
  });
  it.each([
    ["dsa", 24, 500],
    ["cn", 10, 90],
    ["os", 10, 90],
    ["dbms", 10, 90],
    ["oops", 10, 90],
    ["system-design", 10, 90],
  ])(
    "loads %s with its complete question catalog",
    async (slug, steps, questions) => {
      const { getSheet } = await import("../src/api/sheets");
      const sheet = await getSheet(String(slug));
      expect(sheet.slug).toBe(slug);
      expect(sheet.steps).toHaveLength(Number(steps));
      expect(
        sheet.steps.flatMap((step) =>
          step.topics.flatMap((topic) =>
            topic.items.filter((item) => item.kind === "practice"),
          ),
        ),
      ).toHaveLength(Number(questions));
      expect(fetch).not.toHaveBeenCalled();
    },
  );
  it("does not turn arbitrary file paths into public sheet imports", async () => {
    const { getSheet } = await import("../src/api/sheets");
    await expect(getSheet("../../private")).rejects.toThrow("Sheet not found");
    await expect(getSheet("unpublished-subject")).rejects.toThrow(
      "Sheet not found",
    );
    expect(fetch).not.toHaveBeenCalled();
  });
});
