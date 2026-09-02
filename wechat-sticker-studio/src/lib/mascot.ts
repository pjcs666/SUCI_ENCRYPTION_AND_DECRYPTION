import type { ExpressionId } from "../types";

export const BODY_PRESETS = [
  { id: "custard", label: "奶黄", color: "#F4C96A" },
  { id: "matcha", label: "抹茶", color: "#9ECC7A" },
  { id: "taro", label: "芋泥", color: "#C7B0E3" },
  { id: "milk-tea", label: "奶茶", color: "#D4A574" },
  { id: "sky", label: "天空", color: "#8EC4E4" },
  { id: "peach", label: "蜜桃", color: "#F3B3AA" },
] as const;

export const EXPRESSIONS: {
  id: ExpressionId;
  label: string;
  meaning: string;
  caption: string;
}[] = [
  { id: "hello", label: "招手", meaning: "你好", caption: "你好呀" },
  { id: "laugh", label: "大笑", meaning: "哈哈", caption: "哈哈哈" },
  { id: "ok", label: "OK", meaning: "好的", caption: "好的！" },
  { id: "busy", label: "忙碌", meaning: "在忙", caption: "在忙啦" },
  { id: "cry", label: "哭哭", meaning: "哭了", caption: "呜呜呜" },
  { id: "angry", label: "生气", meaning: "生气", caption: "哼！" },
  { id: "love", label: "比心", meaning: "爱你", caption: "爱你哟" },
  { id: "sleep", label: "睡觉", meaning: "晚安", caption: "晚安" },
  { id: "question", label: "疑问", meaning: "嗯", caption: "嗯？" },
  { id: "shy", label: "害羞", meaning: "害羞", caption: "羞羞" },
  { id: "cheer", label: "加油", meaning: "加油", caption: "加油！" },
  { id: "speechless", label: "无语", meaning: "无语", caption: "无语" },
  { id: "thanks", label: "鞠躬", meaning: "谢谢", caption: "谢谢" },
  { id: "slack", label: "摸鱼", meaning: "摸鱼", caption: "摸鱼中" },
  { id: "eat", label: "吃饭", meaning: "吃饭", caption: "吃饭饭" },
  { id: "nod", label: "点头", meaning: "收到", caption: "收到" },
];

function hexToRgb(hex: string): [number, number, number] {
  const h = hex.replace("#", "");
  const n = parseInt(h.length === 3 ? h.split("").map((c) => c + c).join("") : h, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function rgbToHex(r: number, g: number, b: number): string {
  const c = (n: number) =>
    Math.max(0, Math.min(255, Math.round(n)))
      .toString(16)
      .padStart(2, "0");
  return `#${c(r)}${c(g)}${c(b)}`;
}

export function mix(a: string, b: string, t: number): string {
  const [ar, ag, ab] = hexToRgb(a);
  const [br, bg, bb] = hexToRgb(b);
  return rgbToHex(ar + (br - ar) * t, ag + (bg - ag) * t, ab + (bb - ab) * t);
}

function lighten(hex: string, t = 0.28): string {
  return mix(hex, "#ffffff", t);
}

function darken(hex: string, t = 0.22): string {
  return mix(hex, "#2a1c12", t);
}

const INK = "#2A1E14";

type Face = {
  eyes: "open" | "happy" | "closed" | "angry" | "wink" | "dot" | "dead";
  mouth: "smile" | "laugh" | "sad" | "flat" | "open" | "angry" | "tiny" | "o";
  blush: number;
  pose: "idle" | "wave" | "bow" | "lie" | "cheer" | "sleep";
};

const FACES: Record<ExpressionId, Face> = {
  hello: { eyes: "open", mouth: "smile", blush: 0.55, pose: "wave" },
  laugh: { eyes: "happy", mouth: "laugh", blush: 0.7, pose: "idle" },
  ok: { eyes: "wink", mouth: "smile", blush: 0.4, pose: "idle" },
  busy: { eyes: "dot", mouth: "flat", blush: 0.2, pose: "idle" },
  cry: { eyes: "closed", mouth: "sad", blush: 0.15, pose: "idle" },
  angry: { eyes: "angry", mouth: "angry", blush: 0.85, pose: "idle" },
  love: { eyes: "happy", mouth: "o", blush: 0.9, pose: "idle" },
  sleep: { eyes: "closed", mouth: "tiny", blush: 0.3, pose: "sleep" },
  question: { eyes: "open", mouth: "o", blush: 0.2, pose: "idle" },
  shy: { eyes: "happy", mouth: "tiny", blush: 1, pose: "idle" },
  cheer: { eyes: "happy", mouth: "laugh", blush: 0.5, pose: "cheer" },
  speechless: { eyes: "dead", mouth: "flat", blush: 0, pose: "idle" },
  thanks: { eyes: "closed", mouth: "smile", blush: 0.45, pose: "bow" },
  slack: { eyes: "closed", mouth: "tiny", blush: 0.25, pose: "lie" },
  eat: { eyes: "happy", mouth: "open", blush: 0.4, pose: "idle" },
  nod: { eyes: "open", mouth: "smile", blush: 0.45, pose: "idle" },
};

function ellipse(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  rx: number,
  ry: number,
): void {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
}

function fillStroke(ctx: CanvasRenderingContext2D): void {
  ctx.fill();
  ctx.stroke();
}

function drawEar(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  tilt: number,
  body: string,
): void {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(tilt);
  ctx.lineJoin = "round";
  ctx.beginPath();
  ctx.moveTo(-18, 18);
  ctx.quadraticCurveTo(-6, -44, 0, -52);
  ctx.quadraticCurveTo(8, -44, 20, 18);
  ctx.closePath();
  ctx.fillStyle = body;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 7;
  fillStroke(ctx);
  ctx.beginPath();
  ctx.moveTo(-7, 10);
  ctx.quadraticCurveTo(0, -28, 8, 10);
  ctx.closePath();
  ctx.fillStyle = mix(body, "#F7A394", 0.55);
  ctx.fill();
  ctx.restore();
}

function drawPaw(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  rot: number,
  body: string,
  size = 1,
): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.scale(size, size);
  ellipse(ctx, 0, 0, 26, 20);
  ctx.fillStyle = body;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 6;
  fillStroke(ctx);
  ctx.fillStyle = mix(body, "#ffffff", 0.35);
  ellipse(ctx, 0, 2, 12, 9);
  ctx.fill();
  ctx.restore();
}

function drawEyes(
  ctx: CanvasRenderingContext2D,
  style: Face["eyes"],
  ox: number,
  oy: number,
): void {
  const left = -36 + ox;
  const right = 36 + ox;
  const y = oy;
  ctx.fillStyle = INK;
  ctx.strokeStyle = INK;
  ctx.lineCap = "round";

  const open = (x: number) => {
    ellipse(ctx, x, y, 9.5, 12);
    ctx.fill();
    ctx.fillStyle = "#fff";
    ellipse(ctx, x - 3, y - 4, 3.2, 4);
    ctx.fill();
    ctx.fillStyle = INK;
  };

  if (style === "open") {
    open(left);
    open(right);
    return;
  }
  if (style === "wink") {
    open(left);
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(right, y + 2, 12, Math.PI * 1.1, Math.PI * 1.9);
    ctx.stroke();
    return;
  }
  if (style === "happy") {
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(left, y + 4, 12, Math.PI * 1.12, Math.PI * 1.88);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(right, y + 4, 12, Math.PI * 1.12, Math.PI * 1.88);
    ctx.stroke();
    return;
  }
  if (style === "closed") {
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(left - 12, y);
    ctx.quadraticCurveTo(left, y + 6, left + 12, y);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(right - 12, y);
    ctx.quadraticCurveTo(right, y + 6, right + 12, y);
    ctx.stroke();
    return;
  }
  if (style === "angry") {
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(left - 14, y - 8);
    ctx.lineTo(left + 12, y - 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(right + 14, y - 8);
    ctx.lineTo(right - 12, y - 2);
    ctx.stroke();
    open(left);
    open(right);
    return;
  }
  if (style === "dot") {
    ellipse(ctx, left, y, 7, 8);
    ctx.fill();
    ellipse(ctx, right, y, 7, 8);
    ctx.fill();
    return;
  }
  ctx.lineWidth = 5;
  for (const x of [left, right]) {
    ctx.beginPath();
    ctx.moveTo(x - 8, y - 8);
    ctx.lineTo(x + 8, y + 8);
    ctx.moveTo(x + 8, y - 8);
    ctx.lineTo(x - 8, y + 8);
    ctx.stroke();
  }
}

function drawMouth(
  ctx: CanvasRenderingContext2D,
  style: Face["mouth"],
  ox: number,
  oy: number,
): void {
  ctx.strokeStyle = INK;
  ctx.fillStyle = INK;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  const x = ox;
  const y = oy + 38;

  if (style === "smile") {
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(x, y - 8, 22, 0.2, Math.PI - 0.2);
    ctx.stroke();
    return;
  }
  if (style === "laugh") {
    ctx.beginPath();
    ctx.moveTo(x - 28, y - 6);
    ctx.quadraticCurveTo(x, y + 32, x + 28, y - 6);
    ctx.closePath();
    ctx.fillStyle = "#6B2A28";
    ctx.strokeStyle = INK;
    ctx.lineWidth = 5;
    fillStroke(ctx);
    ctx.beginPath();
    ctx.moveTo(x - 16, y + 2);
    ctx.quadraticCurveTo(x, y + 16, x + 16, y + 2);
    ctx.fillStyle = "#E88990";
    ctx.fill();
    return;
  }
  if (style === "sad") {
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(x, y + 18, 18, Math.PI + 0.3, -0.3);
    ctx.stroke();
    return;
  }
  if (style === "flat") {
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(x - 16, y);
    ctx.lineTo(x + 16, y);
    ctx.stroke();
    return;
  }
  if (style === "angry") {
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(x - 18, y + 6);
    ctx.quadraticCurveTo(x, y - 10, x + 18, y + 6);
    ctx.stroke();
    return;
  }
  if (style === "tiny") {
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(x, y - 2, 8, 0.15, Math.PI - 0.15);
    ctx.stroke();
    return;
  }
  if (style === "o") {
    ellipse(ctx, x, y + 2, 10, 12);
    ctx.fillStyle = "#6B2A28";
    ctx.strokeStyle = INK;
    ctx.lineWidth = 5;
    fillStroke(ctx);
    return;
  }
  ellipse(ctx, x, y + 4, 16, 14);
  ctx.fillStyle = "#6B2A28";
  ctx.strokeStyle = INK;
  ctx.lineWidth = 5;
  fillStroke(ctx);
}

function drawHeart(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  s: number,
  color: string,
): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.beginPath();
  ctx.moveTo(0, 12);
  ctx.bezierCurveTo(-18, 0, -14, -16, 0, -8);
  ctx.bezierCurveTo(14, -16, 18, 0, 0, 12);
  ctx.fillStyle = color;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3 / s;
  fillStroke(ctx);
  ctx.restore();
}

function drawExtras(
  ctx: CanvasRenderingContext2D,
  id: ExpressionId,
  ox: number,
  oy: number,
  body: string,
): void {
  if (id === "cry") {
    ctx.fillStyle = "#7EC8E8";
    ctx.strokeStyle = INK;
    ctx.lineWidth = 4;
    for (const dx of [-36, 36]) {
      ctx.beginPath();
      ctx.moveTo(ox + dx, oy + 12);
      ctx.quadraticCurveTo(ox + dx + (dx < 0 ? -8 : 8), oy + 36, ox + dx, oy + 58);
      ctx.quadraticCurveTo(ox + dx + (dx < 0 ? 10 : -10), oy + 36, ox + dx, oy + 12);
      fillStroke(ctx);
    }
  }
  if (id === "love") {
    drawHeart(ctx, ox - 92, oy - 28, 1.1, "#F07167");
    drawHeart(ctx, ox + 96, oy - 8, 0.85, "#F7A399");
  }
  if (id === "sleep") {
    ctx.fillStyle = INK;
    ctx.font = "700 28px 'Noto Sans SC', sans-serif";
    ctx.fillText("z", ox + 78, oy - 36);
    ctx.font = "700 36px 'Noto Sans SC', sans-serif";
    ctx.fillText("z", ox + 100, oy - 64);
    ctx.font = "700 22px 'Noto Sans SC', sans-serif";
    ctx.fillText("z", ox + 86, oy - 88);
  }
  if (id === "question") {
    ctx.fillStyle = INK;
    ctx.font = "700 64px 'Noto Serif SC', serif";
    ctx.fillText("?", ox + 78, oy - 20);
  }
  if (id === "angry") {
    ctx.strokeStyle = INK;
    ctx.lineWidth = 5;
    ctx.lineCap = "round";
    for (const [x, y] of [
      [ox + 70, oy - 70],
      [ox + 88, oy - 50],
      [ox - 78, oy - 66],
    ]) {
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + 10, y - 16);
      ctx.stroke();
    }
  }
  if (id === "busy") {
    ctx.save();
    ctx.translate(ox + 8, oy + 78);
    ctx.fillStyle = "#4A3B32";
    ctx.strokeStyle = INK;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.roundRect(-46, 0, 92, 52, 8);
    fillStroke(ctx);
    ctx.fillStyle = "#CDE8F4";
    ctx.beginPath();
    ctx.roundRect(-38, 8, 76, 36, 4);
    ctx.fill();
    ctx.fillStyle = body;
    ctx.beginPath();
    ctx.roundRect(-22, 52, 44, 8, 3);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(ox + 70, oy - 8, 10, Math.PI * 0.15, Math.PI * 1.2);
    ctx.stroke();
    ctx.beginPath();
    ellipse(ctx, ox + 82, oy + 8, 3, 3);
    ctx.fillStyle = INK;
    ctx.fill();
  }
  if (id === "eat") {
    ctx.save();
    ctx.translate(ox + 70, oy + 58);
    ctx.rotate(0.35);
    ellipse(ctx, 0, 0, 28, 24);
    ctx.fillStyle = "#F7E2B5";
    ctx.strokeStyle = INK;
    ctx.lineWidth = 5;
    fillStroke(ctx);
    ctx.beginPath();
    ctx.arc(0, -2, 18, Math.PI, 0);
    ctx.fillStyle = "#E8C98A";
    ctx.fill();
    ctx.restore();
  }
  if (id === "slack") {
    ctx.save();
    ctx.translate(ox + 100, oy + 70);
    ctx.rotate(-0.4);
    ctx.fillStyle = "#6DB5C9";
    ctx.strokeStyle = INK;
    ctx.lineWidth = 5;
    ellipse(ctx, 0, 0, 22, 12);
    fillStroke(ctx);
    ctx.beginPath();
    ctx.moveTo(20, 0);
    ctx.lineTo(34, -10);
    ctx.lineTo(34, 10);
    ctx.closePath();
    ctx.fillStyle = "#E07A5F";
    fillStroke(ctx);
    ellipse(ctx, -10, -3, 3, 3);
    ctx.fillStyle = INK;
    ctx.fill();
    ctx.restore();
  }
  if (id === "cheer") {
    ctx.fillStyle = "#F4C24B";
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3;
    for (const [x, y, r] of [
      [ox - 100, oy - 40, 7],
      [ox + 108, oy - 70, 5],
      [ox - 80, oy - 88, 4],
    ]) {
      ctx.beginPath();
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        const rr = i % 2 === 0 ? r : r / 2.4;
        const px = x + Math.cos(a) * rr;
        const py = y + Math.sin(a) * rr;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      fillStroke(ctx);
    }
  }
}

function drawBody(
  ctx: CanvasRenderingContext2D,
  body: string,
  face: Face,
  ox: number,
  oy: number,
): void {
  const belly = lighten(body, 0.42);
  const shade = darken(body, 0.08);

  drawEar(ctx, ox - 62, oy - 78, -0.45, body);
  drawEar(ctx, ox + 62, oy - 78, 0.45, body);

  const grad = ctx.createRadialGradient(ox - 30, oy - 40, 16, ox, oy + 10, 150);
  grad.addColorStop(0, belly);
  grad.addColorStop(0.55, body);
  grad.addColorStop(1, shade);

  ellipse(ctx, ox, oy + 8, 128, 118);
  ctx.fillStyle = grad;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 8;
  fillStroke(ctx);

  ellipse(ctx, ox, oy + 38, 78, 58);
  ctx.fillStyle = mix(belly, "#fff", 0.18);
  ctx.fill();

  if (face.blush > 0) {
    ctx.fillStyle = `rgba(242, 139, 122, ${0.28 + face.blush * 0.35})`;
    ellipse(ctx, ox - 58, oy + 18, 18, 12);
    ctx.fill();
    ellipse(ctx, ox + 58, oy + 18, 18, 12);
    ctx.fill();
  }

  drawEyes(ctx, face.eyes, ox, oy - 8);
  drawMouth(ctx, face.mouth, ox, oy - 8);

  if (face.pose === "wave") {
    drawPaw(ctx, ox - 108, oy + 48, -0.4, body);
    drawPaw(ctx, ox + 92, oy - 28, 0.8, body, 1.05);
  } else if (face.pose === "cheer") {
    drawPaw(ctx, ox - 96, oy - 20, -0.9, body);
    drawPaw(ctx, ox + 96, oy - 20, 0.9, body);
  } else if (face.pose === "bow") {
    drawPaw(ctx, ox - 70, oy + 92, 0.2, body, 0.9);
    drawPaw(ctx, ox + 70, oy + 92, -0.2, body, 0.9);
  } else if (face.pose === "lie" || face.pose === "sleep") {
    drawPaw(ctx, ox - 90, oy + 70, 0.5, body, 0.95);
    drawPaw(ctx, ox + 100, oy + 50, -0.2, body, 0.95);
  } else {
    drawPaw(ctx, ox - 86, oy + 88, 0.15, body, 0.92);
    drawPaw(ctx, ox + 90, oy + 86, -0.1, body, 0.92);
  }
}

export interface MascotDrawOpts {
  expression: ExpressionId;
  bodyColor: string;
  /** Extra scale around the 480-space character. */
  zoom?: number;
  offsetX?: number;
  offsetY?: number;
  /** Head-focused crop for the 50×50 chat icon. */
  headCrop?: boolean;
}

/**
 * Draw 豆豆 in a 480×480 local space, scaled to the current canvas.
 */
export function drawMascot(
  ctx: CanvasRenderingContext2D,
  opts: MascotDrawOpts,
): void {
  const { expression, bodyColor } = opts;
  const face = FACES[expression];
  const w = ctx.canvas.width;
  const h = ctx.canvas.height;
  ctx.save();
  ctx.scale(w / 480, h / 480);
  ctx.translate(240 + (opts.offsetX ?? 0), 250 + (opts.offsetY ?? 0));
  if (opts.headCrop) {
    ctx.translate(0, 36);
    ctx.scale(1.55, 1.55);
    ctx.translate(0, -28);
  }
  ctx.scale(opts.zoom ?? 1.06, opts.zoom ?? 1.06);

  if (face.pose === "bow") {
    ctx.rotate(0.18);
    ctx.translate(0, 18);
  } else if (face.pose === "lie") {
    ctx.rotate(1.15);
    ctx.translate(10, 8);
  } else if (face.pose === "sleep") {
    ctx.rotate(1.05);
    ctx.translate(4, 16);
  } else if (expression === "nod") {
    ctx.rotate(-0.08);
  } else if (expression === "shy") {
    ctx.rotate(0.12);
    ctx.translate(8, 6);
  }

  drawBody(ctx, bodyColor, face, 0, 0);
  drawExtras(ctx, expression, 0, 0, bodyColor);
  ctx.restore();
}

export function drawCaption(
  ctx: CanvasRenderingContext2D,
  text: string,
  color: string,
): void {
  if (!text.trim()) return;
  const w = ctx.canvas.width;
  const h = ctx.canvas.height;
  ctx.save();
  ctx.scale(w / 240, h / 240);
  ctx.font = "700 32px 'ZCOOL KuaiLe', 'Noto Sans SC', sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.lineJoin = "round";
  ctx.miterLimit = 2;
  ctx.lineWidth = 8;
  ctx.strokeStyle = INK;
  ctx.fillStyle = color || "#FFFDF7";
  const x = 120;
  const y = 214;
  ctx.strokeText(text, x, y);
  ctx.fillText(text, x, y);
  ctx.restore();
}

export function drawBannerScene(
  ctx: CanvasRenderingContext2D,
  bodyColor: string,
): void {
  const w = ctx.canvas.width;
  const h = ctx.canvas.height;
  ctx.save();
  const bg = ctx.createLinearGradient(0, 0, w, h);
  bg.addColorStop(0, "#E07A5F");
  bg.addColorStop(0.45, mix(bodyColor, "#E07A5F", 0.35));
  bg.addColorStop(1, "#3D8B6E");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  ctx.fillStyle = "rgba(42, 30, 20, 0.18)";
  ctx.beginPath();
  ctx.ellipse(w * 0.5, h * 0.92, w * 0.48, h * 0.18, 0, 0, Math.PI * 2);
  ctx.fill();

  const poses: { exp: ExpressionId; x: number; y: number; s: number }[] = [
    { exp: "laugh", x: 0.22, y: 0.58, s: 0.42 },
    { exp: "hello", x: 0.5, y: 0.5, s: 0.52 },
    { exp: "love", x: 0.78, y: 0.6, s: 0.4 },
  ];

  for (const p of poses) {
    ctx.save();
    ctx.translate(w * p.x - 240 * p.s, h * p.y - 250 * p.s);
    ctx.scale(p.s, p.s);
    const scratch = document.createElement("canvas");
    scratch.width = 480;
    scratch.height = 480;
    const sctx = scratch.getContext("2d");
    if (sctx) {
      drawMascot(sctx, { expression: p.exp, bodyColor });
      ctx.drawImage(scratch, 0, 0);
    }
    ctx.restore();
  }
  ctx.restore();
}
