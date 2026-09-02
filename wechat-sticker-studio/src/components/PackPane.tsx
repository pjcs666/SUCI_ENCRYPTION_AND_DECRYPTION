import type { Pack, SpecIssue, Sticker } from "../types";
import { charCount, visibleCharCount, WECHAT } from "../lib/specs";

interface Props {
  pack: Pack;
  selectedId: string | null;
  previews: Record<string, string>;
  issues: SpecIssue[];
  onMeta: (patch: Partial<Pick<Pack, "name" | "intro" | "copyright">>) => void;
  onSelect: (id: string) => void;
  onAddMascot: () => void;
  onAddPhoto: () => void;
  onRemove: (id: string) => void;
  onFill: () => void;
}

export function PackPane({
  pack,
  selectedId,
  previews,
  issues,
  onMeta,
  onSelect,
  onAddMascot,
  onAddPhoto,
  onRemove,
  onFill,
}: Props) {
  const nameCount = charCount(pack.name);
  const introCount = visibleCharCount(pack.intro);
  const copyCount = charCount(pack.copyright);

  return (
    <aside className="panel">
      <h2>专辑</h2>
      <div className="field">
        <label>
          表情名称
          <span className={nameCount > WECHAT.nameMax ? "counter bad" : ""}>
            {nameCount}/{WECHAT.nameMax}
          </span>
        </label>
        <input
          value={pack.name}
          maxLength={16}
          placeholder="例如：豆豆日常"
          onChange={(e) => onMeta({ name: e.target.value })}
        />
      </div>
      <div className="field">
        <label>
          表情介绍
          <span className={introCount > WECHAT.introMax ? "counter bad" : ""}>
            {introCount}/{WECHAT.introMax}
          </span>
        </label>
        <textarea
          value={pack.intro}
          placeholder="充分展现形象特点或聊天场景"
          onChange={(e) => onMeta({ intro: e.target.value })}
        />
      </div>
      <div className="field">
        <label>
          版权 / 作者
          <span className={copyCount > WECHAT.copyrightMax ? "counter bad" : ""}>
            {copyCount}/{WECHAT.copyrightMax}
          </span>
        </label>
        <input
          value={pack.copyright}
          maxLength={20}
          placeholder="设计师或工作室"
          onChange={(e) => onMeta({ copyright: e.target.value })}
        />
      </div>

      <div className="row-actions">
        <button type="button" className="btn" onClick={onAddMascot}>
          加豆豆
        </button>
        <button type="button" className="btn" onClick={onAddPhoto}>
          加图片
        </button>
        <button type="button" className="btn" onClick={onFill}>
          填满 16 张
        </button>
      </div>

      {pack.stickers.length === 0 ? (
        <div className="empty">还没有表情。先点「填满 16 张」生成豆豆，或上传自己的图。</div>
      ) : (
        <div className="sticker-grid">
          {pack.stickers.map((sticker: Sticker) => (
            <button
              key={sticker.id}
              type="button"
              className={[
                "sticker-cell",
                selectedId === sticker.id ? "selected" : "",
                pack.coverStickerId === sticker.id ? "cover" : "",
              ].join(" ")}
              onClick={() => onSelect(sticker.id)}
              onContextMenu={(e) => {
                e.preventDefault();
                onRemove(sticker.id);
              }}
              title={`${sticker.meaning}（右键删除）`}
            >
              {previews[sticker.id] ? (
                <img src={previews[sticker.id]} alt={sticker.meaning} />
              ) : null}
            </button>
          ))}
        </div>
      )}

      <p className="hint">左键编辑，右键删除。当前 {pack.stickers.length} 张。</p>

      <div className="specs">
        {issues.map((issue) => (
          <div key={issue.field + issue.message} className={`spec ${issue.level}`}>
            <b>{issue.level === "ok" ? "✓" : issue.level === "error" ? "!" : "i"}</b>
            <span>{issue.message}</span>
          </div>
        ))}
      </div>
    </aside>
  );
}
