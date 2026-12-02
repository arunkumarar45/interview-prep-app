import { countFillerWords, sanitizePdfText } from "../lib/textUtils";

describe("textUtils — PDF & Speech Helpers", () => {
  it("sanitizes curly quotes, em-dashes, arrows, and strips emojis for WinAnsi compatibility", () => {
    const dirty = "Built ‘real-time’ “engine” — 40% faster → verified ✓ 🚀\nLine 2";
    const clean = sanitizePdfText(dirty);
    expect(clean).toBe("Built 'real-time' \"engine\" - 40% faster -> verified OK Line 2");
    expect(/[^\x20-\x7E\xA0-\xFF]/.test(clean)).toBe(false);
  });

  it("handles empty or non-string PDF input gracefully", () => {
    expect(sanitizePdfText("")).toBe("");
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    expect(sanitizePdfText(null as any)).toBe("");
  });

  it("detects conversational filler words accurately", () => {
    const sample = "So um I basically built the API, like, actually using Redis.";
    const counts = countFillerWords(sample);
    const map = Object.fromEntries(counts.map((c) => [c.word, c.count]));
    expect(map.um).toBe(1);
    expect(map.basically).toBe(1);
    expect(map.like).toBe(1);
    expect(map.actually).toBe(1);
    expect(map.so).toBe(1);
  });
});
