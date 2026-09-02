import type { Pack, SpecIssue } from "../types";

/** Official WeChat sticker open-platform sizes (sticker.weixin.qq.com). */
export const WECHAT = {
  stickerSize: 240,
  stickerMaxBytes: 500 * 1024,
  stickerMinCount: 8,
  stickerMaxCount: 24,
  coverSize: 240,
  coverMaxBytes: 500 * 1024,
  iconSize: 50,
  iconMaxBytes: 100 * 1024,
  bannerWidth: 750,
  bannerHeight: 400,
  bannerMaxBytes: 500 * 1024,
  nameMax: 8,
  introMax: 80,
  copyrightMax: 10,
  meaningMax: 4,
} as const;

export function charCount(text: string): number {
  return Array.from(text.replace(/\s+/g, "")).length;
}

export function visibleCharCount(text: string): number {
  return Array.from(text).length;
}

export function hasPunctuation(text: string): boolean {
  return /[!"#$%&'()*+,\-./:;<=>?@[\\\]^_`{|}~，。！？、；：""''（）【】《》…—·]/.test(
    text,
  );
}

export function validatePack(pack: Pack): SpecIssue[] {
  const issues: SpecIssue[] = [];
  const n = pack.stickers.length;

  if (n < WECHAT.stickerMinCount || n > WECHAT.stickerMaxCount) {
    issues.push({
      level: "error",
      field: "count",
      message: `表情图须为 ${WECHAT.stickerMinCount}～${WECHAT.stickerMaxCount} 张，当前 ${n} 张`,
    });
  } else {
    issues.push({
      level: "ok",
      field: "count",
      message: `表情图 ${n} 张，符合 8～24 张要求`,
    });
  }

  const nameLen = charCount(pack.name);
  if (!pack.name.trim()) {
    issues.push({ level: "error", field: "name", message: "请填写表情名称" });
  } else if (nameLen > WECHAT.nameMax) {
    issues.push({
      level: "error",
      field: "name",
      message: `名称不超过 ${WECHAT.nameMax} 个汉字，当前 ${nameLen}`,
    });
  } else if (hasPunctuation(pack.name) || /\s/.test(pack.name)) {
    issues.push({
      level: "error",
      field: "name",
      message: "名称不能包含标点或空格",
    });
  } else {
    const note = nameLen <= 5 ? "（5 字以内展示最佳）" : "";
    issues.push({
      level: "ok",
      field: "name",
      message: `名称「${pack.name}」${nameLen} 字${note}`,
    });
  }

  const introLen = visibleCharCount(pack.intro.trim());
  if (!pack.intro.trim()) {
    issues.push({ level: "warn", field: "intro", message: "建议填写表情介绍" });
  } else if (introLen > WECHAT.introMax) {
    issues.push({
      level: "error",
      field: "intro",
      message: `介绍不超过 ${WECHAT.introMax} 字，当前 ${introLen}`,
    });
  } else {
    issues.push({
      level: "ok",
      field: "intro",
      message: `介绍 ${introLen}/${WECHAT.introMax} 字`,
    });
  }

  const copyLen = charCount(pack.copyright);
  if (!pack.copyright.trim()) {
    issues.push({ level: "warn", field: "copyright", message: "建议填写版权/作者" });
  } else if (copyLen > WECHAT.copyrightMax) {
    issues.push({
      level: "error",
      field: "copyright",
      message: `版权信息不超过 ${WECHAT.copyrightMax} 字，当前 ${copyLen}`,
    });
  } else {
    issues.push({
      level: "ok",
      field: "copyright",
      message: `版权「${pack.copyright}」${copyLen} 字`,
    });
  }

  const meanings = pack.stickers.map((s) => s.meaning.trim());
  const emptyMeaning = meanings.filter((m) => !m).length;
  if (emptyMeaning) {
    issues.push({
      level: "warn",
      field: "meaning",
      message: `有 ${emptyMeaning} 张未填含义词`,
    });
  }

  const tooLong = pack.stickers.filter(
    (s) => charCount(s.meaning) > WECHAT.meaningMax,
  );
  if (tooLong.length) {
    issues.push({
      level: "error",
      field: "meaning",
      message: `含义词不超过 ${WECHAT.meaningMax} 字：${tooLong.map((s) => s.meaning).join("、")}`,
    });
  }

  const filled = meanings.filter(Boolean);
  const dup = filled.filter((m, i) => filled.indexOf(m) !== i);
  if (dup.length) {
    issues.push({
      level: "error",
      field: "meaning",
      message: `含义词不可重复：${[...new Set(dup)].join("、")}`,
    });
  } else if (filled.length === n && n > 0 && tooLong.length === 0) {
    issues.push({
      level: "ok",
      field: "meaning",
      message: "含义词均不超过 4 字且不重复",
    });
  }

  const photoMissing = pack.stickers.filter(
    (s) => s.kind === "photo" && !s.photoDataUrl,
  );
  if (photoMissing.length) {
    issues.push({
      level: "error",
      field: "photo",
      message: `有 ${photoMissing.length} 张图片表情尚未上传原图`,
    });
  }

  const captioned = pack.stickers.filter((s) => s.showCaption && s.caption.trim());
  if (captioned.length) {
    issues.push({
      level: "warn",
      field: "caption",
      message: `${captioned.length} 张带文字。投稿封面/图标不应有字；聊天用表情包可以保留文案`,
    });
  }

  return issues;
}

export function packIsReady(issues: SpecIssue[]): boolean {
  return (
    issues.some((i) => i.field === "count" && i.level === "ok") &&
    !issues.some((i) => i.level === "error")
  );
}

export function padIndex(index: number): string {
  return String(index + 1).padStart(2, "0");
}

export function sanitizeFileName(name: string): string {
  const cleaned = name.replace(/[\\/:*?"<>|]/g, "").trim() || "表情包";
  return cleaned.slice(0, 40);
}
