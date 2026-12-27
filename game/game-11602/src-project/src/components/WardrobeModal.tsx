import React, { useState } from 'react';
import { RecordsMap } from '../types/game';
import {
  ACCESSORY_OPTIONS,
  HAIR_COLOR_OPTIONS,
  HAIR_STYLE_OPTIONS,
  OUTFIT_COLOR_OPTIONS,
  PET_FOLLOWERS,
  PlayerStyleConfig,
} from '../utils/playerCustomization';
import { DetectivePortrait, PortraitMood } from './DetectivePortrait';
import { soundFX } from '../utils/soundManager';
import { Check, Lock, Palette, PawPrint, Sparkles, X } from 'lucide-react';

interface WardrobeModalProps {
  isOpen: boolean;
  studentName: string;
  studentSeed: string;
  style: PlayerStyleConfig;
  records: RecordsMap;
  onChangeStyle: (next: PlayerStyleConfig) => void;
  onClose: () => void;
}

const PREVIEW_MOODS: Array<{ key: PortraitMood; label: string }> = [
  { key: 'happy', label: '微笑' },
  { key: 'normal', label: '平常' },
  { key: 'think', label: '推理' },
  { key: 'urgent', label: '警急' },
];

export const WardrobeModal: React.FC<WardrobeModalProps> = ({
  isOpen,
  studentName,
  studentSeed,
  style,
  records,
  onChangeStyle,
  onClose,
}) => {
  const [previewMood, setPreviewMood] = useState<PortraitMood>('happy');

  if (!isOpen) return null;

  const activePet = PET_FOLLOWERS.find((p) => p.id === style.petId) || PET_FOLLOWERS[0];
  const unlockedPetCount = PET_FOLLOWERS.filter(
    (p) => p.id !== 'none' && p.isUnlocked(records)
  ).length;

  const update = (patch: Partial<PlayerStyleConfig>) => {
    soundFX.play('click', 0.35);
    onChangeStyle({ ...style, ...patch });
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-[#241409]/70 backdrop-blur-xs flex items-center justify-center p-2 sm:p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-4xl max-h-[90vh] rounded-2xl rpg-panel journal-open-anim overflow-hidden flex flex-col text-[#2a170c]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Wooden Header */}
        <div className="px-5 py-3.5 rpg-wood-bar flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <Palette className="w-5 h-5 text-[#fcd34d] shrink-0" />
            <div className="min-w-0">
              <h3 className="text-base sm:text-lg font-black text-[#fffbeb] truncate">
                ✨ 偵探更衣室 ＆ 校園跟班小夥伴
              </h3>
              <p className="text-xs text-[#fff3dc] truncate">
                自訂 {studentName} 的專屬外觀與 2D 校園跟班（地圖精靈與頭像即時同步！）
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              soundFX.play('click');
              onClose();
            }}
            className="p-1.5 rounded-lg bg-[#3c210f] hover:bg-[#7f1d1d] text-[#fef3c7] border border-[#b8824c] cursor-pointer shrink-0"
            title="關閉更衣室 (Esc)"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="p-4 sm:p-5 overflow-y-auto bg-[#fdf6e7] grid md:grid-cols-12 gap-4">
          {/* Left Live Preview Stage */}
          <div className="md:col-span-4 flex flex-col items-center justify-between gap-3 p-4 rounded-2xl bg-gradient-to-b from-[#fffbf2] to-[#f4e2c1] border-2 border-[#d9a066] shadow-inner">
            <div className="text-center w-full">
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#6b3e26] text-[#fde68a] text-xs font-black">
                <Sparkles className="w-3 h-3" />
                即時造型預覽
              </span>

              <div className="mt-3 flex justify-center">
                <DetectivePortrait
                  seed={studentSeed}
                  alt={studentName}
                  mood={previewMood}
                  customStyle={style}
                  className="w-32 h-32 rounded-2xl border-4 border-[#5c381e] shadow-lg"
                />
              </div>

              <div className="mt-2.5 text-base font-black text-[#241309]">{studentName}</div>
              <div className="mt-1 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#fffdf8] border border-[#cfa977] text-xs font-extrabold text-[#5c381e]">
                <span>{activePet.emoji}</span>
                <span>跟班：{activePet.name}</span>
              </div>

              {/* Mood Preview Switcher */}
              <div className="mt-3 flex items-center justify-center gap-1 flex-wrap">
                {PREVIEW_MOODS.map((m) => (
                  <button
                    key={m.key}
                    type="button"
                    onClick={() => {
                      soundFX.play('click', 0.25);
                      setPreviewMood(m.key);
                    }}
                    className={`px-2 py-0.5 rounded-md text-xs font-extrabold border transition cursor-pointer ${
                      previewMood === m.key
                        ? 'bg-[#6b3e26] text-[#fffbeb] border-[#3c210f]'
                        : 'bg-[#fffaf0] text-[#5c381e] border-[#cfa977] hover:bg-[#fde68a]'
                    }`}
                  >
                    {m.label}
                  </button>
                ))}
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                soundFX.play('confirm');
                onClose();
              }}
              className="w-full py-2.5 rounded-xl bg-gradient-to-b from-[#277c52] to-[#1b5d3c] hover:brightness-105 border border-[#13442c] border-b-4 border-b-[#0e3321] text-[#fffbeb] font-black text-sm shadow cursor-pointer transition"
            >
              ✓ 套用造型並返回校園
            </button>
          </div>

          {/* Right Customization Controls */}
          <div className="md:col-span-8 space-y-4">
            {/* 1. Hair Style */}
            <div className="p-3.5 rounded-xl parchment-card space-y-2">
              <div className="text-xs font-black text-[#5c381e]">1. 髮型風格</div>
              <div className="flex flex-wrap gap-2">
                {HAIR_STYLE_OPTIONS.map((hs) => {
                  const active = style.hairStyle === hs.id;
                  return (
                    <button
                      key={hs.id}
                      type="button"
                      onClick={() => update({ hairStyle: hs.id })}
                      className={`px-3 py-1.5 rounded-xl text-xs font-extrabold border-2 transition cursor-pointer ${
                        active
                          ? 'bg-[#6b3e26] text-[#fffbeb] border-[#3c210f] shadow-xs'
                          : 'bg-[#fffdf8] text-[#4a2e16] border-[#d6b892] hover:bg-[#fef3c7]'
                      }`}
                    >
                      {hs.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 2. Hair Color & Outfit Color */}
            <div className="grid sm:grid-cols-2 gap-3">
              <div className="p-3.5 rounded-xl parchment-card space-y-2">
                <div className="text-xs font-black text-[#5c381e]">2. 髮色色票</div>
                <div className="grid grid-cols-2 gap-1.5">
                  {HAIR_COLOR_OPTIONS.map((hc) => {
                    const active = style.hairColorId === hc.id;
                    return (
                      <button
                        key={hc.id}
                        type="button"
                        onClick={() => update({ hairColorId: hc.id })}
                        className={`flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-xs font-extrabold border-2 transition cursor-pointer ${
                          active
                            ? 'bg-[#fef3c7] text-[#241309] border-[#b45309]'
                            : 'bg-[#fffdf8] text-[#4a2e16] border-[#dec39b] hover:bg-[#fdf6e7]'
                        }`}
                      >
                        <span
                          className="w-4 h-4 rounded-full border border-black/30 shrink-0"
                          style={{ background: `linear-gradient(135deg, ${hc.hairHi}, ${hc.hair})` }}
                        />
                        <span className="truncate">{hc.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="p-3.5 rounded-xl parchment-card space-y-2">
                <div className="text-xs font-black text-[#5c381e]">3. 偵探制服配色</div>
                <div className="grid grid-cols-2 gap-1.5">
                  {OUTFIT_COLOR_OPTIONS.map((oc) => {
                    const active = style.outfitColorId === oc.id;
                    return (
                      <button
                        key={oc.id}
                        type="button"
                        onClick={() => update({ outfitColorId: oc.id })}
                        className={`flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-xs font-extrabold border-2 transition cursor-pointer ${
                          active
                            ? 'bg-[#fef3c7] text-[#241309] border-[#b45309]'
                            : 'bg-[#fffdf8] text-[#4a2e16] border-[#dec39b] hover:bg-[#fdf6e7]'
                        }`}
                      >
                        <span
                          className="w-4 h-4 rounded-full border border-black/30 shrink-0"
                          style={{ background: `linear-gradient(135deg, ${oc.outfitMain}, ${oc.outfitTrim})` }}
                        />
                        <span className="truncate">{oc.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* 3. Signature Accessories */}
            <div className="p-3.5 rounded-xl parchment-card space-y-2">
              <div className="text-xs font-black text-[#5c381e]">4. 專屬配件（2D 校園精靈同步配戴！）</div>
              <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                {ACCESSORY_OPTIONS.map((acc) => {
                  const active = style.accessory === acc.id;
                  return (
                    <button
                      key={acc.id}
                      type="button"
                      onClick={() => update({ accessory: acc.id })}
                      className={`flex flex-col items-center justify-center gap-1 py-2 px-1.5 rounded-xl text-xs font-extrabold border-2 transition cursor-pointer ${
                        active
                          ? 'bg-[#6b3e26] text-[#fffbeb] border-[#3c210f] shadow-xs'
                          : 'bg-[#fffdf8] text-[#4a2e16] border-[#d6b892] hover:bg-[#fef3c7]'
                      }`}
                    >
                      <span className="text-lg leading-none">{acc.emoji}</span>
                      <span>{acc.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 4. Pet Followers */}
            <div className="p-3.5 rounded-xl parchment-card space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-black text-[#5c381e] flex items-center gap-1.5">
                  <PawPrint className="w-4 h-4 text-[#b45309]" />
                  <span>5. 校園跟班小夥伴（會跟在你身後一起跑圖！）</span>
                </span>
                <span className="px-2 py-0.5 rounded-md bg-[#6b3e26] text-[#fde68a] text-[11px] font-black">
                  已解鎖 {unlockedPetCount} / 5 隻
                </span>
              </div>
              <div className="grid sm:grid-cols-2 gap-2">
                {PET_FOLLOWERS.map((pet) => {
                  const unlocked = pet.isUnlocked(records);
                  const active = style.petId === pet.id;
                  return (
                    <button
                      key={pet.id}
                      type="button"
                      disabled={!unlocked}
                      onClick={() => {
                        if (!unlocked) return;
                        soundFX.play('confirm', 0.38);
                        onChangeStyle({ ...style, petId: pet.id });
                      }}
                      className={`p-2.5 rounded-xl border-2 text-left flex items-start gap-2.5 transition ${
                        active
                          ? 'bg-[#fef3c7] border-[#b45309] shadow-xs cursor-pointer'
                          : unlocked
                          ? 'bg-[#fffdf8] border-[#d6b892] hover:bg-[#fdf6e7] cursor-pointer'
                          : 'bg-[#efe0c2]/75 border-[#cbb28c] opacity-75 cursor-not-allowed'
                      }`}
                    >
                      <div
                        className="w-10 h-10 rounded-xl flex items-center justify-center text-xl shrink-0 border-2 border-[#5c381e]/30"
                        style={{
                          backgroundColor: unlocked ? `${pet.accentColor}22` : '#d6c3a5',
                        }}
                      >
                        {unlocked ? pet.emoji : <Lock className="w-4 h-4 text-[#7a5638]" />}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-1">
                          <span className="text-xs font-black text-[#241309] truncate">
                            {pet.name}
                          </span>
                          {active && (
                            <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-[#277c52] text-white text-[10px] font-black shrink-0">
                              <Check className="w-2.5 h-2.5" />
                              跟隨中
                            </span>
                          )}
                        </div>
                        <p className="text-[11px] text-[#593a1f] leading-snug mt-0.5">
                          {unlocked ? pet.tagline : `🔒 ${pet.unlockHint}`}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
