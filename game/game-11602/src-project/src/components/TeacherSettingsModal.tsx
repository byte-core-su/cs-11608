import React, { useEffect, useState } from 'react';
import {
  buildStudentShareUrl,
  getStoredGasUrl,
  saveLocalDemoConfig,
  setStoredGasUrl,
} from '../services/gasApi';
import { TeacherConfig } from '../types/game';
import { soundFX } from '../utils/soundManager';
import { Check, Copy, Link2, Settings, X } from 'lucide-react';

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
  const [gasUrl, setGasUrl] = useState(() => getStoredGasUrl());
  const [maxMain, setMaxMain] = useState(config.maxMainUnlocked);
  const [enableSide, setEnableSide] = useState(config.enableSideQuests);
  const [shareClassId, setShareClassId] = useState('');
  const [copiedLink, setCopiedLink] = useState(false);
  const [savedToast, setSavedToast] = useState(false);

  // 每次開啟視窗時重新同步最新雲端／本機設定，避免取消重開顯示舊值
  useEffect(() => {
    if (isOpen) {
      setGasUrl(getStoredGasUrl());
      setMaxMain(config.maxMainUnlocked);
      setEnableSide(config.enableSideQuests);
      setCopiedLink(false);
      setSavedToast(false);
    }
  }, [isOpen, config]);

  if (!isOpen) return null;

  const studentShareUrl = buildStudentShareUrl(gasUrl, shareClassId);

  const handleCopyShareLink = async () => {
    if (!studentShareUrl) return;
    soundFX.play('confirm');
    try {
      await navigator.clipboard.writeText(studentShareUrl);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2200);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = studentShareUrl;
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2200);
    }
  };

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
    <div
      className="fixed inset-0 z-50 bg-[#241409]/70 backdrop-blur-xs flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg rounded-2xl rpg-panel overflow-hidden text-[#3b2314] max-h-[92vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-5 py-3.5 rpg-wood-bar shrink-0">
          <div className="flex items-center gap-2">
            <Settings className="w-5 h-5 text-[#fcd34d]" />
            <h3 className="text-base font-extrabold text-[#fffbeb]">
              ⚙️ 教師控管與 Google 試算表串接設定
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded-lg bg-[#3c210f] hover:bg-[#7f1d1d] text-[#fef3c7] cursor-pointer"
            title="關閉設定 (Esc)"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSave} className="p-5 sm:p-6 space-y-4 text-xs overflow-y-auto">
          <div>
            <label className="block font-extrabold text-[#4a2e16] mb-1">
              Google Apps Script 網頁應用程式網址（<code className="font-mono text-[#92400e]">GAS_WEB_APP_URL</code>）
            </label>
            <input
              type="url"
              value={gasUrl}
              onChange={(e) => setGasUrl(e.target.value)}
              placeholder="https://script.google.com/macros/s/.../exec（留空即啟用本機手札模式）"
              className="w-full px-3 py-2 rounded-lg bg-[#fffdf9] border-2 border-[#cfa977] text-[#2c1810] font-mono text-xs focus:outline-none focus:border-[#8b5a2b]"
            />
            <p className="text-[11px] text-[#6e4b2b] mt-1">
              支援上下學期共用同一份試算表與 <code className="font-mono font-bold text-[#7c2d12]">Code.gs</code>，自動同步雲端成績總表與教師進度設定。
            </p>
          </div>

          {/* One-Click Classroom Share Link Generator */}
          <div className="p-3.5 rounded-xl bg-[#fef9ee] border-2 border-[#d9a066] space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="font-black text-[#5c381e] flex items-center gap-1.5">
                <Link2 className="w-4 h-4 text-[#b45309]" />
                <span>全班一鍵免設定連線網址</span>
              </span>
              <input
                type="text"
                value={shareClassId}
                onChange={(e) => setShareClassId(e.target.value)}
                placeholder="預填班級（選填，如 801）"
                className="w-36 px-2 py-1 rounded bg-[#fffdf9] border border-[#cfa977] text-[11px] font-bold text-[#2c1810] focus:outline-none focus:border-[#8b5a2b]"
              />
            </div>

            {studentShareUrl ? (
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  readOnly
                  value={studentShareUrl}
                  onFocus={(e) => e.currentTarget.select()}
                  className="flex-1 px-2.5 py-1.5 rounded-lg bg-[#fffdf9] border border-[#cfa977] text-[11px] font-mono text-[#4a2e16] truncate"
                />
                <button
                  type="button"
                  onClick={handleCopyShareLink}
                  className={`px-3 py-1.5 rounded-lg font-extrabold text-[11px] flex items-center gap-1 shrink-0 transition cursor-pointer ${
                    copiedLink
                      ? 'bg-[#16a34a] text-white'
                      : 'bg-[#d97706] hover:bg-[#b45309] text-white'
                  }`}
                >
                  {copiedLink ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedLink ? '已複製！' : '複製給學生'}</span>
                </button>
              </div>
            ) : (
              <p className="text-[11px] text-[#7a5638]">
                💡 填入上方 GAS 網址後，即可一鍵產生專屬連結貼至 Google Classroom 或轉為 QR Code，學生點開即自動連上您的試算表！
              </p>
            )}
          </div>

          <div className="grid grid-cols-2 gap-3 p-3.5 rounded-xl parchment-card">
            <div>
              <label className="block font-extrabold text-[#4a2e16] mb-1">
                本機開放主線上限 (M01～M20)
              </label>
              <input
                type="number"
                min={1}
                max={20}
                value={maxMain}
                onChange={(e) => setMaxMain(Number(e.target.value))}
                className="w-full px-3 py-1.5 rounded-lg bg-[#fffdf9] border-2 border-[#cfa977] text-[#2c1810] font-bold text-sm"
              />
            </div>

            <div className="flex flex-col justify-center">
              <label className="block font-extrabold text-[#4a2e16] mb-1.5">開放選修進階支線</label>
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={enableSide}
                  onChange={(e) => setEnableSide(e.target.checked)}
                  className="w-4 h-4 accent-[#d97706] rounded"
                />
                <span className="text-[#b45309] font-extrabold">啟用 S01～S06 [⭐]</span>
              </label>
            </div>
          </div>

          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg bg-[#efe0c2] hover:bg-[#e3cca1] border border-[#b88b58] text-[#4a2e16] font-extrabold cursor-pointer"
            >
              取消
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-lg bg-[#16a34a] hover:bg-[#15803d] text-white font-extrabold flex items-center gap-1.5 cursor-pointer shadow"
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
