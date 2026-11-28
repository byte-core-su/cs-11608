# 《校園數位偵探社：演算法迷宮》（11602 八年級下學期《資訊科技》遊戲）

本專案為 **116 學年度八年級下學期（11602）《資訊科技》** 每週課堂 10 分鐘隨堂闖關評量網頁遊戲，採用 **2D 俯視角校園 RPG 探索 × 密室機關解謎** 設計，完整對齊第 4～6 章課本教材。

## 一、核心特色與章節對照

1. **四大 2D 校園 Tilemap 探索區域（WASD／方向鍵／滑鼠點擊自動尋路／觸控虛擬方向鍵）**：
   - **行政大樓與資訊研發室（L04 模組化程式設計）**：`M01～M06` ＋ 隱藏支線 `⭐ S01`
   - **圖書媒體館與溫暖輔導室（L05 媒體與社會議題）**：`M07～M12` ＋ 隱藏支線 `⭐ S02、S03`
   - **桌遊社與演算法競技館（L06 基本演算法）**：`M13～M19` ＋ 隱藏支線 `⭐ S04～S06`
   - **校長室中央真相核心塔（期末總驗收）**：`M20` 三連戰總驗收
2. **🗺️ 常駐偵探任務手冊（快速傳送選單）**：
   - 支援一鍵瞬移至指定任務 NPC 面前或直接開啟機關，兼顧自由探索樂趣與課堂最後 10 分鐘評量效率。
   - **主支線完全分流**：選修進階支線（`S01～S06`）供學有餘力同學挑戰榮譽加分，未完成絕不影響主線推進與 `M20` 解鎖。
3. **100% 對齊課本演算法慣例**：
   - **雙清單排序法**：嚴格採用課本 `原始資料` ➔ `已排序資料` 搬移刪除法實作選擇排序與插入排序。
   - **Scratch 1-based 索引與無條件捨去二元搜尋**：數列由第 1 項起算，`二分位置 = ⌊(開始位置 + 結束位置) ÷ 2⌋`。

## 二、本機開發與靜態建置指令

```bash
cd game-11602
npm install
npm run dev      # 啟動開發伺服器 (預設 http://localhost:5174)
npm run build    # 產出純靜態部署檔案於 dist/
```

## 三、整合至 `byte-core-su/cs-11608` 儲存庫說明

將整個 `game-11602` 資料夾（**複製時請排除 `node_modules/`**，或直接由 Git 依 `.gitignore` 過濾）放入 `cs-11608/game/game-11602/` 後，支援以下兩種 GitHub Pages 發佈模式（`vite.config.ts` 已設為 `base: './'` 相對路徑，子目錄深度不限）：

1. **若 `cs-11608` 採「Deploy from a branch（直接由 `main` 分支發佈）」**：
   - 本資料夾內已預先保留編譯完成的 `dist/`（僅約 1.1 MB），推送後無須額外設定，學生即可直接透過以下網址遊玩：
     `https://byte-core-su.github.io/cs-11608/game/game-11602/dist/`
2. **若 `cs-11608` 採「GitHub Actions 自動打包發佈」**：
   - 於 `cs-11608/.github/workflows/deploy.yml` 掃描 `game/*/` 執行 `(cd "$gdir" && npm ci && npm run build)` 並將 `$gdir/dist` 複製至 `_site/$gdir`，學生即可由以下網址進入：
     `https://byte-core-su.github.io/cs-11608/game/game-11602/`

## 四、開源美術與音效模組授權說明

- 地圖磚塊組、室內家具、四向行走角色圖集、撲克牌組、像素介面與互動音效：採用 **Kenney.nl** 開源資產包（`RPG Urban Pack`、`Roguelike Indoors`、`Roguelike Modern City`、`Boardgame / Playing Cards Pack`、`Pixel UI Pack`、`RPG Audio`、`Interface Sounds`、`Casino Audio`），皆為 **CC0 1.0 Universal (Public Domain)** 公眾領域授權。
- NPC 與玩家像素對話頭像：採用 `@dicebear/core` ＆ `@dicebear/collection`（`pixel-art` 風格，MIT / CC0 授權）。
