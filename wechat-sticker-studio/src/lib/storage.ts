import type { Pack, Sticker } from "../types";
import { BODY_PRESETS, EXPRESSIONS } from "./mascot";

const KEY = "wechat-sticker-studio:v1";

export function uid(prefix = "s"): string {
  return `${prefix}_${Math.random().toString(36).slice(2, 10)}`;
}

export function makeMascotSticker(
  expression = EXPRESSIONS[0],
  bodyColor: string = BODY_PRESETS[0].color,
): Sticker {
  return {
    id: uid(),
    kind: "mascot",
    meaning: expression.meaning,
    caption: expression.caption,
    showCaption: true,
    expression: expression.id,
    bodyColor,
    photoDataUrl: null,
    photoScale: 1,
    photoX: 0,
    photoY: 0,
    captionColor: "#FFFDF7",
  };
}

export function makePhotoSticker(): Sticker {
  return {
    id: uid(),
    kind: "photo",
    meaning: "自定义",
    caption: "",
    showCaption: true,
    expression: "hello",
    bodyColor: BODY_PRESETS[0].color,
    photoDataUrl: null,
    photoScale: 1,
    photoX: 0,
    photoY: 0,
    captionColor: "#FFFDF7",
  };
}

export function defaultPack(): Pack {
  const color = BODY_PRESETS[0].color;
  const stickers = EXPRESSIONS.map((exp) => makeMascotSticker(exp, color));
  return {
    name: "豆豆日常",
    intro: "圆滚滚的豆豆，陪你吃饭摸鱼加班说晚安。",
    copyright: "表情工坊",
    stickers,
    coverStickerId: stickers[0]?.id ?? null,
  };
}

export function emptyPack(): Pack {
  return {
    name: "",
    intro: "",
    copyright: "",
    stickers: [],
    coverStickerId: null,
  };
}

export function loadPack(): Pack | null {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Pack;
    if (!parsed || !Array.isArray(parsed.stickers)) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function savePack(pack: Pack): void {
  localStorage.setItem(KEY, JSON.stringify(pack));
}
