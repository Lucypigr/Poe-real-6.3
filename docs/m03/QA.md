# M03 驗收 · 2026-12-22（台灣）

## 版本與範圍

- Lucypigr/Poe-real-6.3，開工 main 20badaa4e8a0a7c8dba6015efb3d96b0996cce79，保留 restore-m02。前一版 Pages revision 3a022bd，Actions 51035988298 成功。原始 49 項測試先跑過，包含 12 主動、12 輔助、六組配置、九種一般怪、六種菁英與沉鐘之王。
- Node 24、Babylon.js 8.56.2、TypeScript 5.9.3、Vite 7.3.8、Vitest 4.1.12、Playwright 1.66.1。未改套件鎖定版本。npm test -- --maxWorkers=1 共 6 檔 130 項通過，0 失敗，0 跳過。錄製時曾發生一小時模擬案例 5424ms 超出 5000ms，單獨執行全套已通過，未改時限。npm run build 執行 tsc 與 Vite 成功。Babylon 主渲染檔未壓縮約 6.35 MB，有 chunk 大小警告。
- 原連擊測試保留檢查 0–11 的時間窗，新增 12–35 各自的起手、結果與成本斷言。tests/m03.test.ts 比較 48 枚符文各自啟用與未啟用的同條件戰鬥，另驗證 12 組合法配置、重複 ID、鎖定、重登入、第三格、血量不足、重複擊殺、召喚與投射物回收。沒有窮舉所有三符文排列。
- 讀取 Notion 技術索引及 [Shader](https://app.notion.com/p/43d20ea5ce8b81c9bc41c8b823ce60db)、[Flipbook](https://app.notion.com/p/43d20ea5ce8b8182948cc0f6335482c5)、[即時特效](https://app.notion.com/p/43d20ea5ce8b811d86fce3110acd6619)、[VAT](https://app.notion.com/p/43e20ea5ce8b816491b0cb985abbed08)。保留實際骨架與三層 LOD，施法、部件和姿勢時間仍獨立。未將角色改成 VAT，尚無同質群體換批後優於現有方案的手機資料。沿用空間格、投射物池、共享材質及序列圖。影像與音效來源見 ASSET_CREDITS.md。
- [六招初驗影片](proof.mp4) 依序為崩山斬、幽月刃、灰燼隕落、腐敗瘟疫、深淵巨像、災厄符印。Chromium WebGL 2 固定中畫質，960×540 CSS、seed 1101、三個耐久敵人，1/60 秒更新，取樣 10 fps，無音軌。以 BASE 指向建置站，執行 node scripts/folio.mjs six 12 16 20 24 29 33，再以 ffmpeg -framerate 10 -i evidence/six/%03d.jpg -c:v libx264 -pix_fmt yuv420p -vf "pad=ceil(iw/2)*2:ceil(ih/2)*2" six.mp4 合成。逐段抽查連續幀，隕石落地爆裂、傳染移轉和手動引爆可見。初驗發現巨像遮身，隨後改至側前方並加友軍標示。初驗版本早於最終修改，影片播放速度不代表硬體 FPS。
- 觸控流派驗收使用 scripts/paths.mjs，從模擬等級 8、12 列舊檔，在獵場透過選單換裝、快捷鍵施放。固定一王三怪允許敵方移動與攻擊，逐步驅動遊戲與繪製，驗證存活、技能實際命中及第一組存取。這項檢查和從零通關、長時間平衡分列。
- 個別流派操作、單王與群怪策略見 [DESIGN](../../DESIGN.md)。iPhone Safari 實機、Android 硬體及長時間發熱未驗證。M01.2 歷史 iPhone 中 20 為 58.75、高 50 為 47.37、中／高／極高 100 為 28.79／28.47／26.14 FPS，僅供辨識設備差異。

## 路徑證據

- [測試摘要](tests.log) 和 [十二套觸控試玩](paths.log)。記錄每組的技能 ID、三枚符文 ID、雙方事件總數、剩餘敵人數及玩家是否存活。[裝配畫面](paths.jpg) 來自 Chromium 844×390。
- tests/crowd.test.ts 分別以投射、召喚、持續加連鎖在 100 怪下跑 3600 步。逐步檢查存活數及有限值，逐組核對每項輪替技能有命中、投射與召喚上限、最大深度與存檔可讀。瀏覽器渲染測試另列。
- [Chromium 多指](touch.log) 驗證移動中瞄準、取消、背包及恢復。[32 件背包](inventory.log) 以觸控捲動兩個區域，換上末件、關閉，確認頁面座標及縮放。
- 首版 c4e4248 的 [Actions 51047796803](https://github.com/Lucypigr/Poe-real-6.3/actions/runs/51047796803) 在第一槽替換後等待拔除第一槽超時，部署跳過。修正 src/main.ts 僅填空時前進。重新建置後 [WebGPU 模擬](sockets.log) 的 scripts/sockets.mjs 分別以 Lv.5 和 Lv.7 驗證兩槽、三槽的填入、替換與連續拔除。保留原 scripts/resonance.mjs 的檢查。

## 原地城與相容性

[鍵鼠紀錄](dungeon.log) 覆蓋起點、拾取、換裝、六個舊快捷鍵、[首領勝利](victory.jpg)、重登入及死亡重試。原地城影片 [play.webm](play.webm) 取自 Chromium WebGL 2 軟體渲染的 canvas，不含 DOM。約 270 秒僅 130 個影格，抽查起點、沿途戰鬥、階梯、首領警示與近戰，不可作真機流暢度證據。[橫向觸控](mobile.jpg)、[背包末件](bag-end.jpg)、[腳底及三把武器檢查](fitting.log)。此輪本機起始頁使用 c4e4248，重載時已改用 5f779e5 的槽位修正，修正版通關另核對 Actions。

Linux Playwright WebKit 27.2，874×348，DPR 3，觸控模擬。連點場地與第一技能，進入 32 件背包，觸控最後一件，檢查換裝 ID 7、關閉與 visualViewport.scale、scrollX、scrollY 為 1、0、0。[畫面](webkit.jpg) 和 [紀錄](webkit.log)。分區拖動另外使用 Chromium CDP 測試。未使用 iOS 實機。

## 修正與正式部署

正式遊戲 [5f779e5](https://github.com/Lucypigr/Poe-real-6.3/commit/5f779e5970d4ef75abfbd75e691ca33918effb7c) 的 [Actions 51048846453](https://github.com/Lucypigr/Poe-real-6.3/actions/runs/51048846453) 通過 6 檔 130 項、自動化地城通關與拾取、重載、重試、兩指瞄準、32 件背包和配置換拔。連續三輪回收後均為 307 meshes、37 materials、6 skeletons、0 投射物、0 幽魂。Pages 部署通過，回讀 revision、index.html、index-lNoLhy1Y.js 及 index-CFyT0ykG.css 與本機建置相符。現有 workflow 顯示名稱仍是 M02 verification and Pages，以 SHA 判斷版本。Actions 提醒部分 v4 動作從 Node 20 改以 24 運行。

Actions 上 20 怪 WebGL 2 固定中待機 2.20 FPS，戰鬥中 1.93、高 1.38。主機不同，不用於 WebGPU 快慢排序。本機三個特殊場景固定 100 隻。最初在選場景後嘗試改已鎖定數量，投射與召喚腳本超時。改為先選數量、切場景後讀回確認，再以同一遊戲產物重測。這是測試工具操作順序的變更。

[WebGPU 六輪效能與 M02 同機重跑，含原始報告](perf.md)。本機每輪都沒有前景中斷。先後單獨執行，前兩次特殊場景在開始前被鎖定的數量選單擋下，未作有效樣本。

## 正式站回測

以 curl 透過環境代理回讀正式站檔案，將相同網址的回應交給 Playwright Chromium，874×348、WebGL 2、觸控模擬。從等級 8、32 件裝備的合成舊檔實際滑動、換裝及關閉選單，確認縮放比例 1、無頁面位移。再由「符」確認 36 個技能選項和 12 套流派，選取[巨像配置](live03book.jpg)，用第二個快捷鍵[召出巨像](live03.jpg)，確認召喚物 ID 29，最後驗證[效能頁](live03perf.jpg) 顯示 M03。未使用真機。

## 使用入口

[正式遊戲](https://lucypigr.github.io/Poe-real-6.3/) · [試煉設定](https://lucypigr.github.io/Poe-real-6.3/?perf=1) · [20 怪中畫質自適應 WebGPU 預設](https://lucypigr.github.io/Poe-real-6.3/?perf=1&api=gpu&q=1&scene=battle&stress=20&seconds=60&scale=auto)

本次未找到可唯一辨識的 Notion 專案日誌，保留[可貼入的增量](NOTION.md)，共用技術知識庫保持唯讀。

## 正式版 24 招總覽

[技能錄影](skills.mp4) · [逐招畫面](skills.jpg)。錄自 5f779e5 的遊戲建置，固定 seed 1101、三個高耐久目標、WebGL 2 低畫質、640×360 CSS，輸出為 442×248 的遊戲畫布錄影。以 1/60 秒步進，每十步取一張，6 fps，無音軌。每招兩秒，技能效果可能延續超過片段。例如烙印延後引爆、巨像長時間存續、誓約到期均另有邏輯測試。近距高速彈道可能跨過擷取幀，影片不代表實際播放效能。命中事件與動作姿勢分別檢查，未達逐幀驗證所有動畫及全部三符文排列的程度。

|時間|依序每兩秒一招|
|---|---|
|00–08|崩山斬、血刃旋舞、斷魂突襲、裂骨連斬|
|08–16|幽月刃、碎星連射、獵魂弩矢、虛空散射|
|16–24|灰燼隕落、雷霆鎖鏈、冰晶長槍、熔核噴發|
|24–32|腐敗瘟疫、血契汲取、深淵烙印、枯萎領域|
|32–40|骸骨軍團、深淵巨像、幽炎法靈、亡魂獵犬|
|40–48|幽影步、災厄符印、逆刃壁壘、終焉誓約|

```sh
SURVEY=1 node scripts/folio.mjs survey $(seq 12 35)
ffmpeg -framerate 6 -i evidence/survey/%03d.jpg -c:v libx264 -pix_fmt yuv420p -crf 17 -vf "pad=ceil(iw/2)*2:ceil(ih/2)*2" skills.mp4
```
