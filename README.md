# 客語影音學習站

桃園市立過嶺國中客語教學動畫網站（GitHub Pages 靜態網站）。

## 檔案
| 檔案 | 用途 |
| --- | --- |
| `index.html` | 網站入口 |
| `data.js` | **所有內容都在這裡**：系列、集數、YouTube 影片 ID、詞彙、句型、測驗 |
| `app.js` | 頁面程式（一般不用改） |
| `style.css` | 版面樣式 |
| `img/` | 封面、橫幅圖片 |
| `fonts/` | 𢯭、𠊎 這類罕用客語字的字型（讓沒有這些字的電腦也能顯示） |

## 上傳到 GitHub
1. 在 GitHub 新增 repository，例如 `hakka-video`（Public）。
2. 把本資料夾內所有檔案（含 `img`、`fonts` 資料夾）拖曳上傳，Commit。
3. Settings → Pages → Branch 選 `main`、資料夾 `/ (root)` → Save。
4. 約 1 分鐘後網址為 `https://<帳號>.github.io/hakka-video/`。

## 新增一集或一個系列
- 打開 `data.js`，在 `episodes` 裡照前一集的格式加一筆（`yt` 填 YouTube 網址 `youtu.be/` 後面那串）。
- 新系列：在 `SERIES` 最後加一整筆，`id` 用 `s2`、`s3`…；封面圖放 `img/`，檔名 `s2.jpg`、`s2e1.jpg`…
- 有 YouTube 播放清單時，把 `list=` 後面的 ID 填進 `playlist`，系列頁會自動嵌入。

## 讓老師用 Google 試算表改詞彙（選用）
1. 把 `系列一_詞彙總表.xlsx` 上傳到雲端硬碟，用 Google 試算表開啟（存成 Google 試算表格式）。
2. 檔案 → 共用 → 發布到網路 → 選工作表「詞彙」、格式選「逗號分隔值 (.csv)」→ 發布，複製網址。
3. 把網址貼進 `data.js` 的 `SHEETS.vocab`；「量詞」工作表同樣做法貼到 `SHEETS.measure`。
4. 之後老師改試算表，網站約 5 分鐘內自動更新，不必再動 GitHub。

欄位名稱（第一列）請勿更改：
- 詞彙：系列、集數、類別、客語、華語、拼音、備註
- 量詞：系列、集數、量詞、華語、常搭配、拼音
