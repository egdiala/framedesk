import { describe, expect, it } from "vitest";
import { splitForMiddleTruncation } from "@/lib/truncate";

describe("splitForMiddleTruncation", () => {
  it("keeps the extension and the end of the stem in the tail", () => {
    expect(splitForMiddleTruncation("Benachrichtigungseinstellungen_FINAL_v12.mp4")).toEqual({
      head: "Benachrichtigungseinstellungen",
      tail: "_FINAL_v12.mp4",
    });
  });

  it("handles names with spaces", () => {
    expect(splitForMiddleTruncation("Final quarterly report reviewed.pdf")?.tail).toBe("reviewed.pdf");
  });

  it("falls back to a fixed tail when there's no word boundary near the end", () => {
    expect(splitForMiddleTruncation("Benachrichtigungseinstellungen.mp4")?.tail).toBe("ellungen.mp4");
  });

  it("leaves headlines alone: their start carries the meaning", () => {
    expect(splitForMiddleTruncation("Port expansion vote delayed again")).toBeNull();
    expect(splitForMiddleTruncation("Version 2.0 ships")).toBeNull();
  });

  it("leaves names too short to need a split", () => {
    expect(splitForMiddleTruncation("clip.mov")).toBeNull();
  });
});
