export interface GlossaryEntry {
  term: string;
  category: '倫理' | '程式' | '法律';
  plainDesc: string;
}

/**
 * 國中生白話專有名詞速查表（純觀念定義，絕不劇透任何關卡選項答案）
 */
export const GLOSSARY_ENTRIES: GlossaryEntry[] = [
  {
    term: '非告訴乃論',
    category: '法律',
    plainDesc: '俗稱公訴罪：就算受害人沒有去報案提告，只要檢察官或警方知道犯罪事實，就必須主動偵辦起訴。',
  },
  {
    term: '告訴乃論',
    category: '法律',
    plainDesc: '必須由受害人（或其法定代理人）主動提出告訴，檢察官才會偵辦起訴；若撤回告訴就不再追訴。',
  },
  {
    term: '易科罰金',
    category: '法律',
    plainDesc: '符合法定條件時，原本被判短期徒刑或拘役的人，可申請「繳納罰金代替坐牢」（通常以每日 1000～3000 元折算）。',
  },
  {
    term: '併科罰金',
    category: '法律',
    plainDesc: '「除了」原本的徒刑或拘役之外，「另外再一起」罰一筆錢，兩者同時處罰。',
  },
  {
    term: '國家賠償法',
    category: '法律',
    plainDesc: '當公務機關或公務員執行職務違法造成人民損害時，人民向政府請求損害賠償所依據的法律。',
  },
  {
    term: '著作財產權',
    category: '法律',
    plainDesc: '創作者對作品享有的經濟利用權利，包含重製、公開傳輸、改作、散布等，未經授權不可任意營利使用。',
  },
  {
    term: '合理使用',
    category: '法律',
    plainDesc: '為了教育、研究、新聞報導或個人非營利參考，在法律允許的適當範圍內引用他人著作，不構成侵權。',
  },
  {
    term: '非公務機關',
    category: '法律',
    plainDesc: '政府與公立機構以外的民間企業、公司、社團或個人（例如電信公司、電商網站、補習班）。',
  },
  {
    term: '公務機關',
    category: '法律',
    plainDesc: '依法行使公權力的中央或地方政府機關與公立學校等公家單位。',
  },
  {
    term: '電磁紀錄',
    category: '法律',
    plainDesc: '用電子、磁性、光學等方式儲存在電腦、雲端或手機裡的資料，例如遊戲寶物資料、帳密檔、系統紀錄。',
  },
  {
    term: '公開傳輸',
    category: '法律',
    plainDesc: '透過網路（如 YouTube、IG、雲端連結）把檔案或影音提供給大眾隨時點閱下載的行為。',
  },
  {
    term: '數位包容',
    category: '倫理',
    plainDesc: '讓不同年齡、城鄉、經濟條件或身心障礙者，都能平等取得資訊設備並學會善用數位資源的理念。',
  },
  {
    term: '數位落差',
    category: '倫理',
    plainDesc: '因地區、經濟或年齡等因素，造成不同族群在「取得網路／電腦設備」或「數位運用能力」上的差距。',
  },
  {
    term: '角色變數',
    category: '程式',
    plainDesc: '建立變數時勾選「僅適用當前角色」：只有這個角色（或它的個別分身）自己獨立擁有，互不干擾。',
  },
  {
    term: '全域變數',
    category: '程式',
    plainDesc: '建立變數時勾選「適用於所有角色」：舞台上所有角色共用同一份數值，任何角色改它都會一起變動。',
  },
  {
    term: '索引值',
    category: '程式',
    plainDesc: '資料在清單（陣列）中排在第幾個的編號位置；記得在 Scratch 清單裡，索引值一律從 1 開始！',
  },
  {
    term: 'TANet',
    category: '倫理',
    plainDesc: '臺灣學術網路（Taiwan Academic Network），由教育部建置供全國各級學校與學術研究單位使用的網路。',
  },
  {
    term: 'TinyDB',
    category: '程式',
    plainDesc: 'App Inventor 內建的「微型資料庫」，能把資料用標籤存在手機本機裡，關閉 App 再重開也不會消失。',
  },
  {
    term: 'PAPA',
    category: '倫理',
    plainDesc: '資訊倫理四大核心議題縮寫：隱私權（Privacy）、正確性（Accuracy）、財產權（Property）、存取權（Accessibility）。',
  },
  {
    term: '罰鍰',
    category: '法律',
    plainDesc: '由行政機關開出的「行政罰款」（像交通罰單、主管機關罰款），屬於行政處分，不會留下刑事犯罪前科。',
  },
  {
    term: '罰金',
    category: '法律',
    plainDesc: '由法院依《刑法》判決的「刑事罰款」，屬於刑罰的一種，會留下刑事紀錄（前科）。',
  },
  {
    term: '拘役',
    category: '法律',
    plainDesc: '剝奪人身自由的短期刑罰（依我國《刑法》第 33 條為 1 日以上、60 日未滿，加重可至 120 日）。',
  },
  {
    term: '陣列',
    category: '程式',
    plainDesc: '用來連續存放「多筆相同性質資料」的資料結構（像班級編號置物櫃），由名稱、索引值與元素組成。',
  },
  {
    term: '分身',
    category: '程式',
    plainDesc: '在程式執行期間動態複製出來的角色複本；每個分身都能獨立繼承當時的「角色變數」數值。',
  },
];

// Sort longest term first so 「非告訴乃論」 matches before 「告訴乃論」, 「非公務機關」 before 「公務機關」
export const SORTED_GLOSSARY = [...GLOSSARY_ENTRIES].sort(
  (a, b) => b.term.length - a.term.length
);

export const GLOSSARY_MAP = new Map<string, GlossaryEntry>(
  GLOSSARY_ENTRIES.map((e) => [e.term, e])
);

const ESCAPED_TERMS = SORTED_GLOSSARY.map((e) =>
  e.term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
).join('|');

export const GLOSSARY_REGEX = new RegExp(`(${ESCAPED_TERMS})`, 'g');
