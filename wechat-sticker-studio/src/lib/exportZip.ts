import JSZip from "jszip";
import type { Pack } from "../types";
import {
  renderBanner,
  renderCover,
  renderIcon,
  stickerToBlob,
  waitForFonts,
} from "./render";
import { padIndex, sanitizeFileName, validatePack, WECHAT } from "./specs";

export interface ExportResult {
  zip: Blob;
  fileName: string;
  stickerBytes: number[];
  coverBytes: number;
  iconBytes: number;
  bannerBytes: number;
}

function txtLine(label: string, value: string): string {
  return `${label}：${value}`;
}

function buildGuide(pack: Pack, sizes: ExportResult): string {
  const issues = validatePack(pack)
    .map((i) => `- [${i.level}] ${i.message}`)
    .join("\n");
  const meanings = pack.stickers
    .map((s, i) => `${padIndex(i)}  ${s.meaning || "（未填）"}  ${s.caption}`)
    .join("\n");

  return [
    "微信表情开放平台 投稿素材包",
    "================================",
    txtLine("表情名称", pack.name),
    txtLine("表情介绍", pack.intro),
    txtLine("版权信息", pack.copyright),
    "",
    "文件清单（均已按规范导出）",
    `- 表情图 01～${padIndex(pack.stickers.length - 1)}.png　${WECHAT.stickerSize}×${WECHAT.stickerSize}　PNG`,
    `- cover.png　封面　${WECHAT.coverSize}×${WECHAT.coverSize}　透明底`,
    `- icon.png　聊天面板图标　${WECHAT.iconSize}×${WECHAT.iconSize}　透明底`,
    `- banner.png　详情页横幅　${WECHAT.bannerWidth}×${WECHAT.bannerHeight}　不透明`,
    "",
    "体积",
    `- 表情图：${sizes.stickerBytes.map((b, i) => `${padIndex(i)} ${b}B`).join("，")}`,
    `- 封面 ${sizes.coverBytes}B / 图标 ${sizes.iconBytes}B / 横幅 ${sizes.bannerBytes}B`,
    "",
    "含义词",
    meanings,
    "",
    "规范自检",
    issues,
    "",
    "投稿地址",
    "https://sticker.weixin.qq.com/",
    "",
    "说明：本工具在浏览器本地生成素材，不会上传任何图片。",
    "请确认形象为原创或已获授权后再提交审核。",
  ].join("\n");
}

export async function exportPack(pack: Pack): Promise<ExportResult> {
  if (pack.stickers.length === 0) {
    throw new Error("还没有表情可以导出");
  }
  await waitForFonts();

  const zip = new JSZip();
  const folderName = sanitizeFileName(pack.name);
  const folder = zip.folder(folderName);
  if (!folder) throw new Error("无法创建压缩包");

  const stickerBytes: number[] = [];
  for (let i = 0; i < pack.stickers.length; i++) {
    const sticker = pack.stickers[i];
    const blob = await stickerToBlob(sticker);
    stickerBytes.push(blob.size);
    const meaning = sanitizeFileName(sticker.meaning || "表情");
    folder.file(`${padIndex(i)}_${meaning}.png`, blob);
  }

  const cover = await renderCover(pack);
  const icon = await renderIcon(pack);
  const banner = await renderBanner(pack);
  folder.file("cover.png", cover);
  folder.file("icon.png", icon);
  folder.file("banner.png", banner);

  const result: ExportResult = {
    zip: new Blob(),
    fileName: `${folderName}.zip`,
    stickerBytes,
    coverBytes: cover.size,
    iconBytes: icon.size,
    bannerBytes: banner.size,
  };
  folder.file("投稿说明.txt", buildGuide(pack, result));

  result.zip = await zip.generateAsync({ type: "blob" });
  return result;
}

export function downloadBlob(blob: Blob, fileName: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = fileName;
  a.rel = "noopener";
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1500);
}
