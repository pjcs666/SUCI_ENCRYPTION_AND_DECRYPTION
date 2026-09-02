import type { Pack, Sticker } from "../types";
import { drawBannerScene, drawCaption, drawMascot } from "./mascot";
import { WECHAT } from "./specs";

export function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("图片加载失败"));
    img.src = src;
  });
}

export function makeCanvas(width: number, height = width): HTMLCanvasElement {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  return canvas;
}

export async function waitForFonts(): Promise<void> {
  if (typeof document === "undefined" || !document.fonts) return;
  try {
    await Promise.all([
      document.fonts.load("32px 'ZCOOL KuaiLe'"),
      document.fonts.load("64px 'Noto Sans SC'"),
      document.fonts.load("64px 'Noto Serif SC'"),
    ]);
  } catch {
    /* use fallbacks */
  }
}

export function drawPhoto(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  sticker: Sticker,
): void {
  const w = ctx.canvas.width;
  const h = ctx.canvas.height;
  const box = Math.min(w, h) * 0.82;
  const fit = Math.min(box / img.width, box / img.height) * sticker.photoScale;
  const dw = img.width * fit;
  const dh = img.height * fit;
  const x = (w - dw) / 2 + sticker.photoX * w;
  const y = (h - dh) / 2 + sticker.photoY * h;
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(img, x, y, dw, dh);
}

export async function paintSticker(
  ctx: CanvasRenderingContext2D,
  sticker: Sticker,
  options?: { caption?: boolean; headCrop?: boolean },
): Promise<void> {
  ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
  const showCaption = options?.caption ?? sticker.showCaption;

  if (sticker.kind === "photo") {
    if (sticker.photoDataUrl) {
      const img = await loadImage(sticker.photoDataUrl);
      drawPhoto(ctx, img, sticker);
    }
  } else {
    drawMascot(ctx, {
      expression: sticker.expression,
      bodyColor: sticker.bodyColor,
      headCrop: options?.headCrop,
    });
  }

  if (showCaption) {
    drawCaption(ctx, sticker.caption, sticker.captionColor);
  }
}

export async function stickerToBlob(
  sticker: Sticker,
  size: number = WECHAT.stickerSize,
  options?: { caption?: boolean; headCrop?: boolean },
): Promise<Blob> {
  const canvas = makeCanvas(size);
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("无法创建画布");
  await paintSticker(ctx, sticker, options);
  return canvasToPng(canvas);
}

export function canvasToPng(canvas: HTMLCanvasElement): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error("导出 PNG 失败"))),
      "image/png",
    );
  });
}

export async function renderCover(pack: Pack): Promise<Blob> {
  const sticker =
    pack.stickers.find((s) => s.id === pack.coverStickerId) ?? pack.stickers[0];
  if (!sticker) throw new Error("没有可做封面的表情");
  return stickerToBlob(sticker, WECHAT.coverSize, { caption: false });
}

export async function renderIcon(pack: Pack): Promise<Blob> {
  const sticker =
    pack.stickers.find((s) => s.id === pack.coverStickerId) ?? pack.stickers[0];
  if (!sticker) throw new Error("没有可做图标的表情");
  return stickerToBlob(sticker, WECHAT.iconSize, {
    caption: false,
    headCrop: sticker.kind === "mascot",
  });
}

export async function renderBanner(pack: Pack): Promise<Blob> {
  const canvas = makeCanvas(WECHAT.bannerWidth, WECHAT.bannerHeight);
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("无法创建画布");
  const color = pack.stickers[0]?.bodyColor ?? "#F4C96A";
  drawBannerScene(ctx, color);
  return canvasToPng(canvas);
}

export function blobToUrl(blob: Blob): string {
  return URL.createObjectURL(blob);
}
