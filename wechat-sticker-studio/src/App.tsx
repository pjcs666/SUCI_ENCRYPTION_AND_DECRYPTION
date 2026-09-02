import { useEffect, useMemo, useState } from "react";
import { ChatPreview } from "./components/ChatPreview";
import { Editor } from "./components/Editor";
import { PackPane } from "./components/PackPane";
import { downloadBlob, exportPack } from "./lib/exportZip";
import { EXPRESSIONS } from "./lib/mascot";
import {
  renderBanner,
  renderCover,
  renderIcon,
  stickerToBlob,
  waitForFonts,
} from "./lib/render";
import { packIsReady, validatePack } from "./lib/specs";
import {
  defaultPack,
  loadPack,
  makeMascotSticker,
  makePhotoSticker,
  savePack,
  uid,
} from "./lib/storage";
import type { ChatLine, Pack, Sticker } from "./types";

const GREETING: ChatLine[] = [
  {
    id: "c0",
    from: "friend",
    kind: "text",
    text: "今晚还加班吗",
  },
];

function revokeAll(urls: Record<string, string>): void {
  for (const url of Object.values(urls)) URL.revokeObjectURL(url);
}

export function App() {
  const [pack, setPack] = useState<Pack>(() => loadPack() ?? defaultPack());
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [chat, setChat] = useState<ChatLine[]>(GREETING);
  const [previews, setPreviews] = useState<Record<string, string>>({});
  const [assets, setAssets] = useState<{
    cover?: string;
    icon?: string;
    banner?: string;
  }>({});
  const [exporting, setExporting] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  const selected =
    pack.stickers.find((s) => s.id === selectedId) ?? pack.stickers[0] ?? null;
  const issues = useMemo(() => validatePack(pack), [pack]);
  const ready = packIsReady(issues);

  useEffect(() => {
    savePack(pack);
  }, [pack]);

  useEffect(() => {
    let cancelled = false;
    const created: string[] = [];
    void (async () => {
      await waitForFonts();
      const next: Record<string, string> = {};
      for (const sticker of pack.stickers) {
        try {
          const blob = await stickerToBlob(sticker);
          const url = URL.createObjectURL(blob);
          created.push(url);
          next[sticker.id] = url;
        } catch {
          /* skip broken sticker */
        }
        if (cancelled) {
          created.forEach((u) => URL.revokeObjectURL(u));
          return;
        }
      }
      if (cancelled) {
        created.forEach((u) => URL.revokeObjectURL(u));
        return;
      }
      setPreviews((prev) => {
        revokeAll(prev);
        return next;
      });
    })();
    return () => {
      cancelled = true;
    };
  }, [pack.stickers]);

  useEffect(() => {
    if (pack.stickers.length === 0) {
      setAssets({});
      return;
    }
    let cancelled = false;
    const created: string[] = [];
    void (async () => {
      await waitForFonts();
      try {
        const [cover, icon, banner] = await Promise.all([
          renderCover(pack),
          renderIcon(pack),
          renderBanner(pack),
        ]);
        if (cancelled) return;
        const next = {
          cover: URL.createObjectURL(cover),
          icon: URL.createObjectURL(icon),
          banner: URL.createObjectURL(banner),
        };
        created.push(next.cover, next.icon, next.banner);
        setAssets((prev) => {
          revokeAll(prev);
          return next;
        });
      } catch {
        /* keep previous assets */
      }
    })();
    return () => {
      cancelled = true;
      created.forEach((u) => URL.revokeObjectURL(u));
    };
  }, [pack]);

  const updatePack = (recipe: (current: Pack) => Pack) => {
    setPack((current) => recipe(current));
  };

  const updateSticker = (id: string, patch: Partial<Sticker>) => {
    updatePack((current) => ({
      ...current,
      stickers: current.stickers.map((s) => (s.id === id ? { ...s, ...patch } : s)),
    }));
  };

  const addSticker = (sticker: Sticker) => {
    updatePack((current) => ({
      ...current,
      stickers: [...current.stickers, sticker].slice(0, 24),
      coverStickerId: current.coverStickerId ?? sticker.id,
    }));
    setSelectedId(sticker.id);
  };

  const removeSticker = (id: string) => {
    updatePack((current) => {
      const stickers = current.stickers.filter((s) => s.id !== id);
      return {
        ...current,
        stickers,
        coverStickerId:
          current.coverStickerId === id ? (stickers[0]?.id ?? null) : current.coverStickerId,
      };
    });
    setSelectedId((cur) => {
      if (cur !== id) return cur;
      const next = pack.stickers.find((s) => s.id !== id);
      return next?.id ?? null;
    });
  };

  const fillSixteen = () => {
    const color = pack.stickers[0]?.bodyColor ?? "#F4C96A";
    updatePack((current) => {
      const usedMeaning = new Set(current.stickers.map((s) => s.meaning));
      const merged = [...current.stickers];
      for (const exp of EXPRESSIONS) {
        if (merged.length >= 16) break;
        if (usedMeaning.has(exp.meaning)) continue;
        merged.push(makeMascotSticker(exp, color));
        usedMeaning.add(exp.meaning);
      }
      return {
        ...current,
        name: current.name || "豆豆日常",
        intro: current.intro || "圆滚滚的豆豆，陪你吃饭摸鱼加班说晚安。",
        copyright: current.copyright || "表情工坊",
        stickers: merged,
        coverStickerId: current.coverStickerId ?? merged[0]?.id ?? null,
      };
    });
  };

  const sendSticker = (stickerId: string) => {
    setChat((lines) => [
      ...lines,
      { id: uid("c"), from: "me", kind: "sticker", stickerId },
    ]);
  };

  const demoChat = () => {
    const pick = (meaning: string) =>
      pack.stickers.find((s) => s.meaning === meaning)?.id ?? pack.stickers[0]?.id;
    const slack = pick("摸鱼");
    const angry = pick("生气");
    const eat = pick("吃饭");
    const lines: ChatLine[] = [
      { id: uid("c"), from: "friend", kind: "text", text: "今晚还加班吗" },
    ];
    if (slack) lines.push({ id: uid("c"), from: "me", kind: "sticker", stickerId: slack });
    if (angry)
      lines.push({ id: uid("c"), from: "friend", kind: "sticker", stickerId: angry });
    lines.push({ id: uid("c"), from: "friend", kind: "text", text: "先吃饭？" });
    if (eat) lines.push({ id: uid("c"), from: "me", kind: "sticker", stickerId: eat });
    setChat(lines);
  };

  const handleExport = async () => {
    setExporting(true);
    setNotice(null);
    try {
      const result = await exportPack(pack);
      downloadBlob(result.zip, result.fileName);
      const over = result.stickerBytes.filter((b) => b > 500 * 1024).length;
      setNotice(
        `已下载 ${result.fileName}。封面 ${result.coverBytes}B · 图标 ${result.iconBytes}B · 横幅 ${result.bannerBytes}B${over ? ` · 有 ${over} 张超过 500KB` : " · 体积均符合规范"}`,
      );
    } catch (err) {
      setNotice(err instanceof Error ? err.message : "导出失败");
    } finally {
      setExporting(false);
    }
  };

  return (
    <div className="app">
      <header className="topbar">
        <div className="brand">
          <h1>表情工坊</h1>
          <p>按微信表情开放平台规范，在浏览器里做一套 8～24 张的静态表情包。</p>
        </div>
        <div className="top-actions">
          <button
            type="button"
            className="btn"
            onClick={() => {
              const next = defaultPack();
              setPack(next);
              setSelectedId(next.stickers[0]?.id ?? null);
              setChat(GREETING);
              setNotice("已恢复默认豆豆 16 张。");
            }}
          >
            重置豆豆包
          </button>
          <button
            type="button"
            className="btn btn-primary"
            disabled={exporting || pack.stickers.length === 0}
            onClick={() => void handleExport()}
          >
            {exporting ? "正在打包…" : "导出投稿 ZIP"}
          </button>
        </div>
      </header>

      <div className="workspace">
        <PackPane
          pack={pack}
          selectedId={selected?.id ?? null}
          previews={previews}
          issues={issues}
          onMeta={(patch) => updatePack((c) => ({ ...c, ...patch }))}
          onSelect={setSelectedId}
          onAddMascot={() => {
            const used = new Set(pack.stickers.map((s) => s.expression));
            const exp = EXPRESSIONS.find((e) => !used.has(e.id)) ?? EXPRESSIONS[0];
            addSticker(makeMascotSticker(exp, pack.stickers[0]?.bodyColor));
          }}
          onAddPhoto={() => addSticker(makePhotoSticker())}
          onRemove={removeSticker}
          onFill={fillSixteen}
        />
        <Editor
          sticker={selected}
          isCover={!!selected && pack.coverStickerId === selected.id}
          reservedMeanings={pack.stickers
            .filter((s) => s.id !== selected?.id)
            .map((s) => s.meaning)}
          onChange={(patch) => selected && updateSticker(selected.id, patch)}
          onCover={() =>
            selected && updatePack((c) => ({ ...c, coverStickerId: selected.id }))
          }
          onDuplicate={() => {
            if (!selected) return;
            addSticker({ ...selected, id: uid(), meaning: `${selected.meaning}`.slice(0, 4) });
          }}
          onRemove={() => selected && removeSticker(selected.id)}
        />
        <ChatPreview
          pack={pack}
          previews={previews}
          chat={chat}
          assets={assets}
          ready={ready}
          onSend={sendSticker}
          onDemo={demoChat}
          onClear={() => setChat(GREETING)}
        />
      </div>
      {notice ? <div className="notice">{notice}</div> : null}
    </div>
  );
}
