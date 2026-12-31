import React, { useState, useEffect } from 'react';
import { BookOpen, ShieldAlert, Scale, Cpu, Sparkles, Code2, X } from 'lucide-react';
import { soundEngine } from '../utils/sound';

interface LawHandbookDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  initialTab?: string;
}

const TABS = [
  { id: 'ethics', label: '倫理・禮儀・PAPA', icon: BookOpen },
  { id: 'inclusion', label: '數位包容・AI素養', icon: Sparkles },
  { id: 'scratch', label: 'Scratch 程式速查', icon: Code2 },
  { id: 'criminal', label: '刑法電腦網路犯罪', icon: ShieldAlert },
  { id: 'civil', label: '著作權・個資・常識', icon: Scale },
  { id: 'ailaw', label: '歐盟與臺灣 AI 法案', icon: Cpu },
];

export const LawHandbookDrawer: React.FC<LawHandbookDrawerProps> = ({
  isOpen,
  onClose,
  initialTab = 'ethics',
}) => {
  const [activeTab, setActiveTab] = useState<string>(initialTab);

  useEffect(() => {
    if (isOpen && initialTab) setActiveTab(initialTab);
  }, [isOpen, initialTab]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="學園重點手冊與課本法規速查"
      onClick={onClose}
      className="fixed inset-0 z-50 flex justify-end bg-slate-900/40 backdrop-blur-sm"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-2xl h-full bg-white border-l-2 border-blue-200 shadow-2xl flex flex-col"
      >
        {/* Header */}
        <div className="px-5 py-4 bg-gradient-to-r from-blue-600 to-sky-500 text-white flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-white/20 text-amber-200">
              <BookOpen className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base md:text-lg font-black">
                📘 學園重點手冊＆課本法規速查
              </h3>
              <p className="text-xs text-blue-100">
                11601 資訊科技（p.136–237）｜隨時翻閱比對證言與法條！
              </p>
            </div>
          </div>
          <button
            onClick={() => {
              soundEngine.playSfx('click');
              onClose();
            }}
            className="p-2 rounded-full bg-white/20 hover:bg-white/30 text-white transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tabs */}
        <div className="flex flex-wrap gap-1.5 p-3 bg-slate-50 border-b border-slate-200">
          {TABS.map((t) => {
            const Icon = t.icon;
            const active = activeTab === t.id;
            return (
              <button
                key={t.id}
                onClick={() => {
                  soundEngine.playSfx('switch');
                  setActiveTab(t.id);
                }}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-extrabold transition cursor-pointer ${
                  active
                    ? 'bg-blue-600 text-white shadow-sm'
                    : 'bg-white border border-slate-200 text-slate-600 hover:border-blue-400'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                {t.label}
              </button>
            );
          })}
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4 text-sm leading-relaxed text-slate-700 bg-[#f8fbff]">
          {activeTab === 'ethics' && (
            <>
              <div className="p-4 rounded-2xl bg-white border border-blue-200 space-y-2 shadow-xs">
                <h4 className="font-black text-blue-700">1-1 倫理（自律）vs 資訊倫理規範（他律）</h4>
                <ul className="list-disc pl-5 space-y-1 text-xs md:text-sm text-slate-700">
                  <li><strong>倫理（ethic）</strong>：內在<strong>自律</strong>，從小受教導與文化薰陶內化的是非善惡價值觀。</li>
                  <li><strong>資訊倫理規範</strong>：外在<strong>他律</strong>規則，如教育部主管臺灣學術網路（TANet）制訂《臺灣學術網路管理規範》。</li>
                  <li><strong>職業／專業倫理</strong>：學校系統管理員權限較大，負有保密師生個資責任，須簽署<strong>保密切結書</strong>（不可幫學生偷查王小美成績）。</li>
                </ul>
              </div>

              <div className="p-4 rounded-2xl bg-white border border-amber-300 space-y-2 shadow-xs">
                <h4 className="font-black text-amber-700">1-2 網路禮儀（Netiquette = net + etiquette）三原則</h4>
                <ol className="list-decimal pl-5 space-y-1 text-xs md:text-sm text-slate-700">
                  <li><strong>建立友善與尊重的環境</strong>：群組如公共場所，有不禮貌處盡量用<strong>私訊</strong>提醒、理性對話。</li>
                  <li><strong>維護系統安全與個人隱私</strong>：不暴露私密照／身分證／機票／護照；<strong>不隨意公開私人對話截圖</strong>；不轉發未求證連結或圖片。</li>
                  <li><strong>人際互動正確、簡潔與清楚表達</strong>：正式電子郵件<strong>主旨與內容要明確且務必署名</strong>；按下「傳送」鍵前務必檢查。</li>
                </ol>
              </div>

              <div className="p-4 rounded-2xl bg-white border border-emerald-300 space-y-2 shadow-xs">
                <h4 className="font-black text-emerald-700">1-3 梅森（Mason, 1986）PAPA 四大理論</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 text-xs">
                  <div className="p-3 rounded-xl bg-blue-50/70 border border-blue-200">
                    <div className="font-black text-blue-800">P 隱私權（Privacy）</div>
                    <p className="text-slate-600 mt-1">個人決定哪些資料保密或公開。例：疫情公布「案＋數字」不公布姓名地址（受個資法保護）。</p>
                  </div>
                  <div className="p-3 rounded-xl bg-amber-50/70 border border-amber-200">
                    <div className="font-black text-amber-800">A 正確性（Accuracy）</div>
                    <p className="text-slate-600 mt-1">不轉傳未查證訊息、維護資料正確。例：買口罩 App 輸錯手機號碼致七千多筆無法購買。</p>
                  </div>
                  <div className="p-3 rounded-xl bg-emerald-50/70 border border-emerald-200">
                    <div className="font-black text-emerald-800">P 所有權（Property）</div>
                    <p className="text-slate-600 mt-1">尊重智慧財產權。下載畫作家中與家人欣賞屬「合理使用」；無創用 CC 授權卻轉傳同學屬非法利用。</p>
                  </div>
                  <div className="p-3 rounded-xl bg-purple-50/70 border border-purple-200">
                    <div className="font-black text-purple-800">A 資訊近用權（Accessibility）</div>
                    <p className="text-slate-600 mt-1">人人有接近使用電腦與網路的權利。例：偏鄉設置「數位機會中心（DOC）」。</p>
                  </div>
                </div>
              </div>
            </>
          )}

          {activeTab === 'inclusion' && (
            <>
              <div className="p-4 rounded-2xl bg-white border border-blue-200 space-y-2 shadow-xs">
                <h4 className="font-black text-blue-700">1-4 數位落差 ➔ 數位包容（SMART TAIWAN 2030）</h4>
                <p className="text-xs text-slate-600">
                  過去重「硬體募集與網路建設」；現在升級為<strong>「數位包容（Digital Inclusion）」</strong>（善用硬體、培養網路報稅與數位學習等軟體應用素養）。
                </p>
                <ul className="list-disc pl-5 space-y-1 text-xs text-slate-700">
                  <li><strong>普及數位平權</strong>：防網路詐騙宣導、推廣中高齡科技生活應用、<strong>5G 遠端看診</strong>強化偏鄉醫療。</li>
                  <li><strong>培育數位人才</strong>：培育數位教育與資安師資、跨領域產業數位人才。</li>
                  <li><strong>精進數位學習環境</strong>：校園 5G 網路建構與<strong>遠距教學</strong>師生互動。</li>
                </ul>
              </div>

              <div className="p-4 rounded-2xl bg-white border border-amber-300 space-y-2 shadow-xs">
                <h4 className="font-black text-amber-700">障礙者近用改善 ＆ 眼動追蹤 5 步驟</h4>
                <p className="text-xs text-slate-700">
                  作業系統「協助工具」內建朗讀與文字放大：<strong>視障</strong>（特殊閱讀器）、<strong>聽障</strong>（替代文字輔具／音樂觸覺）、<strong>行動障礙</strong>（操作介面輔具／眼動追蹤）。
                </p>
                <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900 font-medium">
                  <strong>眼動追蹤順序</strong>：① 儀器發送光束 ➔ ② 光束反射至鏡頭 ➔ ③ 相機捕捉光束圖形 ➔ ④ 演算法計算眼球觀看位置 ➔ ⑤ 3D 運算眼睛位置及注視點計算操作動作。
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-white border border-purple-200 space-y-2 shadow-xs">
                <h4 className="font-black text-purple-700">AI 探照燈：三大核心技術與年齡規範（p.152–153）</h4>
                <ul className="list-disc pl-5 space-y-1 text-xs text-slate-700">
                  <li><strong>ANN 類神經網路</strong>：設計數學模型模擬動物神經元網絡結構。</li>
                  <li><strong>ML 機器學習</strong>：大量閱讀與儲存資料，透過規則學習建立分辨能力自我進步。</li>
                  <li><strong>NLP 自然語言處理</strong>：讓機器理解人類語言，並以自然語言回應。</li>
                  <li><strong>年齡規範</strong>：UNESCO 建議課堂最低年齡 <strong>13 歲</strong>；我國教育部規定未滿 13 歲需教師指導選用教育目的工具，<strong>13～18 歲</strong>需教師與家長適當監督與保護。</li>
                </ul>
              </div>
            </>
          )}

          {activeTab === 'scratch' && (
            <>
              <div className="p-4 rounded-2xl bg-white border border-amber-300 space-y-2 shadow-xs">
                <h4 className="font-black text-amber-700">2-1 陣列與 Scratch 清單（p.156–174）</h4>
                <ul className="list-disc pl-5 space-y-1 text-xs text-slate-700">
                  <li><strong>陣列三要素</strong>：陣列名稱（清單名稱）、索引值 index（項目編號，<strong>Scratch 從 1 開始</strong>）、元素 element（項目資料）。</li>
                  <li><strong>音階對照表</strong>：中音 Do(1)=<strong>60</strong>、Re(2)=<strong>62</strong>、Mi(3)=<strong>64</strong>、Fa(4)=<strong>65</strong>、Sol(5)=<strong>67</strong>、La(6)=<strong>69</strong>、Si(7)=<strong>71</strong>、高音 Do2=<strong>72</strong>。</li>
                  <li><strong>成績平均</strong>：累加前先將「總分」與「第幾項」設為 <strong>0</strong>；迴圈內逐項累加，<strong>迴圈外</strong>除以「清單長度」。</li>
                  <li><strong>不重複抽籤 ＆ 撲克洗牌</strong>：隨機上限必用「清單長度」，抽出後立即<strong>刪除該項</strong>；撲克發牌須先「廣播訊息並等待」換造型，再刪除洗牌第 1 項。</li>
                </ul>
              </div>

              <div className="p-4 rounded-2xl bg-white border border-blue-200 space-y-2 shadow-xs">
                <h4 className="font-black text-blue-700">2-2 角色變數與《戰車王》（p.175–186）</h4>
                <ul className="list-disc pl-5 space-y-1 text-xs text-slate-700">
                  <li><strong>全域變數</strong>（適用於所有角色）：大家共用同一份數值。<strong>角色變數</strong>（僅適用當前角色）：各角色與分身各自獨立，舞台顯示 <code className="px-1 rounded bg-blue-50 font-mono font-bold">角色名: 變數名</code>。</li>
                  <li><strong>Scratch 方向角度</strong>：向上 <strong>0°</strong>、向右 <strong>90°</strong>、向下 <strong>180°</strong>、向左 <strong>-90°</strong>；敵車四向隨機公式為 <code className="px-1 rounded bg-blue-50 font-mono font-bold">90 * 隨機取數 0 到 3</code>。</li>
                  <li><strong>幻影特效</strong>：<code className="px-1 rounded bg-blue-50 font-mono font-bold">0</code> ＝ 完全不透明、<code className="px-1 rounded bg-blue-50 font-mono font-bold">100</code> ＝ 完全透明；每次改變 25 會逐漸變透明。</li>
                </ul>
              </div>

              <div className="p-4 rounded-2xl bg-white border border-emerald-300 space-y-2 shadow-xs">
                <h4 className="font-black text-emerald-700">2-3 分身機制、《電子琴》與 TinyDB（p.187–219）</h4>
                <ul className="list-disc pl-5 space-y-1 text-xs text-slate-700">
                  <li><strong>分身黃金寫法</strong>：綠旗下<strong>本尊先隱藏</strong>、角色變數 <code className="px-1 rounded bg-emerald-50 font-mono font-bold">編號</code> 每次改變 1 再建立分身；「當分身產生」時<strong>顯示</strong>。</li>
                  <li><strong>電子琴白鍵（10 鍵）</strong>：起算點 <code className="px-1 rounded bg-emerald-50 font-mono font-bold">x = -147 + 31 * 編號</code>，<code className="px-1 rounded bg-emerald-50 font-mono font-bold">y = -26</code>。</li>
                  <li><strong>電子琴黑鍵（7 鍵，移至最上層）</strong>：起算點 <code className="px-1 rounded bg-emerald-50 font-mono font-bold">x = -132</code>、<code className="px-1 rounded bg-emerald-50 font-mono font-bold">y = 7</code>；跨越 Mi-Fa 與 Si-Do 空位：<code className="px-1 rounded bg-emerald-50 font-mono font-bold">編號 &lt; 3</code> (+0)、<code className="px-1 rounded bg-emerald-50 font-mono font-bold">編號 &lt; 6</code> (+31)、否則 (+62)。</li>
                  <li><strong>補充範例</strong>：《跨欄比賽》靠樹叢與跨欄向<strong>左</strong>移動營造前進感；App Inventor 用「求清單的長度」刪末筆，並用不可見元件<strong>微型資料庫（TinyDB）</strong>在 <code className="px-1 rounded bg-emerald-50 font-mono font-bold">Screen1.初始化</code> 取回資料。</li>
                </ul>
              </div>
            </>
          )}

          {activeTab === 'criminal' && (
            <>
              <div className="p-4 rounded-2xl bg-white border border-rose-200 space-y-2 shadow-xs">
                <h4 className="font-black text-rose-700">刑法電腦犯罪條文與偵辦方式總表（p.234 必考！）</h4>
                <p className="text-xs text-slate-600">
                  <strong>狹義電腦犯罪</strong>：專以電腦／網路為攻擊目標；<strong>廣義電腦犯罪（網路犯罪 cybercrime）</strong>：犯罪工具或過程牽涉電腦／網路。
                </p>
                <div className="overflow-x-auto">
                  <table className="w-full text-xs border-collapse mt-2">
                    <thead>
                      <tr className="bg-blue-50 text-blue-900">
                        <th className="p-2 text-left border border-slate-200">條號</th>
                        <th className="p-2 text-left border border-slate-200">罪名與課本案例</th>
                        <th className="p-2 text-center border border-slate-200">偵辦方式</th>
                      </tr>
                    </thead>
                    <tbody className="text-slate-700">
                      <tr>
                        <td className="p-2 border border-slate-200 font-mono font-bold text-blue-700">318-1 / 318-2</td>
                        <td className="p-2 border border-slate-200">無故洩漏利用電腦知悉他人秘密／利用電腦犯洩密加重</td>
                        <td className="p-2 border border-slate-200 text-center">告訴乃論</td>
                      </tr>
                      <tr>
                        <td className="p-2 border border-slate-200 font-mono font-bold text-blue-700">358</td>
                        <td className="p-2 border border-slate-200"><strong>入侵電腦或其相關設備罪</strong>（阿強猜生日登入小游帳號）</td>
                        <td className="p-2 border border-slate-200 text-center">告訴乃論</td>
                      </tr>
                      <tr>
                        <td className="p-2 border border-slate-200 font-mono font-bold text-blue-700">359</td>
                        <td className="p-2 border border-slate-200"><strong>破壞電磁紀錄罪</strong>（小美趁班長小花未登出複製作業）</td>
                        <td className="p-2 border border-slate-200 text-center">告訴乃論</td>
                      </tr>
                      <tr>
                        <td className="p-2 border border-slate-200 font-mono font-bold text-blue-700">360</td>
                        <td className="p-2 border border-slate-200"><strong>干擾電腦或其相關設備罪</strong>（駭客哥哥改掉學校 Wi-Fi 密碼）</td>
                        <td className="p-2 border border-slate-200 text-center">告訴乃論</td>
                      </tr>
                      <tr className="bg-rose-50">
                        <td className="p-2 border border-slate-200 font-mono text-rose-700 font-black">361</td>
                        <td className="p-2 border border-slate-200"><strong>入侵公務機關電腦或其相關設備罪</strong>（加重其刑至 1/2）</td>
                        <td className="p-2 border border-slate-200 text-center text-rose-700 font-black">非告訴乃論</td>
                      </tr>
                      <tr className="bg-rose-50">
                        <td className="p-2 border border-slate-200 font-mono text-rose-700 font-black">362</td>
                        <td className="p-2 border border-slate-200"><strong>製作犯罪電腦程式罪</strong>（專供犯本章之罪）</td>
                        <td className="p-2 border border-slate-200 text-center text-rose-700 font-black">非告訴乃論</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-white border border-amber-300 space-y-1.5 text-xs shadow-xs">
                <h4 className="font-black text-amber-800 text-sm">其他常見網路違法案例（p.226–228）</h4>
                <p>• <strong>網拍隱形眼鏡（醫療器材）</strong>：課本載明違反《<strong>藥事法</strong>》，處新臺幣 <strong>3 萬元以上、15 萬元以下罰鍰</strong>。<span className="text-slate-500">（※ 現行法規補充：自 2021 年起已改依《醫療器材管理法》處 3 萬～100 萬元罰鍰。）</span></p>
                <p>• <strong>公開網路相簿散布色情漫畫連結</strong>：觸犯刑法第 <strong>235 條</strong>「散布、播送或販賣猥褻物品罪」。</p>
                <p>• <strong>假電信積分簡訊騙取小額付款驗證碼</strong>：觸犯刑法第 <strong>339 條</strong>「普通詐欺罪」與第 <strong>339-3 條</strong>「電腦設備詐欺罪」。</p>
              </div>
            </>
          )}

          {activeTab === 'civil' && (
            <>
              <div className="p-4 rounded-2xl bg-white border border-blue-200 space-y-1.5 text-xs shadow-xs">
                <h4 className="font-black text-blue-700 text-sm">3-3-1 著作權法罰則（p.229–230）</h4>
                <p>• <strong>合理使用</strong>：僅供個人參考或合理使用，不構成侵權。</p>
                <p>• <strong>擅自重製／公開傳輸／改作</strong>：處有期徒刑、拘役或科或併科罰金（如小波剪輯電影預告加頻道 Logo 並開啟收益）。</p>
                <p>• <strong>意圖銷售或出租牟利</strong>：刑度比單純擅自重製<strong>更重</strong>！</p>
              </div>

              <div className="p-4 rounded-2xl bg-white border border-emerald-300 space-y-1.5 text-xs shadow-xs">
                <h4 className="font-black text-emerald-700 text-sm">3-3-2 個資法責任：公務機關 vs 非公務機關（p.231–232）</h4>
                <p>• <strong>公務機關</strong>（如國中校務系統新生暫存檔外洩）：損害賠償適用《<strong>國家賠償法</strong>》；公務員假借職務故意違法<strong>加重刑責至 1/2</strong>。</p>
                <p>• <strong>非公務機關</strong>（如電信員工托比非基於原目的幫小惠查阿賢住址）：負<strong>民事＋刑事（最高 5 年徒刑併科 100 萬罰金）＋行政處罰（5 萬～50 萬元罰鍰，負責人連帶受同額罰鍰，除非證明已善盡防止義務）</strong>。</p>
                <p>• <strong>民事求償額度</strong>：不易證明實際損害時，每人每事件 <strong>500 元～2 萬元</strong>；20 人以上團體訴訟最高賠償總額 <strong>2 億元</strong>（若能證明更高實際損害則依實際損害額）。</p>
              </div>

              <div className="p-4 rounded-2xl bg-white border border-amber-300 space-y-1.5 text-xs shadow-xs">
                <h4 className="font-black text-amber-800 text-sm">法律小知識 6 大辨析（p.233）</h4>
                <p>• <strong>告訴乃論</strong>（須受害人提告）vs <strong>非告訴乃論</strong>（檢察官得主動偵查）。</p>
                <p>• <strong>併科罰金</strong>（連帶處罰：坐牢＋繳罰金都要）vs <strong>易科罰金</strong>（替代處罰：如每日 1,000 元折算，可選擇坐牢或繳錢免坐牢）。</p>
                <p>• <strong>拘役</strong>：短期自由刑，刑度介於「有期徒刑（較重）」與「罰金（較輕）」之間；課本 p.233 載明 <strong>1 個月～6 個月</strong>。<span className="text-slate-500">（※ 現行法規補充：實務依我國《刑法》第 33 條為 1 日以上、60 日未滿，遇加重得至 120 日。）</span></p>
                <p>• <strong>罰鍰</strong>（行政罰，行政機關開罰，不留前科）vs <strong>罰金</strong>（刑罰，法院判決，<strong>會留刑事前科紀錄</strong>）。</p>
              </div>
            </>
          )}

          {activeTab === 'ailaw' && (
            <>
              <div className="p-4 rounded-2xl bg-white border border-blue-200 space-y-2 text-xs shadow-xs">
                <h4 className="font-black text-blue-700 text-sm">歐盟《人工智慧法案》（2024/8/1 生效）四級風險</h4>
                <ul className="space-y-1.5">
                  <li><span className="text-rose-600 font-black">① 不可接受風險（禁止）</span>：操控人類行為、剝削弱勢、政府<strong>社會評分系統</strong>、公共場所<strong>即時遠端生物識別</strong>。</li>
                  <li><span className="text-amber-700 font-black">② 高風險（需合格評定）</span>：健康／人壽保險／公共福利資格評估、<strong>求職工作申請與履歷評估</strong>、<strong>醫療器械</strong>與安全防護零組件。</li>
                  <li><span className="text-blue-700 font-black">③ 有限風險（透明度義務）</span>：與消費者互動系統（客服機器人）、<strong>生成式 AI</strong>（須標示 AI 生成圖像／音訊／影片）。</li>
                  <li><span className="text-emerald-700 font-black">④ 最小風險或無風險（無義務）</span>：<strong>垃圾郵件過濾系統</strong>、包含 AI 的遊戲。</li>
                </ul>
              </div>

              <div className="p-4 rounded-2xl bg-white border border-purple-200 space-y-2 text-xs shadow-xs">
                <h4 className="font-black text-purple-700 text-sm">臺灣《人工智慧基本法》（課本 p.237 ＆ 現行補充）</h4>
                <p>• <strong>風險分級推動機關</strong>：由<strong>數位發展部</strong>參考國際標準推動 AI 風險分級框架。</p>
                <p>• <strong>七大基本原則</strong>：① 永續發展與福祉、② 人類自主、③ 隱私保護與資料治理、④ 資安與安全、⑤ 透明與可解釋、⑥ 公平與不歧視、⑦ 確保承擔相應之責任。</p>
                <p className="text-slate-500">※ 現行法制更新：課本撰寫於 2024/7/15 國科會預告草案階段；後續立法院已三讀通過《人工智慧基本法》，明定國科會為中央主管機關，並由數發部推動風險分類框架。</p>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
