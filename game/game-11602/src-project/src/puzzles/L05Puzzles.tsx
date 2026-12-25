import React, { useRef, useState } from 'react';
import { BlockSlot, countEmptySlots } from '../components/BlockKit';
import { soundFX } from '../utils/soundManager';
import { MissionPuzzleProps, PuzzleCompletionPayload } from './L04Puzzles';
import {
  AiSpotlightBanner,
  BullyTypeIcon,
  FactCheckConsoleBanner,
  LegalDetectiveBanner,
  MediaEraIcon,
  RescueShieldBanner,
  ScreenTimeChartVisual,
  SocialPostIllustration,
  SpeechJusticeBanner,
} from '../components/PuzzleIllustrations';
import { DramaticSlashBanner, InkStampOverlay } from '../components/GameFeelFX';
import { CheckCircle2, PhoneCall, Search, ShieldAlert, Sparkles } from 'lucide-react';

function useSocialTracker() {
  const [mistakes, setMistakes] = useState(0);
  const [wrongTags, setWrongTags] = useState<string[]>([]);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const failCounts = useRef<Record<string, number>>({});

  // 第一次錯：只描述看到的現象，讓學生自己推理；同一處再錯才給完整提示
  const coach = (tag: string, hint: string, seen?: string) => {
    const n = (failCounts.current[tag] || 0) + 1;
    failCounts.current[tag] = n;
    if (n === 1) {
      return `🔎 ${seen || `「${tag}」這裡還不對。`} 先觀察、想一想再改；同一處再錯一次就會出現提示。`;
    }
    return `💡 提示：${hint}`;
  };

  const fail = (tag: string, msg: string, seen?: string) => {
    const empty = countEmptySlots();
    if (empty > 0) {
      soundFX.play('error', 0.3);
      setFeedback({ type: 'err', text: `還有 ${empty} 個空格沒有放積木，先補滿再執行。（這次不扣分）` });
      return;
    }
    soundFX.play('error');
    setMistakes((m) => m + 1);
    setWrongTags((p) => (p.includes(tag) ? p : [...p, tag]));
    setFeedback({ type: 'err', text: coach(tag, msg, seen) });
  };
  const ok = (msg: string) => {
    soundFX.play('confirm');
    setFeedback({ type: 'ok', text: msg });
  };
  const calcScore = () => Math.max(60, 100 - mistakes * 8);
  return { wrongTags, feedback, fail, ok, calcScore };
}

// ==================== M07: 圖書館傳播時光走廊 ====================
const M07Puzzle: React.FC<{ onComplete: (r: PuzzleCompletionPayload) => void }> = ({
  onComplete,
}) => {
  const { wrongTags, feedback, fail, ok, calcScore } = useSocialTracker();
  const [stage, setStage] = useState<1 | 2>(1);

  const orderedEras = [
    { id: 'e1', year: '西元前 131 年', media: '第一份報紙（羅馬每日紀聞）' },
    { id: 'e2', year: '1731 年', media: '英國第一份現代雜誌' },
    { id: 'e3', year: '1910 年', media: '廣播發明（聲音傳播）' },
    { id: 'e4', year: '1930 年', media: '電視發明（影音單向接收）' },
    { id: 'e5', year: '1990 年', media: '網際網路普及化' },
    { id: 'e6', year: '2000 年', media: 'Web 2.0 參與式網路興起' },
    { id: 'e7', year: '現今世代', media: '社群自媒體影音平臺 ＆ AI 時代' },
  ];

  const [pool] = useState(() => [
    orderedEras[3],
    orderedEras[0],
    orderedEras[5],
    orderedEras[1],
    orderedEras[6],
    orderedEras[2],
    orderedEras[4],
  ]);
  const [pickedIds, setPickedIds] = useState<string[]>([]);

  const handlePickEra = (id: string) => {
    const expected = orderedEras[pickedIds.length];
    if (!expected) return;
    if (id === expected.id) {
      const next = [...pickedIds, id];
      setPickedIds(next);
      ok(`正確歸位：【${expected.year}】${expected.media}`);
      if (next.length === orderedEras.length) {
        setTimeout(() => setStage(2), 600);
      }
    } else {
      fail(
        '媒體演進時間軸順序',
        `順序不對喔！第 ${pickedIds.length + 1} 個時期應為「${expected.year}」（報紙 → 雜誌 → 廣播 → 電視 → 網際網路 → Web 2.0 → 自媒體/AI，課本 p.162）。`
      );
    }
  };

  // Stage 2: Media Literacy vs Information Literacy
  const cards = [
    {
      id: 'c1',
      text: '分析新聞影片的拍攝視角、標題是否帶有偏見，並獨立產製負責任的短影音報導',
      ans: 'media',
    },
    {
      id: 'c2',
      text: '做科展時明確知道需要哪些氣象數據，有效運用政府開放資料庫檢索、評估並整理成圖表',
      ans: 'info',
    },
    {
      id: 'c3',
      text: '辨別網紅開箱貼文是否為商業業配廣告，解讀媒體背後傳達的立場與目的',
      ans: 'media',
    },
  ];
  const [cardIdx, setCardIdx] = useState(0);
  const [stage2Done, setStage2Done] = useState(false);

  const handleClassify = (choice: 'media' | 'info') => {
    const cur = cards[cardIdx];
    if (!cur) return;
    if (choice === cur.ans) {
      if (cardIdx + 1 < cards.length) {
        ok('分類正確！繼續下一張素養任務卡！');
        setCardIdx((i) => i + 1);
      } else {
        setStage2Done(true);
        ok('太棒了！媒體素養與資訊素養相輔相成，特展修復完畢！');
      }
    } else {
      fail(
        '媒體素養與資訊素養區辨',
        '提示：「媒體素養」重在解讀、評估、分析與產製媒體訊息；「資訊素養」重在知道何時需要資訊，並有效找尋、評估與正確利用資訊！（課本 p.163）'
      );
    }
  };

  return (
    <div className="space-y-4 text-xs">
      {feedback && (
        <div
          className={`p-2.5 rounded-xl font-bold border ${
            feedback.type === 'ok'
              ? 'bg-[#dcfce7] border-2 border-[#16a34a] text-[#14532d]'
              : 'bg-[#fee2e2] border-2 border-[#dc2626] text-[#7f1d1d]'
          }`}
        >
          {feedback.text}
        </div>
      )}

      <AiSpotlightBanner stage={stage} />

      {stage === 1 ? (
        <div className="space-y-3">
          <div className="p-3 rounded-xl bg-[#fffaf0] border border-emerald-500/30">
            <div className="font-extrabold text-[#166534] mb-2">
              ⏳ 第一階段：請依歷史先後順序（由古至今 1 ➔ 7）點擊下方展板修復傳播時光走廊：
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mb-3">
              {orderedEras.map((e, i) => {
                const filled = pickedIds.includes(e.id);
                return (
                  <div
                    key={e.id}
                    className={`p-2 rounded-lg border text-[11px] flex items-center gap-2 ${
                      filled
                        ? 'bg-[#dcfce7] border-emerald-400 text-[#14532d]'
                        : 'bg-[#fffdf8] border-[#dec39b] text-[#8c6b48]'
                    }`}
                  >
                    <MediaEraIcon eraId={e.id} active={filled} />
                    <div className="min-w-0">
                      <div className="font-black text-[#7c2d12]">#{i + 1} {e.year}</div>
                      <div className="mt-0.5 leading-tight">{filled ? e.media : '（待放入展板）'}</div>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="flex flex-wrap gap-2">
              {pool.map((item) => {
                const used = pickedIds.includes(item.id);
                return (
                  <button
                    key={item.id}
                    type="button"
                    disabled={used}
                    onClick={() => handlePickEra(item.id)}
                    className={`px-3 py-1.5 rounded-xl font-bold border transition cursor-pointer flex items-center gap-1.5 ${
                      used
                        ? 'bg-[#fffaf0] border-[#dec39b] text-[#9c8265] opacity-40'
                        : 'bg-[#efe0c2] hover:bg-[#f5e3c3] border-[#b88b58] text-[#2c1810]'
                    }`}
                  >
                    <MediaEraIcon eraId={item.id} active={used} />
                    <span>{item.media}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          <div className="p-4 rounded-xl bg-[#fffaf0] border border-[#b88b58] space-y-3">
            <div className="flex items-center justify-between">
              <span className="font-extrabold text-[#7c2d12]">
                🧠 第二階段：區分「媒體素養」與「資訊素養」（第 {cardIdx + 1} / {cards.length} 題）
              </span>
              <span className="text-[#7a5638]">課本 p.163</span>
            </div>
            <div className="p-4 rounded-xl bg-[#fffdf8] border border-[#cfa977] text-sm font-bold text-[#2c1810] leading-relaxed">
              「{cards[cardIdx].text}」
            </div>

            {!stage2Done ? (
              <div className="grid sm:grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => handleClassify('media')}
                  className="p-3 rounded-xl bg-[#f3e8ff] hover:bg-[#e9d5ff] border border-[#a855f7]/60 text-left cursor-pointer"
                >
                  <div className="font-extrabold text-[#581c87] text-sm">📺 媒體素養 (Media Literacy)</div>
                  <div className="text-[11px] text-[#5c3d24] mt-0.5">解讀、評估、分析媒體立場與產製媒體內容</div>
                </button>
                <button
                  type="button"
                  onClick={() => handleClassify('info')}
                  className="p-3 rounded-xl bg-[#f5e6c8] hover:bg-[#ebd3a7] border border-[#b45309]/60 text-left cursor-pointer"
                >
                  <div className="font-extrabold text-[#7c2d12] text-sm">🔍 資訊素養 (Information Literacy)</div>
                  <div className="text-[11px] text-[#5c3d24] mt-0.5">知道何時需要資訊，有效找尋、評估與利用資訊</div>
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => onComplete({ score: calcScore(), wrongTags })}
                className="w-full py-2.5 rounded-xl bg-gradient-to-r from-[#16a34a] to-[#15803d] text-white font-extrabold text-sm cursor-pointer"
              >
                <CheckCircle2 className="w-4 h-4 inline mr-1.5" />
                完成 M07 傳播走廊任務
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

// ==================== M08: 校園布告欄：資訊失序分類 ====================
const M08Puzzle: React.FC<{ onComplete: (r: PuzzleCompletionPayload) => void }> = ({
  onComplete,
}) => {
  const { wrongTags, feedback, fail, ok, calcScore } = useSocialTracker();

  const posts = [
    {
      id: 'p1',
      author: '熱心阿姨轉貼（無惡意）',
      content: '【驚！快傳給媽媽看】網傳廚房常見的「T 牌高級鹽」其實不是食用鹽，只能拿來洗蔬果跟醃漬，吃了會傷腎！（經查該產品實為合法食用鹽）',
      truth: 'false',
      malice: 'no',
      category: 'mis',
      hint: '內容與事實不符（虛假），但轉傳者以為是健康提醒「沒有惡意」，屬於「錯誤資訊（mis-information）」！（課本 p.165 案例1）',
    },
    {
      id: 'p2',
      author: '匿名黑粉帳號（蓄意抹黑）',
      content: '【抓到了！】有心人士利用生成式 AI 工具，把知名「X 精品品牌」獨一無二的服飾合成在剛爆出醜聞的爭議歌手 OO 身上散布，企圖打擊品牌股價與形象！',
      truth: 'false',
      malice: 'yes',
      category: 'dis',
      hint: '內容完全虛假（AI 合成造假），且「懷有惡意」想傷害品牌，屬於「不實資訊（dis-information）」！（課本 p.166 案例2）',
    },
    {
      id: 'p3',
      author: '暴怒打卡客（報復公審）',
      content: '【大家去洗一星負評！】我去某老宅咖啡廳只是想摸一下琉璃燈拍照，店員竟然制止我請勿觸碰！這家店態度超惡劣黑心，大家快抵制它倒閉！',
      truth: 'partial',
      malice: 'yes',
      category: 'mal',
      hint: '確實有店員請勿觸碰琉璃燈的「部分事實」，但消費者「懷有惡意」誇大渲染公審抹黑造成店家損失，屬於「惡意資訊（mal-information）」！（課本 p.167 案例3）',
    },
  ];

  const [idx, setIdx] = useState(0);
  const [selTruth, setSelTruth] = useState('');
  const [selMalice, setSelMalice] = useState('');
  const [stampedCat, setStampedCat] = useState<'mis' | 'dis' | 'mal' | null>(null);
  const [done, setDone] = useState(false);

  const cur = posts[idx];

  const handleStamp = (cat: 'mis' | 'dis' | 'mal') => {
    if (stampedCat) return;
    if (selTruth !== cur.truth || selMalice !== cur.malice) {
      fail('資訊失序真偽與惡意分析', `請先正確勾選貼文的「內容真偽」與「有無惡意」！提示：${cur.hint}`);
      return;
    }
    if (cat !== cur.category) {
      fail('Mis/Dis/Mal 分類標籤', cur.hint);
      return;
    }
    soundFX.playStamp();
    setStampedCat(cat);

    if (idx + 1 < posts.length) {
      ok(`砰！第 ${idx + 1} 則貼文蓋章鑑定正確！即將翻閱下一份案件卷宗...`);
      window.setTimeout(() => {
        setStampedCat(null);
        setIdx((i) => i + 1);
        setSelTruth('');
        setSelMalice('');
      }, 780);
    } else {
      setDone(true);
      ok('砰！三則資訊失序案例全數蓋章歸檔！');
    }
  };

  return (
    <div className="space-y-3.5 text-xs">
      {feedback && (
        <div
          className={`p-2.5 rounded-xl font-bold border ${
            feedback.type === 'ok'
              ? 'bg-[#dcfce7] border-2 border-[#16a34a] text-[#14532d]'
              : 'bg-[#fee2e2] border-2 border-[#dc2626] text-[#7f1d1d]'
          }`}
        >
          {feedback.text}
        </div>
      )}

      <div className="p-4 rounded-2xl bg-[#fffaf0] border-2 border-[#cfa977] space-y-3">
        <div className="flex items-center justify-between border-b border-[#dec39b] pb-2">
          <span className="font-extrabold text-[#92400e]">
            📱 社群查核平板 — 貼文案件 {idx + 1} / 3
          </span>
          <span className="text-[#7a5638]">{cur.author}</span>
        </div>

        <div
          className={`relative p-3.5 rounded-xl bg-[#fffdf8] border-2 border-[#cfa977] shadow-inner space-y-2.5 ${
            stampedCat ? 'screen-shake' : ''
          }`}
        >
          {stampedCat && (
            <div className="absolute top-3 right-3 z-20">
              <InkStampOverlay
                label={
                  stampedCat === 'mis'
                    ? 'MIS-INFO'
                    : stampedCat === 'dis'
                    ? 'DIS-INFO'
                    : 'MAL-INFO'
                }
                sublabel={
                  stampedCat === 'mis'
                    ? '錯誤資訊・已歸檔'
                    : stampedCat === 'dis'
                    ? '不實資訊・已封鎖'
                    : '惡意資訊・已標記'
                }
                color={stampedCat === 'mis' ? 'sky' : stampedCat === 'dis' ? 'rose' : 'amber'}
              />
            </div>
          )}
          <div className="flex flex-col sm:flex-row items-center sm:items-start gap-3.5">
            <SocialPostIllustration postId={cur.id} />
            <div className="flex-1 text-sm text-[#2c1810] leading-relaxed font-medium">
              {cur.content}
            </div>
          </div>
          <div className="pt-2 border-t border-[#efe0c2] flex items-center justify-between text-[10px] font-bold text-[#8c6b48]">
            <span>👍 1,204 讚　💬 389 則留言　↪ 512 次轉傳</span>
            <span className="px-2 py-0.5 rounded bg-[#fef3c7] text-[#92400e] border border-[#f59e0b]/50">
              待偵探鑑定真偽與意圖
            </span>
          </div>
        </div>

        <div className="grid sm:grid-cols-2 gap-3">
          <div className="p-2.5 rounded-xl bg-[#fffdf8] border border-[#dec39b]">
            <div className="font-bold text-[#7c2d12] mb-1.5">步驟 ① 判定內容真偽：</div>
            <div className="flex gap-1.5">
              {[
                { id: 'false', label: '完全虛假不實' },
                { id: 'partial', label: '符合部分事實但誇大' },
              ].map((o) => (
                <button
                  key={o.id}
                  type="button"
                  onClick={() => setSelTruth(o.id)}
                  className={`flex-1 py-1.5 px-2 rounded-lg font-bold border cursor-pointer ${
                    selTruth === o.id
                      ? 'bg-[#8b5a2b] border-[#5c381e] text-[#fffbeb]'
                      : 'bg-[#fffaf0] border-[#cfa977] text-[#5c3d24]'
                  }`}
                >
                  {o.label}
                </button>
              ))}
            </div>
          </div>

          <div className="p-2.5 rounded-xl bg-[#fffdf8] border border-[#dec39b]">
            <div className="font-bold text-[#7c2d12] mb-1.5">步驟 ② 判定散布者有無惡意：</div>
            <div className="flex gap-1.5">
              {[
                { id: 'no', label: '無惡意（誤信轉傳）' },
                { id: 'yes', label: '有惡意（蓄意傷害公審）' },
              ].map((o) => (
                <button
                  key={o.id}
                  type="button"
                  onClick={() => setSelMalice(o.id)}
                  className={`flex-1 py-1.5 px-2 rounded-lg font-bold border cursor-pointer ${
                    selMalice === o.id
                      ? 'bg-[#d97706] border-[#92400e] text-[#fffbeb]'
                      : 'bg-[#fffaf0] border-[#cfa977] text-[#5c3d24]'
                  }`}
                >
                  {o.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {!done ? (
          <div>
            <div className="font-bold text-[#5c3d24] mb-1.5">步驟 ③ 蓋上資訊失序分類鑑定章：</div>
            <div className="grid sm:grid-cols-3 gap-2">
              <button
                type="button"
                disabled={Boolean(stampedCat)}
                onClick={() => handleStamp('mis')}
                className="p-2.5 rounded-xl bg-[#eff6ff] hover:bg-[#dbeafe] disabled:opacity-50 border border-sky-400/60 text-left cursor-pointer disabled:cursor-not-allowed"
              >
                <div className="font-black text-[#1e40af]">錯誤資訊 (Mis-info)</div>
                <div className="text-[10px] text-[#5c3d24]">虛假 ＋ 沒有惡意</div>
              </button>
              <button
                type="button"
                disabled={Boolean(stampedCat)}
                onClick={() => handleStamp('dis')}
                className="p-2.5 rounded-xl bg-[#fee2e2] hover:bg-[#fecaca] disabled:opacity-50 border border-rose-400/60 text-left cursor-pointer disabled:cursor-not-allowed"
              >
                <div className="font-black text-[#991b1b]">不實資訊 (Dis-info)</div>
                <div className="text-[10px] text-[#5c3d24]">虛假 ＋ 懷有惡意</div>
              </button>
              <button
                type="button"
                disabled={Boolean(stampedCat)}
                onClick={() => handleStamp('mal')}
                className="p-2.5 rounded-xl bg-[#fef3c7] hover:bg-[#fde68a] disabled:opacity-50 border border-amber-400/60 text-left cursor-pointer disabled:cursor-not-allowed"
              >
                <div className="font-black text-[#92400e]">惡意資訊 (Mal-info)</div>
                <div className="text-[10px] text-[#5c3d24]">部分事實 ＋ 惡意誇大傷害</div>
              </button>
            </div>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => onComplete({ score: calcScore(), wrongTags })}
            className="w-full py-2.5 rounded-xl bg-gradient-to-r from-[#16a34a] to-[#15803d] text-white font-extrabold text-sm cursor-pointer"
          >
            ✅ 完成 M08 布告欄查核結算
          </button>
        )}
      </div>
    </div>
  );
};

// ==================== M09: 闢謠行動：三不二要與查核 ====================
const M09Puzzle: React.FC<{ onComplete: (r: PuzzleCompletionPayload) => void }> = ({
  onComplete,
}) => {
  const { wrongTags, feedback, fail, ok, calcScore } = useSocialTracker();
  const [scanned, setScanned] = useState<string[]>([]);
  const [lensPos, setLensPos] = useState<{ id: string; x: number; y: number } | null>(null);

  const rumors = [
    {
      id: 'r1',
      msg: '群組瘋傳：「每天生吃大蒜就能殺死人體內所有寄生蟲！快轉傳給全家人！」',
      redFlag: '生吃大蒜就能殺死人體內所有寄生蟲',
      scanReport: '【Cofacts 真的假的 ＆ 專家查證】將大蒜汁直接淋在寄生蟲屬於「體外實驗」，並不等同人吃下大蒜能殺死「體內」寄生蟲！切勿隨意轉傳！',
      correctAction: '不散播',
    },
    {
      id: 'r2',
      msg: '陌生簡訊：「恭喜符合政府萬元生活禮金資格！點擊不明網址加入 LINE 群組立即領取！」',
      redFlag: '點擊不明網址加入 LINE 群組',
      scanReport: '【MyGoPen 麥擱騙 ＆ 行政院澄清專區】政府發放禮金有固定管道（直接撥入帳戶或村里辦公處通知），絕不會要求加入不明 LINE 群組！',
      correctAction: '不輕信',
    },
    {
      id: 'r3',
      msg: '同學提議：「我們拍一段影片再用 AI 後製合成學校淹大水的假畫面貼上網衝流量吧！」',
      redFlag: 'AI 後製合成學校淹大水的假畫面',
      scanReport: '【數位公民警示】不可混合真假影像移花接木以假亂真！散布影響公共安寧之謠言恐觸犯《社會秩序維護法》第 63 條！',
      correctAction: '不製造',
    },
    {
      id: 'r4',
      msg: '網路貼文：「聽說今天下午全區突然停水三天？太可怕了快儲水！」',
      redFlag: '聽說今天下午全區突然停水三天',
      scanReport: '【查證指引】記錄訊息來源，直接致電自來水公司或查詢政府官方網站公告確認真實性！',
      correctAction: '要查證',
    },
    {
      id: 'r5',
      msg: '電商平臺發現詐騙集團冒充客服致電消費者「解除分期付款」騙取信用卡資料！',
      redFlag: '冒充客服致電消費者「解除分期付款」',
      scanReport: '【官方應變】相關單位與電商平臺應以最快時間發布反詐騙公告向大眾說明真相！',
      correctAction: '要澄清',
    },
  ];

  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [verified, setVerified] = useState(false);

  const handleScan = (id: string) => {
    soundFX.play('click');
    if (!scanned.includes(id)) setScanned([...scanned, id]);
  };

  const renderHighlightedMsg = (msg: string, redFlag: string, isScanned: boolean) => {
    if (!isScanned) return msg;
    const idx = msg.indexOf(redFlag);
    if (idx === -1) return msg;
    return (
      <>
        {msg.slice(0, idx)}
        <mark className="px-1 py-0.5 rounded bg-[#fef08a] text-[#991b1b] font-black underline decoration-[#dc2626] decoration-wavy">
          {redFlag}
        </mark>
        {msg.slice(idx + redFlag.length)}
      </>
    );
  };

  const handleCheckAll = () => {
    if (scanned.length < 3) {
      fail('未啟動事實查核器', '請至少用🔍放大鏡點選或按「查核掃描」檢視 3 則訊息的 Cofacts / MyGoPen 報告！');
      return;
    }
    for (const r of rumors) {
      if (answers[r.id] !== r.correctAction) {
        fail(
          '三不二要原則配對',
          `請檢查「${r.msg.slice(0, 18)}...」：應對應「${r.correctAction}」！（三不二要：不輕信、不散播、不製造、要查證、要澄清，課本 p.168–169）`
        );
        return;
      }
    }
    setVerified(true);
    ok('完美配對「三不二要」五大防禦行動與查核工具！');
  };

  return (
    <div className="space-y-3 text-xs">
      {feedback && (
        <div
          className={`p-2.5 rounded-xl font-bold border ${
            feedback.type === 'ok'
              ? 'bg-[#dcfce7] border-2 border-[#16a34a] text-[#14532d]'
              : 'bg-[#fee2e2] border-2 border-[#dc2626] text-[#7f1d1d]'
          }`}
        >
          {feedback.text}
        </div>
      )}

      <FactCheckConsoleBanner scannedCount={scanned.length} total={rumors.length} />

      <LegalDetectiveBanner />

      <div className="px-3 py-1.5 rounded-lg bg-[#fef3c7] border border-[#f59e0b]/60 text-[11px] font-bold text-[#78350f]">
        🔍 偵探放大鏡：將游標滑過訊息可疑段落或點擊訊息卡片，即可立即標出可疑紅旗字句並調閱查核報告！
      </div>

      <div className="space-y-2 max-h-[340px] overflow-y-auto pr-1">
        {rumors.map((r) => {
          const isScanned = scanned.includes(r.id);
          const lensHere = lensPos?.id === r.id ? lensPos : null;
          return (
            <div key={r.id} className="p-3 rounded-xl bg-[#fffaf0] border border-[#dec39b] space-y-2">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div
                  data-testid={`rumor-lens-${r.id}`}
                  onClick={() => handleScan(r.id)}
                  onMouseMove={(e) => {
                    const rect = e.currentTarget.getBoundingClientRect();
                    setLensPos({
                      id: r.id,
                      x: e.clientX - rect.left,
                      y: e.clientY - rect.top,
                    });
                  }}
                  onMouseLeave={() => setLensPos((p) => (p?.id === r.id ? null : p))}
                  className="relative flex-1 rounded-lg px-2 py-1 -mx-2 -my-1 cursor-zoom-in overflow-hidden transition hover:bg-[#fef3c7]/50"
                  title="點擊訊息以🔍放大鏡查核可疑處"
                >
                  {lensHere && (
                    <span
                      aria-hidden="true"
                      style={{ left: lensHere.x - 26, top: lensHere.y - 26 }}
                      className="pointer-events-none absolute w-[52px] h-[52px] rounded-full border-3 border-[#d97706] bg-[#fef08a]/25 shadow-md ring-2 ring-white/70"
                    />
                  )}
                  <div className="relative z-10 font-bold text-[#2c1810]">
                    {renderHighlightedMsg(r.msg, r.redFlag, isScanned)}
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleScan(r.id)}
                    className={`px-2.5 py-1 rounded-lg font-bold flex items-center gap-1 border cursor-pointer ${
                      isScanned
                        ? 'bg-[#dcfce7] border-emerald-400 text-[#14532d]'
                        : 'bg-[#f5e3c3] hover:bg-[#ebd1a7] border-[#b45309] text-[#5c381e]'
                    }`}
                  >
                    <Search className="w-3 h-3" />
                    <span>{isScanned ? '已放大查核' : '🔍 放大鏡查核'}</span>
                  </button>

                  <BlockSlot
                    value={answers[r.id] || ''}
                    onChange={(e) => setAnswers({ ...answers, [r.id]: e.target.value })}
                    className="px-2 py-1 rounded-lg bg-[#fffdf8] border border-amber-400/60 text-[#78350f] font-extrabold"
                  >
                    <option value="">-- 三不二要 --</option>
                    <option value="不輕信">不輕信</option>
                    <option value="不散播">不散播</option>
                    <option value="不製造">不製造</option>
                    <option value="要查證">要查證</option>
                    <option value="要澄清">要澄清</option>
                  </BlockSlot>
                </div>
              </div>
              {isScanned && (
                <div className="p-2 rounded-lg bg-[#e6f4ea] border border-emerald-500/30 text-[11px] text-[#14532d]">
                  {r.scanReport}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {!verified ? (
        <button
          type="button"
          onClick={handleCheckAll}
          className="w-full py-2.5 rounded-xl bg-[#16a34a] hover:bg-[#15803d] text-white font-extrabold cursor-pointer"
        >
          送出「三不二要」闢謠行動報告
        </button>
      ) : (
        <button
          type="button"
          onClick={() => onComplete({ score: calcScore(), wrongTags })}
          className="w-full py-2.5 rounded-xl bg-gradient-to-r from-[#16a34a] to-[#15803d] text-white font-extrabold text-sm cursor-pointer"
        >
          ✅ 完成 M09 闢謠行動
        </button>
      )}
    </div>
  );
};

// ==================== M10: 匿名版糾紛：言論自由邊界 ====================
const M10Puzzle: React.FC<{ onComplete: (r: PuzzleCompletionPayload) => void }> = ({
  onComplete,
}) => {
  const { wrongTags, feedback, fail, ok, calcScore } = useSocialTracker();
  const [govRule, setGovRule] = useState('');
  const [netPublic, setNetPublic] = useState('');
  const [case1, setCase1] = useState('');
  const [case2, setCase2] = useState('');
  const [done, setDone] = useState(false);
  const [showSlash, setShowSlash] = useState(false);

  const handleJudge = () => {
    if (govRule !== 'after') {
      fail('事前限制與事後懲罰', '戒嚴時期才採「事前限制」；現今民主國家對言論自由採取「事後懲罰」（發表前不審查干涉，但違法損人須負法律責任，課本 p.170）！');
      return;
    }
    if (netPublic !== 'public') {
      fail('網路公然要件', '網路屬於開放空間，不特定人或多數人得以共見共聞，完全符合法律上「公然」的要件！（課本 p.171）');
      return;
    }
    if (case1 !== 'insult') {
      fail('公然侮辱罪判定', '在公開匿名版對特定人進行未指涉具體事實的「抽象謾罵、侮辱字眼」，構成刑法「公然侮辱罪」！（課本 p.171）');
      return;
    }
    if (case2 !== 'defame') {
      fail(
        '誹謗罪私下傳述要件',
        '極重要考點（課本 p.171）：意圖散布於眾而指摘傳述足以毀損他人名譽之「具體事實」（如捏造某人偷班費作弊），即使「私下傳訊給多位同學（不以公開為必要）」依然構成「誹謗罪」！'
      );
      return;
    }
    setDone(true);
    soundFX.playObjection();
    setShowSlash(true);
    ok('精準釐清言論自由邊界與公然侮辱／誹謗罪要件！');
  };

  return (
    <div className={`space-y-3 text-xs ${showSlash ? 'screen-shake' : ''}`}>
      {showSlash && (
        <DramaticSlashBanner
          title="⚖️ 異議成立！"
          subtitle="精準劃定言論自由邊界：公然侮辱 ✕ 誹謗罪無所遁形！"
          tone="gold"
          onDone={() => setShowSlash(false)}
        />
      )}
      {feedback && (
        <div
          className={`p-2.5 rounded-xl font-bold border ${
            feedback.type === 'ok'
              ? 'bg-[#dcfce7] border-2 border-[#16a34a] text-[#14532d]'
              : 'bg-[#fee2e2] border-2 border-[#dc2626] text-[#7f1d1d]'
          }`}
        >
          {feedback.text}
        </div>
      )}

      <SpeechJusticeBanner />

      <div className="grid md:grid-cols-2 gap-3">
        <div className="p-3.5 rounded-xl bg-[#fffaf0] border border-[#dec39b] space-y-2">
          <div className="font-extrabold text-[#7c2d12]">① 現今民主國家對言論自由的規範方式為？</div>
          <BlockSlot
            value={govRule}
            onChange={(e) => setGovRule(e.target.value)}
            className="w-full p-2 rounded-lg bg-[#fffdf8] border border-[#cfa977] text-[#2c1810] font-bold"
          >
            <option value="">-- 請選擇 --</option>
            <option value="before">事前限制（發文前須送政府審查核准）</option>
            <option value="after">事後懲罰（事前不干涉，但觸法侵害他人須負法律責任）</option>
            <option value="none">完全無限制（在網路上罵人造謠都免責）</option>
          </BlockSlot>
        </div>

        <div className="p-3.5 rounded-xl bg-[#fffaf0] border border-[#dec39b] space-y-2">
          <div className="font-extrabold text-[#7c2d12]">② 網路開放留言板在法律空間認定上屬於？</div>
          <BlockSlot
            value={netPublic}
            onChange={(e) => setNetPublic(e.target.value)}
            className="w-full p-2 rounded-lg bg-[#fffdf8] border border-[#cfa977] text-[#2c1810] font-bold"
          >
            <option value="">-- 請選擇 --</option>
            <option value="private">純私人日記空間，無法律適用</option>
            <option value="public">符合「公然」要件（不特定人或多數人得以共見共聞）</option>
          </BlockSlot>
        </div>
      </div>

      <div className="p-3.5 rounded-xl bg-[#fffaf0] border border-rose-500/30 space-y-3">
        <div className="font-extrabold text-[#991b1b]">⚖️ 匿名版案例法庭裁決（課本 p.171）：</div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-2.5 rounded-lg bg-[#fffdf8] border border-[#dec39b]">
          <span>
            <strong>案件 A</strong>：阿強在公開校園版點名小華，連續張貼「笨蛋、垃圾」等<strong>抽象謾罵字眼</strong>侮辱人格。
          </span>
          <BlockSlot
            value={case1}
            onChange={(e) => setCase1(e.target.value)}
            className="px-2.5 py-1.5 rounded bg-[#fffaf0] border border-rose-400 text-[#2c1810] font-bold shrink-0"
          >
            <option value="">-- 判定罪名 --</option>
            <option value="insult">公然侮辱罪</option>
            <option value="defame">誹謗罪</option>
            <option value="free">言論自由無罪</option>
          </BlockSlot>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-2.5 rounded-lg bg-[#fffdf8] border border-[#dec39b]">
          <span>
            <strong>案件 B</strong>：小杰意圖散布於眾，用私訊向十幾位同學傳述「小華昨天偷拿班費還考試作弊」之<strong>虛構具體事實</strong>毀損名譽。
          </span>
          <BlockSlot
            value={case2}
            onChange={(e) => setCase2(e.target.value)}
            className="px-2.5 py-1.5 rounded bg-[#fffaf0] border border-rose-400 text-[#2c1810] font-bold shrink-0"
          >
            <option value="">-- 判定罪名 --</option>
            <option value="insult">公然侮辱罪</option>
            <option value="defame">誹謗罪</option>
            <option value="free">私訊不算公開所以無罪</option>
          </BlockSlot>
        </div>
      </div>

      {!done ? (
        <button
          type="button"
          onClick={handleJudge}
          className="w-full py-2.5 rounded-xl bg-[#16a34a] hover:bg-[#15803d] text-white font-extrabold cursor-pointer"
        >
          提交法治顧問裁決書
        </button>
      ) : (
        <button
          type="button"
          onClick={() => onComplete({ score: calcScore(), wrongTags })}
          className="w-full py-2.5 rounded-xl bg-gradient-to-r from-[#16a34a] to-[#15803d] text-white font-extrabold text-sm cursor-pointer"
        >
          ✅ 完成 M10 匿名版調解任務
        </button>
      )}
    </div>
  );
};

// ==================== M11: 輔導室救援：反網路霸凌 ====================
const M11Puzzle: React.FC<{ onComplete: (r: PuzzleCompletionPayload) => void }> = ({
  onComplete,
}) => {
  const { wrongTags, feedback, fail, ok, calcScore } = useSocialTracker();
  const [stage, setStage] = useState<1 | 2>(1);

  const bullyActs = [
    { id: 'b1', desc: '小花用 AI 變造合成小米的得獎畫作，貼上網誣指小米抄襲', ans: 'image' },
    { id: 'b2', desc: '小花連續傳手機簡訊威脅小米：「敢去跟老師講就讓妳好看！」', ans: 'threat' },
    { id: 'b3', desc: '網友在貼文底下留下大量歧視、嘲笑與惡毒批評文字', ans: 'mock' },
    { id: 'b4', desc: '小花建立「反小米小團體」散布負面訊息，讓班上同學排斥孤立小米', ans: 'isolate' },
  ];
  const [typesMap, setTypesMap] = useState<Record<string, string>>({});

  // Stage 2: Rescue SOP Order + 1953 Hotline
  const sopSteps = [
    { id: 's1', text: '留下「畫面截圖」完整保留霸凌對話與合成圖證據' },
    { id: 's2', text: '立即「封鎖」持續傳送恐嚇威脅的電子郵件或帳號' },
    { id: 's3', text: '勇於求助不沉默，立即告知師長及父母處理' },
    { id: 's4', text: '向學校投訴信箱反映或撥打教育部防制校園霸凌專線' },
  ];
  const [poolSteps] = useState(() => [sopSteps[2], sopSteps[0], sopSteps[3], sopSteps[1]]);
  const [chosenSop, setChosenSop] = useState<string[]>([]);
  const [hotline, setHotline] = useState('');
  const [rescued, setRescued] = useState(false);
  const [showSlash, setShowSlash] = useState(false);

  const handleStage1 = () => {
    for (const b of bullyActs) {
      if (typesMap[b.id] !== b.ans) {
        fail(
          '網路霸凌四大常見型態',
          '請核對課本 p.172–175 四大網路霸凌型態：變造散布圖片＝圖像騷擾；電郵簡訊威脅＝訊息恐嚇；惡毒文字批評＝文字嘲弄；建小團體排擠＝社交孤立！'
        );
        return;
      }
    }
    ok('四大網路霸凌型態全數辨識正確！現在請啟動小米救援 SOP 與反霸凌專線！');
    setStage(2);
  };

  const handlePickSop = (id: string) => {
    const expected = sopSteps[chosenSop.length];
    if (!expected) return;
    if (id === expected.id) {
      soundFX.play('click');
      setChosenSop([...chosenSop, id]);
    } else {
      fail(
        '反霸凌應對證據優先順序',
        `建議先「${expected.text}」！注意：封鎖或刪文前務必先「畫面截圖保留證據」，再封鎖帳號、告知師長父母並撥打專線！（課本 p.176）`
      );
    }
  };

  const handleFinalRescue = () => {
    if (chosenSop.length < 4) {
      fail('救援步驟未排完', '請依序點選完成 4 個反霸凌救援行動卡！');
      return;
    }
    if (hotline.trim() !== '1953') {
      fail(
        '教育部反霸凌專線 1953',
        '號碼錯誤！教育部防制校園霸凌 24 小時免付費投訴專線是「1953」（依舊有善／你救我閃，課本 p.176）！'
      );
      return;
    }
    setRescued(true);
    soundFX.playObjection();
    setShowSlash(true);
    ok('救援成功！證據已完整保全並通報師長與 1953 專線，小米重拾笑容了！');
  };

  return (
    <div className={`space-y-3.5 text-xs ${showSlash ? 'screen-shake' : ''}`}>
      {showSlash && (
        <DramaticSlashBanner
          title="🛡️ 1953 守護啟動！"
          subtitle="截圖存證 ➔ 封鎖 ➔ 告知師長 ➔ 1953 專線救援完成！"
          tone="emerald"
          onDone={() => setShowSlash(false)}
        />
      )}
      {feedback && (
        <div
          className={`p-2.5 rounded-xl font-bold border ${
            feedback.type === 'ok'
              ? 'bg-[#dcfce7] border-2 border-[#16a34a] text-[#14532d]'
              : 'bg-[#fee2e2] border-2 border-[#dc2626] text-[#7f1d1d]'
          }`}
        >
          {feedback.text}
        </div>
      )}

      <AiSpotlightBanner stage={stage} />

      {stage === 1 ? (
        <div className="space-y-2.5">
          <div className="font-extrabold text-[#92400e]">
            🎨 第一階段：調查小米遭霸凌事件（課本 p.174–175 漫畫案例），配對四大網路霸凌型態：
          </div>
          {bullyActs.map((b) => (
            <div
              key={b.id}
              className="p-3 rounded-xl bg-[#fffaf0] border border-[#dec39b] flex flex-col sm:flex-row sm:items-center justify-between gap-2.5"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <BullyTypeIcon id={b.id} />
                <span className="text-[#2c1810] font-medium">{b.desc}</span>
              </div>
              <BlockSlot
                value={typesMap[b.id] || ''}
                onChange={(e) => setTypesMap({ ...typesMap, [b.id]: e.target.value })}
                className="px-2.5 py-1.5 rounded-lg bg-[#fffdf8] border border-amber-400 text-[#78350f] font-bold shrink-0"
              >
                <option value="">-- 選擇霸凌型態 --</option>
                <option value="image">圖像騷擾</option>
                <option value="threat">訊息恐嚇</option>
                <option value="mock">文字嘲弄</option>
                <option value="isolate">社交孤立</option>
              </BlockSlot>
            </div>
          ))}
          <button
            type="button"
            onClick={handleStage1}
            className="w-full py-2.5 rounded-xl bg-amber-600 hover:bg-amber-500 text-white font-extrabold cursor-pointer"
          >
            下一步：排列反霸凌蒐證與專線救援行動 ➔
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          <RescueShieldBanner rescued={rescued} sopCount={chosenSop.length} />

          <div className="p-3 rounded-xl bg-[#fffaf0] border border-[#cfa977] space-y-2">
            <div className="font-extrabold text-[#7c2d12]">
              🛡️ 第二階段：① 點擊卡片排出正確救援順序（已選 {chosenSop.length}/4）：
            </div>
            <div className="grid sm:grid-cols-2 gap-2">
              {poolSteps.map((s) => {
                const order = chosenSop.indexOf(s.id);
                const picked = order !== -1;
                return (
                  <button
                    key={s.id}
                    type="button"
                    disabled={picked}
                    onClick={() => handlePickSop(s.id)}
                    className={`p-2.5 rounded-xl border text-left font-bold cursor-pointer ${
                      picked
                        ? 'bg-[#dcfce7] border-emerald-400 text-[#14532d]'
                        : 'bg-[#fffdf8] border-[#cfa977] hover:border-[#b45309] text-[#2c1810]'
                    }`}
                  >
                    {picked ? `✅ 步驟 ${order + 1}：` : '👉 '} {s.text}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="p-3.5 rounded-xl bg-[#fffaf0] border border-amber-500/40 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <PhoneCall className="w-5 h-5 text-amber-400 shrink-0" />
              <div>
                <div className="font-extrabold text-[#92400e]">② 輸入教育部防制校園霸凌 24 小時免付費專線：</div>
                <div className="text-[11px] text-[#7a5638]">四碼數字專線（課本 p.176 小知識）</div>
              </div>
            </div>
            <input
              type="text"
              maxLength={4}
              value={hotline}
              onChange={(e) => setHotline(e.target.value)}
              placeholder="輸入 4 碼專線"
              className="w-36 px-3 py-2 rounded-xl bg-[#fffdf8] border-2 border-amber-400 text-center text-base font-black tracking-widest text-[#2c1810]"
            />
          </div>

          {!rescued ? (
            <button
              type="button"
              onClick={handleFinalRescue}
              className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold cursor-pointer"
            >
              啟動守護救援專線連線！
            </button>
          ) : (
            <button
              type="button"
              onClick={() => onComplete({ score: calcScore(), wrongTags })}
              className="w-full py-2.5 rounded-xl bg-gradient-to-r from-[#16a34a] to-[#15803d] text-white font-extrabold text-sm cursor-pointer"
            >
              ✅ 完成 M11 輔導室救援任務
            </button>
          )}
        </div>
      )}
    </div>
  );
};

// ==================== M12: 健康中心：網路成癮檢測 ====================
const M12Puzzle: React.FC<{ onComplete: (r: PuzzleCompletionPayload) => void }> = ({
  onComplete,
}) => {
  const { wrongTags, feedback, fail, ok, calcScore } = useSocialTracker();
  const [limitHours, setLimitHours] = useState('');
  const [lvA, setLvA] = useState('');
  const [lvB, setLvB] = useState('');
  const [lvC, setLvC] = useState('');
  const [done, setDone] = useState(false);

  const handleCheck = () => {
    if (limitHours !== '40') {
      fail('每週 40 小時沉迷風險門檻', '心理學家指出：平均每週上網超過「40」小時者，就有較高的網路沉迷風險！（課本 p.178–179）');
      return;
    }
    if (lvA !== 'normal' || lvB !== 'warn' || lvC !== 'danger') {
      fail(
        '臺北市衛生局網路使用習慣三級量表',
        '請對照課本 p.178「網路使用習慣量表」三等級：小安(每週12hr作息規律)＝正常；小廷(每週36hr偶爾熬夜開始超時)＝預警；小凱(每週58hr超過40hr且停網暴躁逃避課業)＝危險！'
      );
      return;
    }
    setDone(true);
    ok('健康檢測報告完全正確！成功協助同學建立健康上網處方！');
  };

  return (
    <div className="space-y-3 text-xs">
      {feedback && (
        <div
          className={`p-2.5 rounded-xl font-bold border ${
            feedback.type === 'ok'
              ? 'bg-[#dcfce7] border-2 border-[#16a34a] text-[#14532d]'
              : 'bg-[#fee2e2] border-2 border-[#dc2626] text-[#7f1d1d]'
          }`}
        >
          {feedback.text}
        </div>
      )}

      <ScreenTimeChartVisual />

      <div className="p-3.5 rounded-xl bg-[#fffaf0] border border-[#5b8a72] flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <span className="font-extrabold text-[#166534]">📊 心理學風險警戒標準（課本 p.178）：</span>
          <span className="text-[#3b2314] ml-1">平均每週上網超過幾小時即具較高網路沉迷風險？</span>
        </div>
        <BlockSlot
          value={limitHours}
          onChange={(e) => setLimitHours(e.target.value)}
          className="px-3 py-1.5 rounded-lg bg-[#fffdf8] border border-[#5b8a72] text-[#2c1810] font-extrabold"
        >
          <option value="">-- 選擇時數 --</option>
          <option value="14">每週 14 小時</option>
          <option value="25">每週 25 小時</option>
          <option value="40">每週 40 小時</option>
          <option value="70">每週 70 小時</option>
        </BlockSlot>
      </div>

      <div className="p-3.5 rounded-xl bg-[#fffaf0] border border-[#dec39b] space-y-2.5">
        <div className="font-extrabold text-[#7c2d12]">
          🏥 依臺北市衛生局「網路使用習慣量表」三等級（正常／預警／危險）進行分級診斷：
        </div>

        {[
          {
            name: '同學 A 小安',
            detail: '平日每天查資料與休閒 1.5 小時、週末每天 2 小時（合計 11.5 小時/週），睡眠與人際互動良好。',
            val: lvA,
            setVal: setLvA,
          },
          {
            name: '同學 B 小廷',
            detail: '平日每天滑短影音 4.5 小時、週末每天 6.5 小時（合計 35.5 小時/週），常比預定時間晚睡，已過度使用網路。',
            val: lvB,
            setVal: setLvB,
          },
          {
            name: '同學 C 小凱',
            detail: '平日每天熬夜打遊戲 6 小時、週末每天 14 小時（合計 58 小時/週 ＞ 40 小時！），一沒網路就焦慮易怒、成績暴跌。',
            val: lvC,
            setVal: setLvC,
          },
        ].map((st) => (
          <div
            key={st.name}
            className="p-2.5 rounded-lg bg-[#fffdf8] border border-[#dec39b] flex flex-col sm:flex-row sm:items-center justify-between gap-2"
          >
            <div>
              <span className="font-extrabold text-[#2c1810]">{st.name}：</span>
              <span className="text-[#5c3d24]">{st.detail}</span>
            </div>
            <BlockSlot
              value={st.val}
              onChange={(e) => st.setVal(e.target.value)}
              className="px-2.5 py-1.5 rounded bg-[#fffaf0] border border-[#b88b58] text-[#2c1810] font-bold shrink-0"
            >
              <option value="">-- 量表分級 --</option>
              <option value="normal">1. 正常（上網行為正常）</option>
              <option value="warn">2. 預警（過度使用網路）</option>
              <option value="danger">3. 危險（病態使用習慣）</option>
            </BlockSlot>
          </div>
        ))}
      </div>

      {!done ? (
        <button
          type="button"
          onClick={handleCheck}
          className="w-full py-2.5 rounded-xl bg-[#16a34a] hover:bg-[#15803d] text-white font-extrabold cursor-pointer"
        >
          開立健康上網檢測處方
        </button>
      ) : (
        <button
          type="button"
          onClick={() => onComplete({ score: calcScore(), wrongTags })}
          className="w-full py-2.5 rounded-xl bg-gradient-to-r from-[#16a34a] to-[#15803d] text-white font-extrabold text-sm cursor-pointer"
        >
          ✅ 完成 M12 健康中心任務
        </button>
      )}
    </div>
  );
};

// ==================== ⭐ S02: 法務偵探：霸凌六大罪責與特別法 ====================
const S02Puzzle: React.FC<{ onComplete: (r: PuzzleCompletionPayload) => void }> = ({
  onComplete,
}) => {
  const { wrongTags, feedback, fail, ok, calcScore } = useSocialTracker();

  const cases = [
    { id: 'l1', act: '人肉搜索並在網路公開他人的身分證字號、住址與電話', law: 'pdpa' },
    { id: 'l2', act: '破解密碼盜用同學的社群帳號，冒名到處發布不當言論', law: 'hack' },
    { id: 'l3', act: '將圍毆同學的肢體暴力攻擊過程拍成影片上傳網路炫耀', law: 'injury' },
    { id: 'l4', act: '舉辦惡意票選活動散布毀損同學名譽的不實貼文造成精神痛苦', law: 'defame_civil' },
    { id: 'l5', act: '在網路散布「某地區發生暴動停班停課」等足以影響公共安寧之一般謠言', law: 'soc_order' },
    { id: 'l6', act: '惡意編造散布「國內爆發非法豬瘟疫情」假消息引發農牧恐慌', law: 'animal_disease' },
  ];

  const [ans, setAns] = useState<Record<string, string>>({});
  const [done, setDone] = useState(false);
  const [showSlash, setShowSlash] = useState(false);

  const handleVerify = () => {
    for (const c of cases) {
      if (ans[c.id] !== c.law) {
        fail(
          '進階法規罪責對應',
          `「${c.act.slice(0, 16)}...」配對有誤！請核對課本 p.165 與 p.177：人肉個資→個資法；盜帳→無故入侵電腦罪；攻擊影片→傷害罪；惡意票選→誹謗與民法195；一般公共安寧謠言→社維法63條；豬瘟謠言→動物傳染病防治條例！`
        );
        return;
      }
    }
    setDone(true);
    soundFX.playObjection();
    setShowSlash(true);
    ok('六大網路違法與特別法條完全命中！榮獲法扶偵探顧問認證！');
  };

  return (
    <div className={`space-y-3 text-xs ${showSlash ? 'screen-shake' : ''}`}>
      {showSlash && (
        <DramaticSlashBanner
          title="⚖️ 六法全數命中！"
          subtitle="法務偵探顧問認證通過！"
          tone="gold"
          onDone={() => setShowSlash(false)}
        />
      )}
      {feedback && (
        <div
          className={`p-2.5 rounded-xl font-bold border ${
            feedback.type === 'ok'
              ? 'bg-[#dcfce7] border-2 border-[#16a34a] text-[#14532d]'
              : 'bg-[#fee2e2] border-2 border-[#dc2626] text-[#7f1d1d]'
          }`}
        >
          {feedback.text}
        </div>
      )}

      <LegalDetectiveBanner />

      <div className="space-y-2 max-h-[340px] overflow-y-auto pr-1">
        {cases.map((c) => (
          <div
            key={c.id}
            className="p-2.5 rounded-xl bg-[#fffaf0] border border-amber-500/30 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
          >
            <span className="text-[#2c1810] font-medium">{c.act}</span>
            <BlockSlot
              value={ans[c.id] || ''}
              onChange={(e) => setAns({ ...ans, [c.id]: e.target.value })}
              className="px-2 py-1.5 rounded-lg bg-[#fffdf8] border border-amber-400 text-[#78350f] font-bold shrink-0"
            >
              <option value="">-- 選擇對應法律責任 --</option>
              <option value="pdpa">個人資料保護法、刑法妨害秘密罪</option>
              <option value="hack">刑法無故入侵電腦罪</option>
              <option value="injury">刑法傷害罪</option>
              <option value="defame_civil">刑法第310條誹謗罪、民法第195條侵權賠償</option>
              <option value="soc_order">社會秩序維護法第 63 條第 1 項第 5 款</option>
              <option value="animal_disease">動物傳染病防治條例</option>
            </BlockSlot>
          </div>
        ))}
      </div>

      {!done ? (
        <button
          type="button"
          onClick={handleVerify}
          className="w-full py-2.5 rounded-xl bg-amber-600 hover:bg-amber-500 text-white font-extrabold cursor-pointer"
        >
          <ShieldAlert className="w-4 h-4 inline mr-1.5" />
          驗證六大法規配對
        </button>
      ) : (
        <button
          type="button"
          onClick={() => onComplete({ score: calcScore(), wrongTags })}
          className="w-full py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-orange-600 text-white font-extrabold text-sm cursor-pointer"
        >
          ⭐ 領取 S02 法務偵探榮譽加分！
        </button>
      )}
    </div>
  );
};

// ==================== ⭐ S03: AI 探照燈：AIGC 圖鑑與幻覺鑑定 ====================
const S03Puzzle: React.FC<{ onComplete: (r: PuzzleCompletionPayload) => void }> = ({
  onComplete,
}) => {
  const { wrongTags, feedback, fail, ok, calcScore } = useSocialTracker();
  const [stage, setStage] = useState<1 | 2>(1);

  const tools = [
    { id: 't1', desc: '運用 Stable Diffusion 深度學習模型生成藝術圖片，需使用「英文」輸入指令，可自訂風格與比例參數', ans: 'dream' },
    { id: 't2', desc: '微軟（Microsoft）開發的圖片生成工具，結合自然語言處理與圖像生成技術', ans: 'bing' },
    { id: 't3', desc: '以「多模態」方式運作，可同時處理文字、圖片、影片和聲音並生成內容或程式碼', ans: 'gemini' },
    { id: 't4', desc: '微軟開發的多國語言對話助手，先設定使用者名稱即可展開豐富對話', ans: 'copilot' },
  ];
  const [toolAns, setToolAns] = useState<Record<string, string>>({});

  // Stage 2: Spot AI hallucinations in an AI-generated paragraph!
  const sentences = [
    { id: 's1', text: '生成式 AI（AIGC）能協助人類快速產製文章與圖像素材。', isFake: false },
    { id: 's2', text: '因為 AI 擁有龐大資料庫，所以 AI 產出的每一句歷史年份與法律條文都 100% 絕對正確，完全不需要人工查核！', isFake: true },
    { id: 's3', text: '在臺灣遇到校園霸凌時，應撥打美國緊急電話 911，因為臺灣沒有設置任何四碼反霸凌專線。', isFake: true },
    { id: 's4', text: '使用 ChatGPT 或 Gemini 等工具時，應審慎檢查內容正確性並展現個人反思與創造力。', isFake: false },
  ];
  const [flagged, setFlagged] = useState<string[]>([]);
  const [done, setDone] = useState(false);
  const [showSlash, setShowSlash] = useState(false);

  const handleStage1 = () => {
    for (const t of tools) {
      if (toolAns[t.id] !== t.ans) {
        fail(
          'AIGC 工具特色配對',
          '請對照課本 p.180–181：Dream Studio 基於 Stable Diffusion 且需英文指令；Bing Image Creator 為微軟生圖工具；Gemini 具多模態（文字/圖/影/音）；Copilot 為微軟多國語言對話工具！'
        );
        return;
      }
    }
    ok('AIGC 工具圖鑑配對正確！進入第二階段：揪出 AI 生成文章中的「幻覺錯誤」！');
    setStage(2);
  };

  const toggleFlag = (id: string) => {
    soundFX.play('click');
    setFlagged((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const handleVerifyStage2 = () => {
    const correctIds = ['s2', 's3'];
    const isExact =
      flagged.length === 2 && correctIds.every((id) => flagged.includes(id));
    if (!isExact) {
      fail(
        'AI 幻覺錯誤審查',
        '請仔細閱讀四句話並只標記「有錯誤／幻覺」的兩句！（提示：① AI 可能會出錯必須查證；② 臺灣教育部設有 1953 反霸凌專線！）'
      );
      return;
    }
    setDone(true);
    soundFX.playObjection();
    setShowSlash(true);
    ok('火眼金睛！成功揪出 AI 報告中的兩處事實幻覺錯誤！');
  };

  return (
    <div className={`space-y-3 text-xs ${showSlash ? 'screen-shake' : ''}`}>
      {showSlash && (
        <DramaticSlashBanner
          title="⚡ AI 幻覺識破！"
          subtitle="火眼金睛揪出兩處 AI 虛構錯誤！"
          tone="violet"
          onDone={() => setShowSlash(false)}
        />
      )}
      {feedback && (
        <div
          className={`p-2.5 rounded-xl font-bold border ${
            feedback.type === 'ok'
              ? 'bg-[#dcfce7] border-2 border-[#16a34a] text-[#14532d]'
              : 'bg-[#fee2e2] border-2 border-[#dc2626] text-[#7f1d1d]'
          }`}
        >
          {feedback.text}
        </div>
      )}

      <AiSpotlightBanner stage={stage} />

      {stage === 1 ? (
        <div className="space-y-2.5">
          <div className="font-extrabold text-[#92400e]">🤖 第一階段：配對課本「AI 探照燈」AIGC 工具特色（p.180–181）</div>
          {tools.map((t) => (
            <div
              key={t.id}
              className="p-2.5 rounded-xl bg-[#fffaf0] border border-[#dec39b] flex flex-col sm:flex-row sm:items-center justify-between gap-2"
            >
              <span className="text-[#2c1810]">{t.desc}</span>
              <BlockSlot
                value={toolAns[t.id] || ''}
                onChange={(e) => setToolAns({ ...toolAns, [t.id]: e.target.value })}
                className="px-2.5 py-1.5 rounded-lg bg-[#fffdf8] border border-[#8b5a2b] text-[#581c87] font-extrabold shrink-0"
              >
                <option value="">-- 選擇 AIGC 工具 --</option>
                <option value="bing">Bing Image Creator</option>
                <option value="dream">Dream Studio</option>
                <option value="chatgpt">ChatGPT</option>
                <option value="copilot">Copilot</option>
                <option value="gemini">Gemini</option>
              </BlockSlot>
            </div>
          ))}
          <button
            type="button"
            onClick={handleStage1}
            className="w-full py-2.5 rounded-xl bg-[#8b5a2b] hover:bg-[#6b3e26] text-white font-extrabold cursor-pointer"
          >
            下一步：實戰審查 AI 生成文章幻覺 ➔
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          <div className="font-extrabold text-[#6b21a8]">
            🔍 第二階段：以下為 AI 自動生成的校刊草稿，請點擊標記出其中 <strong>2 句錯誤／幻覺內容</strong>：
          </div>
          <div className="space-y-2">
            {sentences.map((s, idx) => {
              const isSel = flagged.includes(s.id);
              return (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => toggleFlag(s.id)}
                  className={`w-full text-left p-3 rounded-xl border font-bold transition cursor-pointer ${
                    isSel
                      ? 'bg-[#fee2e2] border-rose-400 text-[#7f1d1d]'
                      : 'bg-[#fffaf0] border-[#cfa977] hover:border-[#8b5a2b] text-[#3b2314]'
                  }`}
                >
                  {isSel ? '🚩 [已標記為 AI 錯誤] ' : `段落 ${idx + 1}：`} {s.text}
                </button>
              );
            })}
          </div>

          {!done ? (
            <button
              type="button"
              onClick={handleVerifyStage2}
              className="w-full py-2.5 rounded-xl bg-amber-600 hover:bg-amber-500 text-white font-extrabold cursor-pointer"
            >
              <Sparkles className="w-4 h-4 inline mr-1" />
              送出 AI 事實查核審定
            </button>
          ) : (
            <button
              type="button"
              onClick={() => onComplete({ score: calcScore(), wrongTags })}
              className="w-full py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-orange-600 text-white font-extrabold text-sm cursor-pointer"
            >
              ⭐ 領取 S03 AI 探照燈榮譽加分！
            </button>
          )}
        </div>
      )}
    </div>
  );
};

export const L05PuzzleRouter: React.FC<MissionPuzzleProps> = ({ missionId, onComplete }) => {
  switch (missionId) {
    case 'M07':
      return <M07Puzzle onComplete={onComplete} />;
    case 'M08':
      return <M08Puzzle onComplete={onComplete} />;
    case 'M09':
      return <M09Puzzle onComplete={onComplete} />;
    case 'M10':
      return <M10Puzzle onComplete={onComplete} />;
    case 'M11':
      return <M11Puzzle onComplete={onComplete} />;
    case 'M12':
      return <M12Puzzle onComplete={onComplete} />;
    case 'S02':
      return <S02Puzzle onComplete={onComplete} />;
    case 'S03':
      return <S03Puzzle onComplete={onComplete} />;
    default:
      return null;
  }
};
