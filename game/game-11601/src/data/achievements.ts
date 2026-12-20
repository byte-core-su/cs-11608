import { CharacterId, MissionRecord } from '../types/game';

export interface AchievementDef {
  id: string;
  title: string;
  description: string;
  icon: string;
  tier: 'bronze' | 'silver' | 'gold' | 'legend';
}

export const ACHIEVEMENTS: AchievementDef[] = [
  {
    id: 'first_clear',
    title: '初出茅廬的探員',
    description: '成功通過任意 1 個主線或支線任務',
    icon: '🔰',
    tier: 'bronze',
  },
  {
    id: 'fashion_agent',
    title: '百變偵探風格',
    description: '自訂並切換過自己的學園探員頭像',
    icon: '🎨',
    tier: 'bronze',
  },
  {
    id: 'bookworm',
    title: '法典活字典',
    description: '主動查閱「學園重點手冊」累計達 3 次以上',
    icon: '📘',
    tier: 'bronze',
  },
  {
    id: 'perfect_star',
    title: '零失誤完美審判',
    description: '在任一關卡取得 100 分滿分三星（零失誤、無提示）',
    icon: '⭐',
    tier: 'silver',
  },
  {
    id: 'speed_runner',
    title: '電光火石推理',
    description: '於 45 秒內零失誤閃電通關任一任務',
    icon: '⚡',
    tier: 'silver',
  },
  {
    id: 'ethics_master',
    title: '數位秩序守護者',
    description: '完成第一章《資訊倫理》全主線（M01～M04）',
    icon: '🛡️',
    tier: 'silver',
  },
  {
    id: 'tank_ace',
    title: '裝甲戰車王牌',
    description: '完成《戰車王》系列雙關卡（M11、M12）',
    icon: '🎯',
    tier: 'silver',
  },
  {
    id: 'card_magician',
    title: '雙清單洗牌魔術師',
    description: '攻克榮譽支線 S02《撲克雙清單洗牌術》',
    icon: '🃏',
    tier: 'silver',
  },
  {
    id: 'piano_maestro',
    title: '學園電子琴調音師',
    description: '完成 M14 白鍵定位與 S03 黑鍵跨空位挑戰',
    icon: '🎹',
    tier: 'gold',
  },
  {
    id: 'scratch_architect',
    title: 'Scratch 首席工程師',
    description: '完成第二章《進階程式設計》全主線（M05～M14）',
    icon: '💻',
    tier: 'gold',
  },
  {
    id: 'iron_judge',
    title: '鐵面無私審判長',
    description: '完成第三章《資訊科技法律》全主線（M15～M19）',
    icon: '⚖️',
    tier: 'gold',
  },
  {
    id: 'boss_slayer',
    title: '終結幽靈 Zero',
    description: '攻克期末跨章節總決戰 M20《資安全面防衛》',
    icon: '🔥',
    tier: 'gold',
  },
  {
    id: 'side_explorer',
    title: '榮譽支線全探索',
    description: '全數征服 S01～S06 六大進階挑戰支線',
    icon: '💎',
    tier: 'legend',
  },
  {
    id: 'grand_master',
    title: '11601 數位秩序傳說',
    description: '全 20 主線制霸，晉升資安特勤局首席審判長',
    icon: '👑',
    tier: 'legend',
  },
];

export interface CharacterCodexEntry {
  id: CharacterId;
  name: string;
  title: string;
  chapter: string;
  bio: string;
  quote: string;
}

export const CHARACTER_CODEX: CharacterCodexEntry[] = [
  {
    id: 'commander_lin',
    name: '林嵐 總指揮官',
    title: '資安特勤局局長',
    chapter: '全學期登場',
    bio: '冷靜果斷的學園資安特勤局總指揮，精通資訊倫理、Scratch 演算法與刑事法律，總在關鍵時刻給予探員精準指引。',
    quote: '「維繫資訊社會秩序，必須兼具內在自律的良知與外在他律的規範！」',
  },
  {
    id: 'admin_chen',
    name: '陳老師',
    title: '資訊組系統管理員 ＆ 程式教官',
    chapter: 'Ch.1 ～ Ch.3',
    bio: '嚴守個資保密切結書的學校系統管理員，同時也是帶隊實作 Scratch 清單、角色變數與分身演算法的幕後導師。',
    quote: '「系統管理員權限越大，保護全校師生個資的職業倫理責任就越重！」',
  },
  {
    id: 'judge_ai',
    name: '智核 Judge-Core',
    title: '特勤法規輔助 AI',
    chapter: 'Ch.1 ＆ Ch.3',
    bio: '建置於大型語言模型（LLM）之上的學園法庭輔助精靈，專精 PAPA 理論、刑法電腦犯罪與歐盟／臺灣 AI 法規檢索。',
    quote: '「提醒探員：生成式 AI 可能發生錯誤，重要資訊務必再次查核！」',
  },
  {
    id: 'hacker_zero',
    name: '幽靈駭客 Zero',
    title: '跨國網軍首腦（期末 Boss）',
    chapter: 'Ch.3 ＆ Boss',
    bio: '專精製作犯罪木馬程式與釣魚連結的神祕駭客，企圖入侵公務機關伺服器，卻踢到刑法第 361 與 362 條非告訴乃論的鐵板。',
    quote: '「什麼？！第 361 條跟第 362 條竟然是非告訴乃論？！」',
  },
  {
    id: 'coach_wu',
    name: '吳老師',
    title: '體育科任老師',
    chapter: 'Ch.2（M09）',
    bio: '陽光熱血的體育老師，委託特勤局修復「重複抽到 14 號同學」的搬器材抽籤程式。',
    quote: '「每次抽出一位同學就把他從清單刪除，全班就服氣啦！」',
  },
  {
    id: 'student_boy',
    name: '阿凱同學',
    title: '八年級學生',
    chapter: 'Ch.1（M01、M02、S01）',
    bio: '好奇心旺盛的國中生，曾因想偷查同學期末成績及隨手轉傳陌生遊戲點數連結而被特勤局上了一課。',
    quote: '「原來未經求證的免費點數連結千萬不能隨手轉發！」',
  },
  {
    id: 'liru',
    name: '麗茹',
    title: '專題小組組長',
    chapter: 'Ch.1（M02）',
    bio: '做事認真的八年級組長，經歷群組風暴後學會運用網路禮儀私訊溝通，並寫出主旨明確、完整署名的正式郵件。',
    quote: '「寄出正式信件前，主旨、內文與署名都要再三檢查！」',
  },
  {
    id: 'dazhi',
    name: '大智',
    title: '熱愛遊戲的八年級學生',
    chapter: 'Ch.1 ～ Ch.2',
    bio: '脖子總是掛著耳機的電玩迷，在學會不公開私人截圖與創用 CC 授權後，更跟著大家破解了分身編號之謎。',
    quote: '「原來分身要配角色變數，10 隻小貓才不會全變成 10 號！」',
  },
  {
    id: 'xiaohua',
    name: '小華／曉玲',
    title: '八年級友善班長',
    chapter: 'Ch.1（M02、M03）',
    bio: '班上最細心溫柔的班長，懂得區分「家中欣賞屬合理使用」與「未獲授權不得轉傳」的著作權紅線。',
    quote: '「先冷靜下來溝通，再一起研究畫作與合理使用範圍吧！」',
  },
  {
    id: 'aqiang',
    name: '阿強',
    title: '衝動調皮的八年級學生',
    chapter: 'Ch.3（M15、M20）',
    bio: '為了拿遊戲付費造型而猜中同學生日密碼登入帳號，深刻體會到《刑法》第 358 條入侵電腦罪的法律紅線。',
    quote: '「就算對方把密碼設成生日，未經授權登入還是違法啊……」',
  },
  {
    id: 'xiaomei',
    name: '小美',
    title: '八年級學生',
    chapter: 'Ch.3（M15）',
    bio: '趁班長未登出電腦偷偷複製作業檔案，在法庭上學會「就算沒刪原檔，無故取得電磁紀錄同樣觸犯刑法第 359 條」。',
    quote: '「原來只是按複製（Copy）也算無故取得他人電磁紀錄！」',
  },
  {
    id: 'lingling',
    name: '鈴鈴',
    title: '網路賣家學生',
    chapter: 'Ch.3（M16）',
    bio: '原本好心想把沒拆封的隱形眼鏡上網出清，卻因此認識到醫療器材嚴禁民眾於網路私自販賣的行政罰鍰規定。',
    quote: '「隱形眼鏡屬於醫療器材，真的不能隨便上網拍賣！」',
  },
  {
    id: 'xiaobo',
    name: '小波',
    title: '學生影音創作者',
    chapter: 'Ch.3（M17）',
    bio: '熱愛剪片的自媒體新手，在影片下架事件後理解了《著作權法》對重製、改作與意圖牟利加重刑度的嚴格規範。',
    quote: '「真心喜歡作品，就更應該尊重原創、先取得正式授權！」',
  },
  {
    id: 'toby',
    name: '托比',
    title: '電信公司年輕員工',
    chapter: 'Ch.3（M18）',
    bio: '因一時義氣幫朋友偷查客戶住址，引爆《個人資料保護法》非公務機關民、刑、行政三責俱罰的經典案例。',
    quote: '「以為只是小 case，沒想到違反特定目的外利用代價這麼大！」',
  },
];

const ACH_STORAGE_PREFIX = 'cb11601_achievements_';
const META_STORAGE_KEY = 'cb11601_player_meta_v1';

export interface PlayerMetaStats {
  handbookOpens: number;
  avatarChanged: boolean;
}

export function getPlayerMetaStats(): PlayerMetaStats {
  try {
    const raw = localStorage.getItem(META_STORAGE_KEY);
    if (raw) {
      const p = JSON.parse(raw) as Partial<PlayerMetaStats>;
      return {
        handbookOpens: p.handbookOpens ?? 0,
        avatarChanged: !!p.avatarChanged,
      };
    }
  } catch {
    // ignore
  }
  return { handbookOpens: 0, avatarChanged: false };
}

export function savePlayerMetaStats(next: PlayerMetaStats): void {
  try {
    localStorage.setItem(META_STORAGE_KEY, JSON.stringify(next));
  } catch {
    // ignore
  }
}

export function getUnlockedAchievementIds(studentKey: string): string[] {
  try {
    const raw = localStorage.getItem(`${ACH_STORAGE_PREFIX}${studentKey}`);
    if (raw) return JSON.parse(raw) as string[];
  } catch {
    // ignore
  }
  return [];
}

export function saveUnlockedAchievementIds(studentKey: string, ids: string[]): void {
  try {
    localStorage.setItem(`${ACH_STORAGE_PREFIX}${studentKey}`, JSON.stringify(ids));
  } catch {
    // ignore
  }
}

export function evaluateAchievements(
  records: Record<string, MissionRecord>,
  meta: PlayerMetaStats,
  latestRun?: { score: number; durationSec: number; mistakes: number; hintsUsed: number }
): string[] {
  const earned = new Set<string>();
  const doneIds = Object.keys(records);

  if (doneIds.length >= 1) earned.add('first_clear');
  if (meta.avatarChanged) earned.add('fashion_agent');
  if (meta.handbookOpens >= 3) earned.add('bookworm');

  if (
    Object.values(records).some((r) => r.score >= 100) ||
    (latestRun && latestRun.score >= 100 && latestRun.mistakes === 0 && latestRun.hintsUsed === 0)
  ) {
    earned.add('perfect_star');
  }

  if (latestRun && latestRun.durationSec <= 45 && latestRun.mistakes === 0) {
    earned.add('speed_runner');
  }

  const hasAll = (ids: string[]) => ids.every((id) => !!records[id]);
  if (hasAll(['M01', 'M02', 'M03', 'M04'])) earned.add('ethics_master');
  if (hasAll(['M11', 'M12'])) earned.add('tank_ace');
  if (records['S02']) earned.add('card_magician');
  if (hasAll(['M14', 'S03'])) earned.add('piano_maestro');
  if (hasAll(['M05', 'M06', 'M07', 'M08', 'M09', 'M10', 'M11', 'M12', 'M13', 'M14'])) {
    earned.add('scratch_architect');
  }
  if (hasAll(['M15', 'M16', 'M17', 'M18', 'M19'])) earned.add('iron_judge');
  if (records['M20']) earned.add('boss_slayer');
  if (hasAll(['S01', 'S02', 'S03', 'S04', 'S05', 'S06'])) earned.add('side_explorer');
  if (
    hasAll(
      Array.from({ length: 20 }, (_, i) => `M${String(i + 1).padStart(2, '0')}`)
    )
  ) {
    earned.add('grand_master');
  }

  return Array.from(earned);
}
