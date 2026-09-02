import { useEffect, useRef } from "react";
import type { Sticker } from "../types";
import { BODY_PRESETS, EXPRESSIONS } from "../lib/mascot";
import { paintSticker, waitForFonts } from "../lib/render";

interface Props {
  sticker: Sticker | null;
  isCover: boolean;
  reservedMeanings: string[];
  onChange: (patch: Partial<Sticker>) => void;
  onCover: () => void;
  onDuplicate: () => void;
  onRemove: () => void;
}

export function Editor({
  sticker,
  isCover,
  reservedMeanings,
  onChange,
  onCover,
  onDuplicate,
  onRemove,
}: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const drag = useRef<{ x: number; y: number; px: number; py: number } | null>(
    null,
  );
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !sticker) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    let cancelled = false;
    void (async () => {
      await waitForFonts();
      if (cancelled) return;
      await paintSticker(ctx, sticker);
    })();
    return () => {
      cancelled = true;
    };
  }, [sticker]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const onWheel = (event: WheelEvent) => {
      if (!sticker || sticker.kind !== "photo") return;
      event.preventDefault();
      const next = Math.min(
        3,
        Math.max(0.3, sticker.photoScale + (event.deltaY > 0 ? -0.08 : 0.08)),
      );
      onChange({ photoScale: next });
    };
    canvas.addEventListener("wheel", onWheel, { passive: false });
    return () => canvas.removeEventListener("wheel", onWheel);
  }, [sticker, onChange]);

  if (!sticker) {
    return (
      <section className="panel">
        <h2>画板</h2>
        <div className="empty">从左侧选一张表情开始画。</div>
      </section>
    );
  }

  return (
    <section className="panel">
      <div className="editor-head">
        <h2>画板 240×240</h2>
        <div className="row-actions">
          <button type="button" className="btn" onClick={onCover}>
            {isCover ? "当前封面" : "设为封面"}
          </button>
          <button type="button" className="btn" onClick={onDuplicate}>
            复制
          </button>
          <button type="button" className="btn btn-danger" onClick={onRemove}>
            删除
          </button>
        </div>
      </div>

      <div className="stage-wrap">
        <div className="stage">
          <canvas
            ref={canvasRef}
            width={480}
            height={480}
            onPointerDown={(e) => {
              if (sticker.kind !== "photo") return;
              drag.current = {
                x: e.clientX,
                y: e.clientY,
                px: sticker.photoX,
                py: sticker.photoY,
              };
              e.currentTarget.setPointerCapture(e.pointerId);
            }}
            onPointerMove={(e) => {
              if (!drag.current || sticker.kind !== "photo") return;
              const rect = e.currentTarget.getBoundingClientRect();
              const dx = (e.clientX - drag.current.x) / rect.width;
              const dy = (e.clientY - drag.current.y) / rect.height;
              onChange({
                photoX: drag.current.px + dx,
                photoY: drag.current.py + dy,
              });
            }}
            onPointerUp={() => {
              drag.current = null;
            }}
          />
        </div>
      </div>

      <div className="tools">
        <div className="seg">
          <button
            type="button"
            className={sticker.kind === "mascot" ? "on" : ""}
            onClick={() => onChange({ kind: "mascot" })}
          >
            豆豆形象
          </button>
          <button
            type="button"
            className={sticker.kind === "photo" ? "on" : ""}
            onClick={() => onChange({ kind: "photo" })}
          >
            上传图片
          </button>
        </div>

        {sticker.kind === "mascot" ? (
          <>
            <p className="hint">表情</p>
            <div className="expr-grid">
              {EXPRESSIONS.map((exp) => (
                <button
                  key={exp.id}
                  type="button"
                  className={`chip ${sticker.expression === exp.id ? "on" : ""}`}
                  onClick={() => {
                    const prev = EXPRESSIONS.find((e) => e.id === sticker.expression);
                    const meaningTaken = reservedMeanings.includes(exp.meaning);
                    onChange({
                      expression: exp.id,
                      meaning:
                        meaningTaken ||
                        (sticker.meaning && sticker.meaning !== prev?.meaning)
                          ? sticker.meaning
                          : exp.meaning,
                      caption:
                        !sticker.caption || sticker.caption === prev?.caption
                          ? exp.caption
                          : sticker.caption,
                    });
                  }}
                >
                  {exp.meaning}
                </button>
              ))}
            </div>
            <p className="hint">配色</p>
            <div className="color-grid">
              {BODY_PRESETS.map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  className={`swatch ${sticker.bodyColor === preset.color ? "on" : ""}`}
                  style={{ background: preset.color }}
                  title={preset.label}
                  onClick={() => onChange({ bodyColor: preset.color })}
                />
              ))}
            </div>
          </>
        ) : (
          <div className="row-actions">
            <button
              type="button"
              className="btn"
              onClick={() => fileRef.current?.click()}
            >
              选择图片
            </button>
            <button
              type="button"
              className="btn"
              onClick={() => onChange({ photoScale: 1, photoX: 0, photoY: 0 })}
            >
              复位
            </button>
            <p className="hint">拖动移动，滚轮缩放。透明 PNG 最适合做表情。</p>
            <input
              ref={fileRef}
              type="file"
              accept="image/png,image/jpeg,image/gif,image/webp"
              hidden
              onChange={(e) => {
                const file = e.target.files?.[0];
                e.target.value = "";
                if (!file) return;
                const reader = new FileReader();
                reader.onload = () => {
                  onChange({
                    photoDataUrl: String(reader.result),
                    kind: "photo",
                  });
                };
                reader.readAsDataURL(file);
              }}
            />
          </div>
        )}

        <div className="field">
          <label>
            含义词
            <span>{Array.from(sticker.meaning).length}/4</span>
          </label>
          <input
            value={sticker.meaning}
            maxLength={8}
            onChange={(e) => onChange({ meaning: e.target.value })}
          />
        </div>
        <label className="check">
          <input
            type="checkbox"
            checked={sticker.showCaption}
            onChange={(e) => onChange({ showCaption: e.target.checked })}
          />
          画面上显示文案（投稿封面/图标会自动去掉文字）
        </label>
        {sticker.showCaption ? (
          <div className="field">
            <label>文案</label>
            <input
              value={sticker.caption}
              maxLength={12}
              onChange={(e) => onChange({ caption: e.target.value })}
            />
          </div>
        ) : null}
      </div>
    </section>
  );
}
