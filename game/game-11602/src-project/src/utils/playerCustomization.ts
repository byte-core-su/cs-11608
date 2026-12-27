import { RecordsMap } from '../types/game';

export type PlayerHairStyle = 'spiky' | 'short' | 'ponytail' | 'bob' | 'sidepart';
export type PlayerAccessory =
  | 'detective_hat'
  | 'goggles'
  | 'star_pin'
  | 'headset'
  | 'beret'
  | 'scarf';
export type PetFollowerId =
  | 'none'
  | 'pixel_cat'
  | 'code_bot'
  | 'media_owl'
  | 'algo_fox'
  | 'truth_sprite';

export interface PlayerStyleConfig {
  hairStyle: PlayerHairStyle;
  hairColorId: string;
  outfitColorId: string;
  accessory: PlayerAccessory;
  petId: PetFollowerId;
}

export const HAIR_STYLE_OPTIONS: Array<{ id: PlayerHairStyle; label: string }> = [
  { id: 'spiky', label: '活力短髮' },
  { id: 'short', label: '俐落學生頭' },
  { id: 'ponytail', label: '元氣馬尾' },
  { id: 'bob', label: '清爽鮑伯' },
  { id: 'sidepart', label: '神探旁分' },
];

export const HAIR_COLOR_OPTIONS: Array<{ id: string; label: string; hair: string; hairHi: string }> = [
  { id: 'cocoa', label: '經典可可', hair: '#3b2416', hairHi: '#6b4228' },
  { id: 'navy', label: '深夜海軍', hair: '#1e293b', hairHi: '#475569' },
  { id: 'violet', label: '星夜紫羅', hair: '#4c1d95', hairHi: '#7c3aed' },
  { id: 'amber', label: '活力赤橘', hair: '#9a3412', hairHi: '#ea580c' },
  { id: 'forest', label: '森野翡翠', hair: '#14532d', hairHi: '#16a34a' },
  { id: 'silver', label: '銀白神探', hair: '#64748b', hairHi: '#cbd5e1' },
];

export const OUTFIT_COLOR_OPTIONS: Array<{
  id: string;
  label: string;
  outfitMain: string;
  outfitTrim: string;
}> = [
  { id: 'oak', label: '古典偵探棕', outfitMain: '#92400e', outfitTrim: '#fbbf24' },
  { id: 'royal', label: '皇家學院藍', outfitMain: '#1d4ed8', outfitTrim: '#93c5fd' },
  { id: 'emerald', label: '森野調查綠', outfitMain: '#15803d', outfitTrim: '#bbf7d0' },
  { id: 'plum', label: '幻夜星塵紫', outfitMain: '#6b21a8', outfitTrim: '#fde047' },
  { id: 'crimson', label: '熱血赤紅', outfitMain: '#b91c1c', outfitTrim: '#fde68a' },
  { id: 'slate', label: '酷炫炭黑', outfitMain: '#1e293b', outfitTrim: '#38bdf8' },
];

export const ACCESSORY_OPTIONS: Array<{ id: PlayerAccessory; label: string; emoji: string }> = [
  { id: 'detective_hat', label: '偵探帽', emoji: '🎩' },
  { id: 'goggles', label: '護目鏡', emoji: '🥽' },
  { id: 'star_pin', label: '星形髮夾', emoji: '⭐' },
  { id: 'headset', label: '電競耳麥', emoji: '🎧' },
  { id: 'beret', label: '貝雷帽', emoji: '🎨' },
  { id: 'scarf', label: '偵探領巾', emoji: '🧣' },
];

export interface PetFollowerDef {
  id: PetFollowerId;
  name: string;
  emoji: string;
  tagline: string;
  unlockHint: string;
  accentColor: string;
  isUnlocked: (records: RecordsMap) => boolean;
}

const L04_IDS = ['M01', 'M02', 'M03', 'M04', 'M05', 'M06'] as const;
const L05_IDS = ['M07', 'M08', 'M09', 'M10', 'M11', 'M12'] as const;
const L06_IDS = ['M13', 'M14', 'M15', 'M16', 'M17', 'M18', 'M19'] as const;

export const PET_FOLLOWERS: PetFollowerDef[] = [
  {
    id: 'pixel_cat',
    name: '橘貓小探員',
    emoji: '🐱',
    tagline: '偵探社吉祥物，會蹦蹦跳跳跟在你身後巡邏校園！',
    unlockHint: '初始免費贈送',
    accentColor: '#f59e0b',
    isUnlocked: () => true,
  },
  {
    id: 'code_bot',
    name: '模組小機兵',
    emoji: '🤖',
    tagline: '自帶發光天線的浮空程式無人機，研發室最強搭檔。',
    unlockHint: '完成 L04 全部主線（M01～M06）解鎖',
    accentColor: '#0ea5e9',
    isUnlocked: (r) => L04_IDS.every((id) => Boolean(r[id])),
  },
  {
    id: 'media_owl',
    name: '真相貓頭鷹',
    emoji: '🦉',
    tagline: '能一眼識破假訊息的夜視小貓頭鷹，圖書媒體館之星。',
    unlockHint: '完成 L05 全部主線（M07～M12）解鎖',
    accentColor: '#16a34a',
    isUnlocked: (r) => L05_IDS.every((id) => Boolean(r[id])),
  },
  {
    id: 'algo_fox',
    name: '演算法赤狐',
    emoji: '🦊',
    tagline: '身手敏捷如二元搜尋的靈巧赤狐，桌遊社傳說夥伴。',
    unlockHint: '完成 L06 全部主線（M13～M19）解鎖',
    accentColor: '#ea580c',
    isUnlocked: (r) => L06_IDS.every((id) => Boolean(r[id])),
  },
  {
    id: 'truth_sprite',
    name: '真相水晶精靈',
    emoji: '💎',
    tagline: '散發星塵拖尾的最高榮譽浮空水晶，全校矚目焦點！',
    unlockHint: '通關 M20 期末總驗收解鎖',
    accentColor: '#a855f7',
    isUnlocked: (r) => Boolean(r.M20),
  },
  {
    id: 'none',
    name: '獨自行動',
    emoji: '🕵️',
    tagline: '暫不攜帶跟班，享受單人秘密潛行感。',
    unlockHint: '隨時可切換',
    accentColor: '#78716c',
    isUnlocked: () => true,
  },
];

export const DEFAULT_PLAYER_STYLE: PlayerStyleConfig = {
  hairStyle: 'spiky',
  hairColorId: 'cocoa',
  outfitColorId: 'oak',
  accessory: 'detective_hat',
  petId: 'pixel_cat',
};

const STORAGE_PREFIX = 'ccd_11602_player_style_v1_';

export function loadPlayerStyle(studentKey: string): PlayerStyleConfig {
  try {
    const raw = localStorage.getItem(`${STORAGE_PREFIX}${studentKey}`);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<PlayerStyleConfig>;
      return {
        hairStyle: parsed.hairStyle || DEFAULT_PLAYER_STYLE.hairStyle,
        hairColorId: parsed.hairColorId || DEFAULT_PLAYER_STYLE.hairColorId,
        outfitColorId: parsed.outfitColorId || DEFAULT_PLAYER_STYLE.outfitColorId,
        accessory: parsed.accessory || DEFAULT_PLAYER_STYLE.accessory,
        petId: parsed.petId || DEFAULT_PLAYER_STYLE.petId,
      };
    }
  } catch {
    // ignore
  }
  return { ...DEFAULT_PLAYER_STYLE };
}

export function savePlayerStyle(studentKey: string, style: PlayerStyleConfig): void {
  try {
    localStorage.setItem(`${STORAGE_PREFIX}${studentKey}`, JSON.stringify(style));
  } catch {
    // ignore
  }
}

export function resolvePlayerPalette(style: PlayerStyleConfig) {
  const hc = HAIR_COLOR_OPTIONS.find((h) => h.id === style.hairColorId) || HAIR_COLOR_OPTIONS[0];
  const oc =
    OUTFIT_COLOR_OPTIONS.find((o) => o.id === style.outfitColorId) || OUTFIT_COLOR_OPTIONS[0];
  return {
    hair: hc.hair,
    hairHi: hc.hairHi,
    hairStyle: style.hairStyle,
    outfitMain: oc.outfitMain,
    outfitTrim: oc.outfitTrim,
    accessory: style.accessory,
    isLongHair: style.hairStyle === 'ponytail' || style.hairStyle === 'bob',
  };
}
