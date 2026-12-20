import React, { useState, useEffect } from 'react';
import { Settings, X, Cloud, HardDrive, RefreshCw, CheckCircle2, Trash2 } from 'lucide-react';
import {
  flushPendingQueue,
  getConfiguredGasUrl,
  getPendingQueue,
  saveDemoConfig,
  setConfiguredGasUrl,
} from '../services/gasApi';
import { TeacherConfig } from '../types/game';
import { soundEngine } from '../utils/sound';

interface TeacherSettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  config: TeacherConfig;
  onUpdateConfig: (cfg: TeacherConfig) => void;
  onResetLocalProgress?: () => void;
}

export const TeacherSettingsModal: React.FC<TeacherSettingsModalProps> = ({
  isOpen,
  onClose,
  config,
  onUpdateConfig,
  onResetLocalProgress,
}) => {
  const [gasUrl, setGasUrl] = useState(getConfiguredGasUrl());
  const [maxMain, setMaxMain] = useState(config.maxMainUnlocked);
  const [enableSide, setEnableSide] = useState(config.enableSideQuests);
  const [freePlay, setFreePlay] = useState(!!config.freePlayDemo);
  const [syncMsg, setSyncMsg] = useState('');
  const [syncing, setSyncing] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    setGasUrl(getConfiguredGasUrl());
    setMaxMain(config.maxMainUnlocked);
    setEnableSide(config.enableSideQuests);
    setFreePlay(!!config.freePlayDemo);
    setSyncMsg('');
    setConfirmReset(false);
  }, [isOpen, config]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const pendingCount = getPendingQueue().length;

  const handleSave = () => {
    soundEngine.playSfx('confirm');
    setConfiguredGasUrl(gasUrl);
    const nextCfg: TeacherConfig = {
      maxMainUnlocked: Math.min(20, Math.max(1, Number(maxMain) || 20)),
      enableSideQuests: enableSide,
      freePlayDemo: freePlay,
    };
    saveDemoConfig(nextCfg);
    onUpdateConfig(nextCfg);
    setSyncMsg('✓ 設定已儲存！');
    setTimeout(() => {
      setSyncMsg('');
      onClose();
    }, 600);
  };

  const handleFlushQueue = async () => {
    if (!gasUrl.trim()) {
      setSyncMsg('請先填入有效的 Google Apps Script 網頁應用程式網址後儲存！');
      return;
    }
    setConfiguredGasUrl(gasUrl);
    setSyncing(true);
    const res = await flushPendingQueue();
    setSyncing(false);
    setSyncMsg(`已補傳 ${res.sent} 筆紀錄，剩餘待傳 ${res.remaining} 筆。`);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="教師控管與雲端試算表設定"
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 backdrop-blur-sm p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="cyber-panel w-full max-w-xl p-6 space-y-5 text-slate-800 max-h-[92vh] overflow-y-auto"
      >
        <div className="flex items-center justify-between border-b border-slate-200 pb-3">
          <div className="flex items-center gap-2.5">
            <Settings className="w-5 h-5 text-blue-600" />
            <h3 className="text-lg font-black text-slate-800">⚙️ 教師控管與雲端試算表設定</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-full bg-slate-100 hover:bg-rose-100 text-slate-600 hover:text-rose-600 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="space-y-2">
          <label className="text-xs font-black text-blue-700 flex items-center gap-1.5">
            <Cloud className="w-4 h-4" />
            Google Apps Script 網頁應用程式網址（GAS_WEB_APP_URL）：
          </label>
          <input
            type="url"
            value={gasUrl}
            onChange={(e) => setGasUrl(e.target.value)}
            placeholder="https://script.google.com/macros/s/.../exec（留空為單機）"
            className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border-2 border-slate-200 focus:border-blue-500 focus:bg-white outline-none text-xs md:text-sm font-mono text-slate-800"
          />
          <p className="text-[11px] text-slate-500">
            支援上下學期共用同一份雲端試算表（使用 <code className="text-blue-700 font-bold">text/plain;charset=utf-8</code> 免除 CORS 阻擋）。
          </p>
        </div>

        <div className="p-4 rounded-2xl bg-blue-50/70 border border-blue-200 space-y-3">
          <div className="text-xs font-black text-blue-800 flex items-center gap-1.5">
            <HardDrive className="w-4 h-4 text-amber-500" />
            單機展示／課堂進度預覽設定：
          </div>

          <div className="flex items-center justify-between gap-4 text-xs md:text-sm font-medium">
            <span>開放主線關卡上限（M01～M{String(maxMain).padStart(2, '0')}）：</span>
            <input
              type="number"
              min={1}
              max={20}
              value={maxMain}
              onChange={(e) => setMaxMain(Number(e.target.value))}
              className="w-20 px-2.5 py-1.5 rounded-xl bg-white border-2 border-blue-200 text-center font-black text-slate-800"
            />
          </div>

          <label className="flex items-center justify-between text-xs md:text-sm font-medium cursor-pointer">
            <span>開放選修進階支線（⭐ S01～S06）：</span>
            <input
              type="checkbox"
              checked={enableSide}
              onChange={(e) => setEnableSide(e.target.checked)}
              className="w-4 h-4 accent-amber-500"
            />
          </label>

          <label className="flex items-center justify-between text-xs md:text-sm font-bold cursor-pointer text-blue-800">
            <span>🔓 教師全關卡自由跳關預覽（免依序解鎖直接測試全部 26 關）：</span>
            <input
              type="checkbox"
              checked={freePlay}
              onChange={(e) => setFreePlay(e.target.checked)}
              className="w-4 h-4 accent-blue-600"
            />
          </label>
        </div>

        <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs font-medium">
          <span>本機待補傳離線成績佇列：<strong className="text-amber-600">{pendingCount}</strong> 筆</span>
          <button
            type="button"
            disabled={syncing || pendingCount === 0}
            onClick={handleFlushQueue}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white hover:bg-blue-50 border border-slate-300 disabled:opacity-40 text-blue-700 font-bold cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${syncing ? 'animate-spin' : ''}`} />
            立即補傳
          </button>
        </div>

        {onResetLocalProgress && (
          <div className="flex items-center justify-between gap-2 p-3 rounded-xl bg-rose-50/70 border border-rose-200 text-xs">
            <span className="font-bold text-rose-800">
              共用電腦教室清理：重設目前探員的本機紀錄與成就
            </span>
            {!confirmReset ? (
              <button
                type="button"
                onClick={() => {
                  soundEngine.playSfx('click');
                  setConfirmReset(true);
                }}
                className="flex items-center gap-1 px-3 py-1.5 rounded-xl bg-white hover:bg-rose-100 border border-rose-300 text-rose-700 font-extrabold cursor-pointer whitespace-nowrap"
              >
                <Trash2 className="w-3.5 h-3.5" />
                重設本機進度
              </button>
            ) : (
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="px-2.5 py-1.5 rounded-lg bg-white border border-slate-300 text-slate-600 font-bold cursor-pointer"
                >
                  取消
                </button>
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playSfx('confirm');
                    onResetLocalProgress();
                    setConfirmReset(false);
                    setSyncMsg('✓ 已清空目前探員的本機測試進度！');
                  }}
                  className="px-3 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-500 text-white font-black cursor-pointer"
                >
                  確定清空
                </button>
              </div>
            )}
          </div>
        )}

        {syncMsg && (
          <div className="text-xs text-emerald-700 font-bold flex items-center gap-1.5">
            <CheckCircle2 className="w-4 h-4" />
            {syncMsg}
          </div>
        )}

        <div className="flex justify-end gap-2.5 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-bold text-slate-700 cursor-pointer"
          >
            取消
          </button>
          <button
            type="button"
            onClick={handleSave}
            className="game-btn-primary px-6 py-2 text-xs md:text-sm font-black cursor-pointer"
          >
            儲存設定
          </button>
        </div>
      </div>
    </div>
  );
};
