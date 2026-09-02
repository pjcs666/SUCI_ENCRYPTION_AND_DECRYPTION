import type { ChatLine, Pack } from "../types";

interface Props {
  pack: Pack;
  previews: Record<string, string>;
  chat: ChatLine[];
  assets: { cover?: string; icon?: string; banner?: string };
  ready: boolean;
  onSend: (stickerId: string) => void;
  onDemo: () => void;
  onClear: () => void;
}

export function ChatPreview({
  pack,
  previews,
  chat,
  assets,
  ready,
  onSend,
  onDemo,
  onClear,
}: Props) {
  return (
    <aside>
      <div className="phone">
        <div className="phone-notch">9:41</div>
        <div className="phone-screen">
          <div className="chat-bar">
            {pack.name || "表情工坊"}
            <small>微信对话预览</small>
          </div>
          <div className="chat-log">
            {chat.map((line) => (
              <div key={line.id} className={`msg ${line.from}`}>
                <div className="avatar">{line.from === "me" ? "我" : "友"}</div>
                {line.kind === "text" ? (
                  <div className="bubble">{line.text}</div>
                ) : (
                  <div className="bubble sticker">
                    {line.stickerId && previews[line.stickerId] ? (
                      <img src={previews[line.stickerId]} alt="" />
                    ) : (
                      <div className="bubble">表情</div>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
          <div className="chat-input">
            <span>点击表情发送到对话</span>
          </div>
        </div>
      </div>

      <div className="panel" style={{ marginTop: 12 }}>
        <div className="editor-head">
          <h2>预览与素材</h2>
          <span className={ready ? "stamp" : "stamp muted"}>
            {ready ? "可导出" : "待补齐"}
          </span>
        </div>
        <p className="hint">点左侧表情，会发到上面的微信对话里。</p>
        <div className="sticker-grid" style={{ gridTemplateColumns: "repeat(6, 1fr)" }}>
          {pack.stickers.map((s) => (
            <button
              key={s.id}
              type="button"
              className="sticker-cell"
              onClick={() => onSend(s.id)}
              title={s.meaning}
            >
              {previews[s.id] ? <img src={previews[s.id]} alt={s.meaning} /> : null}
            </button>
          ))}
        </div>
        <div className="row-actions">
          <button type="button" className="btn" onClick={onDemo}>
            演示对话
          </button>
          <button type="button" className="btn" onClick={onClear}>
            清空对话
          </button>
        </div>
        <div className="assets">
          <div className="asset">
            {assets.cover ? <img src={assets.cover} alt="封面" /> : null}
            封面 240×240
          </div>
          <div className="asset">
            {assets.icon ? <img src={assets.icon} alt="图标" /> : null}
            图标 50×50
          </div>
          <div className="asset wide">
            {assets.banner ? <img src={assets.banner} alt="横幅" /> : null}
            详情横幅 750×400
          </div>
        </div>
      </div>
    </aside>
  );
}
