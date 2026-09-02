export const EXPRESSION_IDS = [
  "hello",
  "laugh",
  "ok",
  "busy",
  "cry",
  "angry",
  "love",
  "sleep",
  "question",
  "shy",
  "cheer",
  "speechless",
  "thanks",
  "slack",
  "eat",
  "nod",
] as const;

export type ExpressionId = (typeof EXPRESSION_IDS)[number];

export type StickerKind = "mascot" | "photo";

export interface Sticker {
  id: string;
  kind: StickerKind;
  meaning: string;
  caption: string;
  showCaption: boolean;
  expression: ExpressionId;
  bodyColor: string;
  photoDataUrl: string | null;
  photoScale: number;
  photoX: number;
  photoY: number;
  captionColor: string;
}

export interface Pack {
  name: string;
  intro: string;
  copyright: string;
  stickers: Sticker[];
  coverStickerId: string | null;
}

export interface SpecIssue {
  level: "error" | "warn" | "ok";
  field: string;
  message: string;
}

export interface ChatLine {
  id: string;
  from: "me" | "friend";
  kind: "text" | "sticker";
  text?: string;
  stickerId?: string;
}
