import { describe, expect, it } from "vitest";
import { defaultPack, emptyPack, makeMascotSticker } from "./storage";
import {
  charCount,
  packIsReady,
  sanitizeFileName,
  validatePack,
  WECHAT,
} from "./specs";

describe("WeChat sticker specs", () => {
  it("accepts the default 16-sticker 豆豆 pack", () => {
    const pack = defaultPack();
    const issues = validatePack(pack);
    expect(pack.stickers).toHaveLength(16);
    expect(packIsReady(issues)).toBe(true);
    expect(issues.filter((i) => i.level === "error")).toHaveLength(0);
  });

  it("rejects names that are too long, punctuated, or missing", () => {
    const pack = defaultPack();
    pack.name = "这是一个超过八个字的名字";
    expect(validatePack(pack).some((i) => i.field === "name" && i.level === "error")).toBe(
      true,
    );
    pack.name = "豆豆！";
    expect(validatePack(pack).some((i) => i.field === "name" && i.level === "error")).toBe(
      true,
    );
    pack.name = "";
    expect(validatePack(pack).some((i) => i.field === "name" && i.level === "error")).toBe(
      true,
    );
  });

  it("rejects sticker counts outside 8–24", () => {
    const pack = emptyPack();
    expect(validatePack(pack).some((i) => i.field === "count" && i.level === "error")).toBe(
      true,
    );
    pack.stickers = Array.from({ length: 7 }, () => makeMascotSticker());
    expect(validatePack(pack).some((i) => i.field === "count" && i.level === "error")).toBe(
      true,
    );
    pack.stickers = Array.from({ length: 25 }, () => makeMascotSticker());
    expect(validatePack(pack).some((i) => i.field === "count" && i.level === "error")).toBe(
      true,
    );
  });

  it("rejects duplicate or oversized meaning words", () => {
    const pack = defaultPack();
    pack.stickers[1].meaning = pack.stickers[0].meaning;
    expect(
      validatePack(pack).some((i) => i.field === "meaning" && i.level === "error"),
    ).toBe(true);
    pack.stickers[1].meaning = "五个汉字啊";
    expect(charCount(pack.stickers[1].meaning)).toBeGreaterThan(WECHAT.meaningMax);
    expect(
      validatePack(pack).some((i) => i.field === "meaning" && i.level === "error"),
    ).toBe(true);
  });

  it("flags photo stickers without an image", () => {
    const pack = defaultPack();
    pack.stickers[0].kind = "photo";
    pack.stickers[0].photoDataUrl = null;
    expect(validatePack(pack).some((i) => i.field === "photo" && i.level === "error")).toBe(
      true,
    );
  });

  it("sanitizes zip folder names", () => {
    expect(sanitizeFileName("豆豆/日常:*")).toBe("豆豆日常");
    expect(sanitizeFileName("   ")).toBe("表情包");
  });
});
