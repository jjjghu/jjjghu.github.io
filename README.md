# 程式解題紀錄

以 [Astro](https://astro.build/) 建置的靜態網站，分成兩個部分：

- **解題**：LeetCode、ZeroJudge 的題解與演算法文章，首頁可依分類、難度、標籤篩選與排序，並切換力扣中國／國際版連結。
- **解題之外**（`/beyond/`）：日記與長期紀錄（遊戲、書、影片）。刻意使用獨立的版面與排版規則，不受解題站的主題影響。

需要 Node.js 22.12 以上。安全邊界與部署防護見 [SECURITY.md](./SECURITY.md)。

## 指令

| 指令 | 用途 |
| --- | --- |
| `npm run dev` | 開發伺服器（會載入 `beyond/drafts/` 草稿） |
| `npm run build` | 建置靜態網站到 `dist/` |
| `npm run preview` | 預覽建置結果 |
| `npm test` / `npm run test:run` | Vitest 單元測試（監聽／跑一次） |
| `npm run check` | Astro 與 TypeScript 型別檢查 |
| `npm run test:browser` | Playwright 瀏覽器測試，需先 `npm run build`（`tests/preview.mjs` 在 4322 埠起預覽） |

## 內容

都在 `src/content/`，集合定義在 `src/content.config.ts`。

| 資料夾 | 網址 | 說明 |
| --- | --- | --- |
| `leetcode/`、`zerojudge/` | `/<slug>/` | 題解，frontmatter 見下方 |
| `articles/` | `/<檔名>/` | 演算法文章與 roadmap，frontmatter 只有 `title`、`description` |
| `beyond/` | `/beyond/<檔名>/` | 日記，檔名即日期（`2026_11_13.md`），frontmatter 可全部省略 |
| `beyond/長期紀錄/` | `/beyond/<檔名>/` | 沒有日期的長期紀錄，可寫 `icon: gamepad \| play \| book` |
| `beyond/drafts/` | 只在 dev | 草稿，已列入 `.gitignore`；要發布就搬到上一層 |

題解 frontmatter：

```yaml
---
category: "leetcode"
title: "1. 兩數之和"
en_title: "1. Two Sum"        # 選填，國際版標題
problem_id: "1"
difficulty: "easy"            # 必須在 src/utils/difficulty.ts 的難度表內
tags: ["array", "hash-table"]
link: "https://leetcode.cn/..."
en_link: "https://leetcode.com/..."  # 選填
date: "2023-01-01"
---
```

新增 LeetCode 題目可用 `node scripts/create-leetcode.js <題目網址或 slug>`，從 LeetCode GraphQL 取得題目資訊建立檔案。

## 解題站

- **頁面**：`src/pages/index.astro`（題目清單，資料以 JSON 資料島嵌入）、`[...slug].astro`（題解）、`[article].astro`（文章）。版面是 `src/layouts/Layout.astro`。
- **清單邏輯**：`src/scripts/postList.ts` 是純函式（偏好解析、篩選、排序）；`listState.ts` 是瀏覽器端唯一的狀態來源，下拉元件與清單都 subscribe 它。
- **平台切換**：`src/scripts/language.ts`。storage key 沿用舊名 `isEnglish`（true 代表國際版），元素以 `data-cn` / `data-en` 標記。
- **主題**：`src/themes.ts` 是官方主題註冊表（dark、light、game）。game 是長按主題按鈕的彩蛋，CSS 在 `public/styles/themes/game.css`；`Layout.astro` 在建置時把主題 CSS 嵌入 head，避免閃爍。
- **其他單一來源**：難度表 `src/utils/difficulty.ts`、localStorage 鍵名 `src/constants.ts`、標籤中英對照 `src/data/tag_mapping.json`、UI 文字 `src/i18n/ui.ts`。

## 解題之外

- **頁面**：`src/pages/beyond/index.astro`（長期紀錄＋依年份分組的日記時間軸，左側月曆隨捲動翻頁）、`beyond/[slug].astro`（單篇，標題旁是日曆頁，文末是前後篇）。版面是 `src/layouts/BeyondLayout.astro`。
- **資料**：`src/utils/beyond.ts` 從檔名推日期、產生月曆，並計算二十四節氣（壽星公式＋例外表，適用 2001–2100）。季節圖示在 `src/components/SeasonIcon.astro`。
- **字體**：黑體、明體、楷體三種，選擇存在 `localStorage.beyondMood`，由 head 的 inline script 在首次繪製前套用。字型自行託管（`@fontsource`）。
- **所見即所得的排版**（只作用於 `beyond/`）：
  - `src/plugins/remark-strict-blocks.mjs`：引言、清單只包含自己的行，下一行不會被併進去。
  - `src/plugins/rehype-tight.mjs`：原稿中與上一塊之間沒有空行的區塊，網頁上也不留間距。
  - 段落內的單一換行照樣換行。
- **連結卡片**：單獨成一段的 YouTube、bilibili、Steam 連結會變成卡片（`src/plugins/remark-link-card.mjs`）。縮圖與標題要事先下載：

  ```sh
  node scripts/fetch-cards.mjs              # 掃描已發布的文章
  node scripts/fetch-cards.mjs <檔案>...     # 只掃描指定檔案，例如草稿
  ```

  結果存在 `src/data/link-cards.json` 與 `public/cards/`。網站不向外部讀圖。
- **日記匯入**：`node scripts/import-diary.mjs <日記檔或資料夾>...` 把 `.txt` 原稿複製成 `beyond/drafts/` 草稿，不覆寫已存在的檔案。
- **VS Code 同步預覽**：`tools/beyond-preview/` 是一個擴充功能，配合 dev 伺服器上的 `src/plugins/beyond-preview-sync.mjs`，讓編輯器與預覽網頁互相跟著切換。安裝方式見該資料夾的 README。

## 其他 Markdown 外掛與工具

| 檔案 | 作用 |
| --- | --- |
| `src/plugins/remark-link.mjs` | 文中的題號自動連到對應題解 |
| `src/plugins/shiki-code-title.mjs` | code fence 的 `title="..."` 顯示成標題列 |
| `src/plugins/security-policy.mjs` | 產生 CSP，inline script 以雜湊放行 |
| `src/utils/post-catalog.mjs` | 給設定檔與外掛用的文章目錄（它們拿不到 `astro:content`） |
| `scripts/fix-inline-math.mjs` | 把誤寫成 `$$x$$` 的行內公式改成 `$x$` |
| `scripts/first-played.mjs` | 用 Steam 成就日期查 `Games.md` 裡每款遊戲的首次遊玩時間 |

## 測試

- 單元測試：`src/**/*.test.ts`、`scripts/*.test.ts`（Vitest），涵蓋清單篩選排序、月曆與節氣、Markdown 外掛、安全邊界與內容稽核。
- 瀏覽器測試：`tests/browser/*.spec.ts`（Playwright），涵蓋題目清單、解題之外、CSP 與儲存容錯。
