import { describe, expect, it } from "vitest";
import { isUuid } from "./uuid";

describe("isUuid", () => {
  it("accepts random (v4) ids", () => {
    expect(isUuid("5332343f-c1b2-4c35-9be9-9f0c09154192")).toBe(true);
  });

  it("accepts seeded ids that carry no version", () => {
    expect(isUuid("00000000-0000-0000-0000-000000000201")).toBe(true);
  });

  it("ignores letter case", () => {
    expect(isUuid("5332343F-C1B2-4C35-9BE9-9F0C09154192")).toBe(true);
  });

  it("rejects anything else", () => {
    expect(isUuid("")).toBe(false);
    expect(isUuid("new")).toBe(false);
    expect(isUuid("12345")).toBe(false);
    expect(isUuid("5332343f-c1b2-4c35-9be9-9f0c0915419")).toBe(false);
    expect(isUuid("5332343f-c1b2-4c35-9be9-9f0c09154192/edit")).toBe(false);
    expect(isUuid("zzzzzzzz-c1b2-4c35-9be9-9f0c09154192")).toBe(false);
  });
});
