import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from 'react';
import { Redo2, RotateCcw, Undo2 } from 'lucide-react';
import { soundFX } from '../utils/soundManager';
import { startPointerDrag } from '../utils/pointerDrag';
import { clearSlotDraft, loadSlotDraft, saveSlotDraft } from '../utils/missionDraftStore';

/**
 * 積木拼裝介面：取代下拉選單。
 * <BlockSlot> 的寫法與 <select> 相同（value / onChange / <option> 子元素），
 * 選項會自動變成下方「積木盒」裡可以拖曳或點選的積木。
 */
interface SlotOption {
  value: string;
  label: string;
}

interface SlotEntry {
  id: string;
  options: SlotOption[];
  signature: string;
  value: string;
  pick: (value: string) => void;
}

interface BlockKitContextValue {
  slots: Map<string, SlotEntry>;
  activeId: string | null;
  setActiveId: (id: string | null) => void;
  refresh: () => void;
  /** 所有積木變動都走這裡，才能復原；一次可以改多格（例如互換） */
  apply: (changes: SlotChange[]) => void;
  undo: () => void;
  redo: () => void;
  clearAll: () => void;
  canUndo: boolean;
  canRedo: boolean;
  canClear: boolean;
  restoredNotice: boolean;
}

interface SlotChange {
  id: string;
  value: string;
}

const BlockKitContext = createContext<BlockKitContextValue | null>(null);

const TRAY_TONES = [
  { chip: 'bg-[#2f7de1] border-[#1b559f]', dot: '#2f7de1' },
  { chip: 'bg-[#c2540a] border-[#7c3305]', dot: '#c2540a' },
  { chip: 'bg-[#22863a] border-[#145523]', dot: '#22863a' },
  { chip: 'bg-[#8a46c9] border-[#572782]', dot: '#8a46c9' },
  { chip: 'bg-[#c2335c] border-[#7e1b38]', dot: '#c2335c' },
  { chip: 'bg-[#0f7b86] border-[#084b52]', dot: '#0f7b86' },
];

function textOf(node: React.ReactNode): string {
  if (node === null || node === undefined || typeof node === 'boolean') return '';
  if (typeof node === 'string' || typeof node === 'number') return String(node);
  if (Array.isArray(node)) return node.map(textOf).join('');
  if (React.isValidElement<{ children?: React.ReactNode }>(node)) return textOf(node.props.children);
  return '';
}

function readOptions(children: React.ReactNode): { placeholder: string; options: SlotOption[] } {
  let placeholder = '拖曳積木到這裡';
  const options: SlotOption[] = [];
  React.Children.toArray(children).forEach((child) => {
    if (!React.isValidElement<{ value?: string | number; children?: React.ReactNode }>(child)) return;
    const value = String(child.props.value ?? '');
    const label = textOf(child.props.children).trim();
    if (value === '') placeholder = label.replace(/^-+\s*|\s*-+$/g, '');
    else options.push({ value, label });
  });
  return { placeholder, options };
}

function sortByPage(entries: SlotEntry[]): SlotEntry[] {
  return [...entries].sort((a, b) => {
    const ea = document.querySelector(`[data-slot-id="${a.id}"]`);
    const eb = document.querySelector(`[data-slot-id="${b.id}"]`);
    if (!ea || !eb) return 0;
    return ea.compareDocumentPosition(eb) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1;
  });
}

/** 每個積木盒固定用同一種洗牌結果，避免正確答案永遠排在同一個位置 */
function stableShuffle(options: SlotOption[], seed: string): SlotOption[] {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) h = Math.imul(h ^ seed.charCodeAt(i), 16777619);
  const arr = [...options];
  if (arr.every((o) => /^-?\d+(\.\d+)?$/.test(o.label))) return arr;
  for (let i = arr.length - 1; i > 0; i--) {
    h = Math.imul(h ^ (h >>> 13), 1597334677);
    const j = (h >>> 0) % (i + 1);
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

/** 目前謎題裡還沒放積木的空格數；用來區分「還沒作答」與「答錯」 */
export function countEmptySlots(): number {
  return document.querySelectorAll('.puzzle-readable .block-slot-empty').length;
}

export const BlockKitProvider: React.FC<{
  storageKey?: string;
  children: React.ReactNode;
}> = ({ storageKey, children }) => {
  const slotsRef = useRef<Map<string, SlotEntry>>(new Map());
  const [activeId, setActiveId] = useState<string | null>(null);
  const [version, setVersion] = useState(0);
  const [restoredNotice, setRestoredNotice] = useState(false);
  const refresh = useCallback(() => setVersion((v) => v + 1), []);
  const pastRef = useRef<SlotChange[][]>([]);
  const futureRef = useRef<SlotChange[][]>([]);
  const restoredForKeyRef = useRef<string | null>(null);
  const saveTimerRef = useRef<number | null>(null);

  const scheduleDraftSave = useCallback(() => {
    if (!storageKey) return;
    if (saveTimerRef.current) window.clearTimeout(saveTimerRef.current);
    saveTimerRef.current = window.setTimeout(() => {
      const entries = sortByPage(Array.from(slotsRef.current.values()));
      if (entries.length === 0) return;
      const values = entries.map((e) => e.value);
      const signatures = entries.map((e) => e.signature);
      if (values.every((v) => v === '')) {
        clearSlotDraft(storageKey);
      } else {
        saveSlotDraft(storageKey, values, signatures);
      }
    }, 90);
  }, [storageKey]);

  // 切換任務或首次掛載積木格時，自動從 localStorage 還原上次未完成的積木配置
  useEffect(() => {
    if (!storageKey) {
      restoredForKeyRef.current = null;
      return;
    }
    if (restoredForKeyRef.current === storageKey) return;
    if (slotsRef.current.size === 0) return;

    const timer = window.setTimeout(() => {
      if (restoredForKeyRef.current === storageKey) return;
      const entries = sortByPage(Array.from(slotsRef.current.values()));
      if (entries.length === 0) return;
      restoredForKeyRef.current = storageKey;

      const draft = loadSlotDraft(storageKey);
      if (!draft || draft.values.length !== entries.length) return;
      const matchesShape = entries.every((en, i) => en.signature === draft.signatures[i]);
      if (!matchesShape) return;

      const toApply: Array<{ pick: (v: string) => void; val: string }> = [];
      entries.forEach((en, i) => {
        const saved = draft.values[i];
        const valid = saved === '' || en.options.some((o) => o.value === saved);
        if (valid && saved !== en.value) {
          toApply.push({ pick: en.pick, val: saved });
        }
      });
      if (toApply.length === 0) return;
      toApply.forEach((item, idx) => {
        if (idx === 0) item.pick(item.val);
        else window.setTimeout(() => item.pick(item.val), idx * 28);
      });
      setRestoredNotice(true);
      window.setTimeout(() => setRestoredNotice(false), 3200);
      refresh();
    }, 65);

    return () => window.clearTimeout(timer);
  }, [storageKey, version, refresh]);

  useEffect(() => {
    return () => {
      if (saveTimerRef.current) window.clearTimeout(saveTimerRef.current);
    };
  }, []);

  /** 套用變動並回傳「還原用」的反向變動。多格要分次寫入，等上一格的狀態更新完再寫下一格 */
  const write = useCallback(
    (changes: SlotChange[]): SlotChange[] => {
      const live = changes.filter((c) => slotsRef.current.has(c.id));
      const inverse = live.map((c) => ({ id: c.id, value: slotsRef.current.get(c.id)!.value }));
      live.forEach((c, i) => {
        if (i === 0) slotsRef.current.get(c.id)?.pick(c.value);
        else window.setTimeout(() => slotsRef.current.get(c.id)?.pick(c.value), i * 40);
      });
      refresh();
      scheduleDraftSave();
      return inverse;
    },
    [refresh, scheduleDraftSave]
  );

  const apply = useCallback(
    (changes: SlotChange[]) => {
      const inverse = write(changes);
      if (inverse.length === 0) return;
      pastRef.current = [...pastRef.current.slice(-49), inverse];
      futureRef.current = [];
    },
    [write]
  );

  // 換到下一階段後，舊空格已不在畫面上，跳過那些紀錄
  const travel = useCallback(
    (from: React.MutableRefObject<SlotChange[][]>, to: React.MutableRefObject<SlotChange[][]>) => {
      while (from.current.length > 0) {
        const step = from.current[from.current.length - 1];
        from.current = from.current.slice(0, -1);
        const inverse = write(step);
        if (inverse.length > 0) {
          to.current = [...to.current, inverse];
          soundFX.play('cardSlide', 0.4);
          break;
        }
      }
      refresh();
    },
    [write, refresh]
  );
  const undo = useCallback(() => travel(pastRef, futureRef), [travel]);
  const redo = useCallback(() => travel(futureRef, pastRef), [travel]);
  const clearAll = useCallback(() => {
    const filled = Array.from(slotsRef.current.values()).filter((en) =>
      en.options.some((o) => o.value === en.value)
    );
    if (filled.length === 0) return;
    soundFX.play('cardSlide', 0.4);
    apply(filled.map((en) => ({ id: en.id, value: '' })));
    if (storageKey) clearSlotDraft(storageKey);
  }, [apply, storageKey]);

  const canClear = Array.from(slotsRef.current.values()).some((en) =>
    en.options.some((o) => o.value === en.value)
  );
  const value = useMemo(
    () => ({
      slots: slotsRef.current,
      activeId,
      setActiveId,
      refresh,
      apply,
      undo,
      redo,
      clearAll,
      canUndo: pastRef.current.some((step) => step.some((c) => slotsRef.current.has(c.id))),
      canRedo: futureRef.current.some((step) => step.some((c) => slotsRef.current.has(c.id))),
      canClear,
      restoredNotice,
    }),
    // version 變動代表積木格增減，需要讓積木盒重畫
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [activeId, refresh, apply, undo, redo, clearAll, canClear, restoredNotice, version]
  );
  return <BlockKitContext.Provider value={value}>{children}</BlockKitContext.Provider>;
};

export const BlockSlot: React.FC<{
  value: string | number;
  onChange: (e: { target: { value: string } }) => void;
  className?: string;
  children: React.ReactNode;
}> = ({ value, onChange, className, children }) => {
  const ctx = useContext(BlockKitContext);
  const id = useId();
  const { placeholder, options } = readOptions(children);
  const signature = options.map((o) => `${o.value}=${o.label}`).join('|');
  const current = String(value);
  const selected = options.find((o) => o.value === current);
  const wide = /\bw-full\b/.test(className || '');

  const entry: SlotEntry = {
    id,
    options,
    signature,
    value: current,
    pick: (v) => onChange({ target: { value: v } }),
  };
  const slots = ctx?.slots;
  const refresh = ctx?.refresh;

  // 保持最新的 value / pick，供積木盒使用
  useEffect(() => {
    if (slots?.has(id)) slots.set(id, entry);
  });

  useEffect(() => {
    if (!slots || !refresh) return;
    slots.set(id, entry);
    refresh();
    return () => {
      slots.delete(id);
      refresh();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slots, refresh, id, signature]);

  const isActive = ctx?.activeId === id;

  return (
    <button
      type="button"
      data-slot-id={id}
      data-slot-value={current}
      aria-label={selected ? `已放入：${selected.label}，點選可更換` : `空格：${placeholder}`}
      aria-pressed={isActive}
      onPointerDown={(e) => {
        if (!selected || !ctx) return;
        startPointerDrag(e, {
          label: selected.label,
          selector: '[data-slot-id]',
          accepts: (el) =>
            el.dataset.slotId !== id &&
            ctx.slots.get(el.dataset.slotId || '')?.signature === signature,
          onStart: () => soundFX.play('cardSlide', 0.4),
          onDrop: (el) => {
            // 拖到同類的另一格：兩格互換
            const other = ctx.slots.get(el.dataset.slotId || '');
            if (!other) return;
            soundFX.play('cardPlace');
            ctx.apply([
              { id: other.id, value: current },
              { id, value: other.options.some((o) => o.value === other.value) ? other.value : '' },
            ]);
          },
          onMiss: () => {
            soundFX.play('cardSlide', 0.4);
            ctx.apply([{ id, value: '' }]);
            ctx.setActiveId(id);
          },
        });
      }}
      onClick={(e) => {
        e.preventDefault();
        soundFX.play('click', 0.3);
        ctx?.setActiveId(isActive ? null : id);
      }}
      className={`block-slot ${wide ? 'w-full' : 'shrink-0'} ${
        selected ? 'block-slot-filled' : 'block-slot-empty'
      } ${isActive ? 'block-slot-active' : ''}`}
    >
      {selected ? selected.label : placeholder}
    </button>
  );
};

export const BlockTray: React.FC = () => {
  const ctx = useContext(BlockKitContext);
  const [, setTick] = useState(0);
  const trayRef = useRef<HTMLDivElement | null>(null);
  const [compactFocus, setCompactFocus] = useState<boolean>(() => {
    try {
      return localStorage.getItem('ccd_11602_tray_compact') === '1';
    } catch {
      return false;
    }
  });

  const toggleCompactFocus = () => {
    soundFX.play('click', 0.3);
    setCompactFocus((prev) => {
      const next = !prev;
      try {
        localStorage.setItem('ccd_11602_tray_compact', next ? '1' : '0');
      } catch {
        // ignore
      }
      return next;
    });
  };

  // 全鍵盤流快捷鍵：1-9 放積木、Tab 切格、Backspace/Delete 清目前格、Enter 送出驗證、Ctrl+Z/Y 復原重做
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tray = trayRef.current;
      if (!ctx || !tray || tray.offsetParent === null) return;
      if ((e.target as HTMLElement | null)?.closest('input, textarea, select')) return;
      const key = e.key.toLowerCase();

      if ((e.ctrlKey || e.metaKey) && (key === 'z' || key === 'y')) {
        e.preventDefault();
        if (key === 'y' || e.shiftKey) ctx.redo();
        else ctx.undo();
        return;
      }

      if (key === 'tab' && !e.ctrlKey && !e.metaKey && !e.altKey) {
        const list = sortByPage(Array.from(ctx.slots.values()));
        if (list.length === 0) return;
        e.preventDefault();
        const curIdx = ctx.activeId ? list.findIndex((s) => s.id === ctx.activeId) : -1;
        const step = e.shiftKey ? -1 : 1;
        const nextIdx = curIdx === -1 ? 0 : (curIdx + step + list.length) % list.length;
        const nextSlot = list[nextIdx];
        ctx.setActiveId(nextSlot.id);
        soundFX.play('click', 0.22);
        document
          .querySelector<HTMLElement>(`[data-slot-id="${nextSlot.id}"]`)
          ?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        return;
      }

      if ((key === 'backspace' || key === 'delete') && !e.ctrlKey && !e.metaKey && !e.altKey) {
        if (!ctx.activeId) return;
        const cur = ctx.slots.get(ctx.activeId);
        if (cur && cur.value !== '') {
          e.preventDefault();
          soundFX.play('cardSlide', 0.35);
          ctx.apply([{ id: cur.id, value: '' }]);
        }
        return;
      }

      if (key === 'enter' && !e.ctrlKey && !e.metaKey && !e.altKey && !e.repeat) {
        if (countEmptySlots() > 0) return;
        // Find the primary green verify/submit button inside the active puzzle
        const modal = tray.closest('.rpg-panel');
        const btn = modal?.querySelector<HTMLButtonElement>(
          '.puzzle-readable button.bg-\\[\\#16a34a\\]:not(:disabled), .puzzle-readable button.bg-emerald-600:not(:disabled), .puzzle-readable button.from-\\[\\#16a34a\\]:not(:disabled)'
        );
        if (btn) {
          e.preventDefault();
          btn.click();
        }
        return;
      }

      if (/^[1-9]$/.test(key) && !e.ctrlKey && !e.metaKey && !e.altKey && !e.repeat) {
        tray.querySelectorAll<HTMLButtonElement>('[data-token]')[Number(key) - 1]?.click();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [ctx]);

  if (!ctx || ctx.slots.size === 0) return null;

  const entries = sortByPage(Array.from(ctx.slots.values()));
  const groups: { signature: string; options: SlotOption[]; ids: string[] }[] = [];
  entries.forEach((en) => {
    const g = groups.find((x) => x.signature === en.signature);
    if (g) g.ids.push(en.id);
    else groups.push({ signature: en.signature, options: stableShuffle(en.options, en.signature), ids: [en.id] });
  });

  // 手機或開啟「只看這格」精簡模式時：自動聚焦第一個空格，大幅節省 1366x768 垂直空間
  const narrow = window.matchMedia('(max-width: 640px)').matches;
  const isEmpty = (en?: SlotEntry) => Boolean(en && !en.options.some((o) => o.value === en.value));
  const emptyCount = entries.filter((en) => isEmpty(en)).length;
  const active =
    (ctx.activeId ? ctx.slots.get(ctx.activeId) : undefined) ??
    (narrow || compactFocus ? entries.find((en) => isEmpty(en)) ?? entries[0] : undefined);

  const place = (slotId: string, value: string) => {
    const target = ctx.slots.get(slotId);
    if (!target) return;
    soundFX.play('cardPlace');
    ctx.apply([{ id: slotId, value }]);
    // 自動跳到下一個空格，連續作答不用來回點
    const order = entries.map((en) => en.id);
    const from = order.indexOf(slotId);
    const rest = [...order.slice(from + 1), ...order.slice(0, from)];
    const next = rest.find((nid) => {
      const en = ctx.slots.get(nid);
      return en && !en.options.some((o) => o.value === en.value);
    });
    ctx.setActiveId(next ?? null);
    setTick((t) => t + 1);
  };

  const handleTap = (ids: string[], value: string) => {
    if (active && ids.includes(active.id)) {
      place(active.id, value);
      return;
    }
    const empty = ids.find((sid) => {
      const en = ctx.slots.get(sid);
      return en && !en.options.some((o) => o.value === en.value);
    });
    if (empty || ids.length === 1) place(empty ?? ids[0], value);
    else soundFX.play('error', 0.3);
  };

  const shown = active ? groups.filter((g) => g.ids.includes(active.id)) : groups;

  let tokenNo = 0;

  return (
    <div ref={trayRef} className="block-tray shrink-0" data-testid="block-tray">
      <div className="flex items-center justify-between gap-2 mb-1.5 flex-wrap">
        <span className="text-sm font-black text-[#fef3c7] flex items-center gap-2 flex-wrap">
          <span>
            🧰 積木盒
            {emptyCount === 0
              ? '：全部填滿！按 Enter 即可直接驗證'
              : active
              ? '：按 1～9 放進發亮空格（Tab 切格・Backspace 清格）'
              : '：拖曳或按 Tab 選格後按 1～9 秒填'}
          </span>
          {emptyCount === 0 && (
            <span className="px-2 py-0.5 rounded-full bg-[#277c52] border border-[#86efac] text-[#fffbeb] text-xs font-black animate-pulse">
              ✓ 按 Enter 送出
            </span>
          )}
          {ctx.restoredNotice && (
            <span className="px-2 py-0.5 rounded-full bg-[#15803d] text-[#dcfce7] text-xs font-extrabold">
              💾 已自動還原上次進度
            </span>
          )}
        </span>
        <div className="flex items-center gap-1.5 shrink-0">
          {!narrow && groups.length > 1 && (
            <button
              type="button"
              aria-pressed={compactFocus}
              onClick={toggleCompactFocus}
              className="puzzle-tool"
              title="小螢幕省空間模式：一次只顯示目前發亮空格對應的積木"
            >
              {compactFocus ? '展開全部積木' : '精簡只看這格'}
            </button>
          )}
          {active && !narrow && !compactFocus && groups.length > 1 && (
            <button type="button" onClick={() => ctx.setActiveId(null)} className="puzzle-tool">
              顯示全部積木
            </button>
          )}
          <button
            type="button"
            title="復原（Ctrl+Z）"
            disabled={!ctx.canUndo}
            onClick={ctx.undo}
            className="puzzle-tool"
          >
            <Undo2 className="w-4 h-4" />
            復原
          </button>
          <button
            type="button"
            title="重做（Ctrl+Y）"
            disabled={!ctx.canRedo}
            onClick={ctx.redo}
            className="puzzle-tool"
          >
            <Redo2 className="w-4 h-4" />
            重做
          </button>
          <button
            type="button"
            title="清空目前填好的積木"
            disabled={!ctx.canClear}
            onClick={ctx.clearAll}
            className="puzzle-tool"
          >
            <RotateCcw className="w-4 h-4" />
            清空
          </button>
        </div>
      </div>
      <div className="flex flex-wrap gap-x-4 gap-y-2 max-h-[34vh] sm:max-h-[24vh] overflow-y-auto pb-1">
        {shown.map((g) => {
          const tone = TRAY_TONES[groups.indexOf(g) % TRAY_TONES.length];
          return (
            <div key={g.signature} className="flex flex-wrap gap-2 items-center">
              {g.options.map((o) => (
                <button
                  key={o.value}
                  type="button"
                  data-token={o.value}
                  onPointerDown={(e) =>
                    startPointerDrag(e, {
                      label: o.label,
                      selector: '[data-slot-id]',
                      accepts: (el) => g.ids.includes(el.dataset.slotId || ''),
                      onStart: () => soundFX.play('cardSlide', 0.4),
                      onDrop: (el) => place(el.dataset.slotId || '', o.value),
                      onMiss: () => soundFX.play('error', 0.25),
                    })
                  }
                  onClick={() => handleTap(g.ids, o.value)}
                  className={`block-token ${tone.chip}`}
                >
                  {++tokenNo <= 9 && (
                    <kbd className="hidden md:inline mr-1.5 text-xs opacity-75">{tokenNo}</kbd>
                  )}
                  {o.label}
                </button>
              ))}
            </div>
          );
        })}
      </div>
    </div>
  );
};
