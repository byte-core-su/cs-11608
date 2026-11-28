import React, { useState } from 'react';
import { getStoredGasUrl, saveLocalDemoConfig, setStoredGasUrl } from '../services/gasApi';
import { TeacherConfig } from '../types/game';
import { soundFX } from '../utils/soundManager';
import { Check, Settings, X } from 'lucide-react';

interface TeacherSettingsModalProps {
  isOpen: boolean;
  config: TeacherConfig;
  onClose: () => void;
  onUpdateConfig: (cfg: TeacherConfig) => void;
}

export const TeacherSettingsModal: React.FC<TeacherSettingsModalProps> = ({
  isOpen,
  config,
  onClose,
  onUpdateConfig,
}) => {
  const [gasUrl, setGasUrl] = useState(getStoredGasUrl());
  const [maxMain, setMaxMain] = useState(config.maxMainUnlocked);
  const [enableSide, setEnableSide] = useState(config.enableSideQuests);
  const [savedToast, setSavedToast] = useState(false);

  if (!isOpen) return null;

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    soundFX.play('confirm');
    setStoredGasUrl(gasUrl);
    const updated: TeacherConfig = {
      maxMainUnlocked: Math.min(20, Math.max(1, Number(maxMain) || 20)),
      enableSideQuests: enableSide,
    };
    saveLocalDemoConfig(updated);
    onUpdateConfig(updated);
    setSavedToast(true);
    setTimeout(() => {
      setSavedToast(false);
      onClose();
    }, 600);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="w-full max-w-lg rounded-2xl rpg-panel p-6 text-slate-100">
        <div className="flex items-center justify-between pb-3 mb-4 border-b border-slate-800">
          <div className="flex items-center gap-2">
            <Settings className="w-5 h-5 text-cyan-400" />
            <h3 className="text-base font-extrabold">⚙️ 教師控管與 Google 試算表串接設定</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-white cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSave} className="space-y-4 text-xs">
          <div>
            <label className="block font-bold text-cyan-300 mb-1">
              Google Apps Script 網頁應用程式網址 (`GAS_WEB_APP_URL`)
            </label>
            <input
              type="url"
              value={gasUrl}
              onChange={(e) => setGasUrl(e.target.value)}
              placeholder="https://script.google.com/macros/s/.../exec（留空即啟用本機離線展示模式）"
              className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-white font-mono text-xs focus:outline-none focus:border-cyan-400"
            />
            <p className="text-[11px] text-slate-400 mt-1">
              支援上下學期共用同一份試算表與 `Code.gs`，自動同步雲端成績總表與教師進度設定。
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3 p-3.5 rounded-xl bg-slate-900/90 border border-slate-800">
            <div>
              <label className="block font-bold text-slate-200 mb-1">
                本機開放主線上限 (M01～M20)
              </label>
              <input
                type="number"
                min={1}
                max={20}
                value={maxMain}
                onChange={(e) => setMaxMain(Number(e.target.value))}
                className="w-full px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-white text-sm"
              />
            </div>

            <div className="flex flex-col justify-center">
              <label className="block font-bold text-slate-200 mb-1.5">開放選修進階支線</label>
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={enableSide}
                  onChange={(e) => setEnableSide(e.target.checked)}
                  className="w-4 h-4 accent-amber-500 rounded"
                />
                <span className="text-amber-300 font-bold">啟用 S01～S06 [⭐]</span>
              </label>
            </div>
          </div>

          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold cursor-pointer"
            >
              取消
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white font-extrabold flex items-center gap-1.5 cursor-pointer"
            >
              <Check className="w-4 h-4" />
              <span>{savedToast ? '已儲存！' : '儲存設定'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
