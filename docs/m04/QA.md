# 幽燼誓約 M04 ｜ 驗收紀錄

[2026-12-23 續作驗收、逐武器影格及最新效能](rig/README.md)

基準 Lucypigr/Poe-real-6.3 main 327fe57c9f18435356d61a7c6388ef92d393705a。沿用 Babylon.js 8.56.2、M03.1 清晰度、後端選擇、輸入及效能面板。資料、圖示和新配件分別由 src/arsenal.ts、src/insignia.ts、scripts/forge.py 維護。[完整裝備、觸發、工序和詞綴](CATALOG.md) · [素材來源](../../ASSET_CREDITS.md)

## 可重現方式

Node 24 執行 npm ci、npm test、npm run build。以本機靜態伺服器提供 dist，設定 BASE 為其根網址（含尾斜線）。瀏覽器腳本共用 scripts/browser.mjs 的 Chromium SwiftShader 設定。各步依序執行以避免 GPU 軟體模擬爭用 CPU。

```sh
node scripts/catalog.mjs
node scripts/economy.mjs
ARMED=1 node scripts/paths.mjs
node scripts/workshop.mjs
API=gl node scripts/cabinet.mjs
API=gpu node scripts/cabinet.mjs
node scripts/inventory.mjs
node scripts/fitting.mjs
node scripts/mobile.mjs gl battle 60 20 1 m4
node scripts/mobile.mjs gl battle 60 50 2 m4
node scripts/mobile.mjs gl battle 60 100 1 m4
node scripts/mobile.mjs gl treasure 60 100 1 m4
```

## 掉落抽樣和製作

[原始輸出](economy.txt) 使用種子 404，輪流代入等級 1–12。統計單位是裝備件數，菁英實戰掉兩件。Boss 比例為測試取樣設計，不等於玩家總掉落率。

|來源|樣本|普通|魔法|稀有|傳奇|每件為傳奇|
|---|---:|---:|---:|---:|---:|---:|
|普通|85000|27382|35546|19434|2638|3.10%|
|菁英|10000|3278|889|4573|1260|12.60%|
|王|5000|0|0|0|5000|100%|

全數通過物等、範圍、限定來源、前後綴及互斥驗證。物等 1–14，61 基底、24 傳奇、100 隨機詞綴均抽到。T1 至 T5 分別有 794、6031、17853、41012、60562 條。T1 佔約 0.63%，物等至少 8。掉落模擬檢查可得性，未證明所有配裝強度相等。

每個基底各以滿庫存獨立鍛造、蝕刻四次、分解，淨消耗鐵砂 5、靈灰 6、餘燼 6。另各抽一千趟九敵路線，固定 1 級普通路線在第 4 殺可首次鍛造，平均掉落涵蓋 4.731 個部位，3 趟同時抽齊至少一對流派裝。6 級含六菁英路線第 3 殺可鍛造，平均 6.555 個部位，41 趟成對。兩組均包含最後一名王，未模擬路上死亡或裝備優劣。實際開局先穿散件，以獵冊找特定怪種。王池六件較容易重複，需留意長期倉儲及稀有裝競爭力。

## 證據範圍

- tests/relics.test.ts 固定同一組詞綴，逐件比較開關特殊效果後的戰鬥差異。另測同流派兩件同穿和讀回。曾發現風暴之眼與雙手法杖衝突，已改用項鍊基底並重測。
- paths 以 8 級合成存檔、預置雙傳奇和四個敵人，觸控選流派、施放、確認對應技能命中及存活，再還原配置。屬於受控戰鬥，並非玩家自然刷齊 24 件。
- workshop 在 874×348 觸控環境只安排前三敵位置、生命與掉落亂數，經正常快捷欄和拾取鍵進入比較、換裝、取消、分解、鍛造、蝕刻、收藏、存取、套用篩選、重載和再次命中。
- cabinet 預置地上掉落、材料與裝備，驗證傳奇光柱、封印重鑄、校準、洗除、精煉、批次保護及分頁寫入衝突。近照用遊戲角色與真實掛點調整攝影機拍攝，視野外可見場景邊界。舊三武器握持測試不代表新武器全部動作均無穿模。

## 配裝與實戰

tests/hunt.test.ts 使用八個固定種子，各自從新角色開始走兩趟地城與一趟菁英遠征，每趟結束鍛造並重新載入。腳本依附近敵人決定停步施法，拾取時以空部位及稀有度決定是否穿戴。24 趟全勝、216 次拾取、87 次換裝、24 次鍛造。八個角色都在第一趟穿到裝備。這是固定路線的自動戰鬥結果，不能推論新玩家勝率或長期難度。

[WebGPU](cabgpu) · [WebGL 2](cabgl) · [流派命中與剩餘敵數](runpaths)

|重錘與盾|雙持|
|---|---|
|![盾](m4-ward.jpg)|![雙持](m4-duo.jpg)|
|![長弓](m4-bow.jpg)|![法器](m4-spell.jpg)|

|掉落|行囊|
|---|---|
|![傳奇光柱 WebGL 2](m4-beam-gl.jpg)|![傳奇清單 WebGL 2](m4-legend-gl.jpg)|
|![傳奇光柱 WebGPU](m4-beam-gpu.jpg)|![傳奇清單 WebGPU](m4-legend-gpu.jpg)|
|![戰鬥拾取](m4-loot.jpg)|![比較](m4-compare.jpg)|
|![鍛造預覽](m4-forge.jpg)|![倉庫](m4-vault.jpg)|
|![流派篩選](m4-filter.jpg)|![再戰](m4-hammer.jpg)|

[重擊](pair0.jpg) · [暴擊](pair1.jpg) · [投射](pair2.jpg) · [雷鏈](pair3.jpg) · [冰霜](pair4.jpg) · [燃燒](pair5.jpg) · [毒素](pair6.jpg) · [汲血](pair7.jpg) · [軍團](pair8.jpg) · [巨像](pair9.jpg) · [陷阱](pair10.jpg) · [反擊](pair11.jpg)

## 本機候選驗收

- npm run build 成功，Vite 仍有大型 chunk 警告。兩個 SwiftShader 瀏覽器並行時，十分鐘及一小時模擬超過 5 秒時限，170 通過、2 超時。關閉競爭負載後原時限完整重跑，[10 套 172 項全數通過](quiettests)，無略過。
- [操作紀錄](runworkshop) · [32 件背包捲動與換裝](runinventory)。兩後端均為 Linux 軟體模擬，不能代表 iPhone Safari 或 Android 真機。

### 雕像修正

第一版 f965b3b 的流派、物品交易、雙後端與截圖結果見上。發布前取消 run 51099709034。實際檢查兩座雕像的 Clone of Left 名稱，發現 24/24 副手備件開啟。僅修改 src/world.ts 的靜態雕像附件辨識，並加入 scripts/fitting.mjs 場景斷言。修正版檢查 24 個全部停用，原握姿與足底測試通過。完整回歸曾遇一小時模擬耗時 5070 ms 超過 5000 ms，原指令未改超時再次執行 172/172 通過，保留此波動風險。重新建置及重跑壓力場景。

## 壓力對照

M03.1 327fe57 → M04 fee0c15。Linux HeadlessChrome 156，WebGL 2 SwiftShader，844×390、DPR 1，固定解析度、種子 1101、各 60 秒以上。各表列連到原始輸出，含 GPU 計時取樣、JS heap、紋理、三角面及粒子。GPU 記憶體不可用。百怪掉落測試使用 150 件地面物品。軟體渲染每輪僅十多幀，施放次數少且不同，P95 接近最慢單幀，單輪數字不足以判定真機流暢度。

|情境|版本|幀數|FPS|P95 ms|Draw Calls|Active Meshes|CPU ms|GPU ms|
|---|---|---:|---:|---:|---:|---:|---:|---:|
|20 中|[M03.1](pre4gl-battle-60-20-1.txt)|21|0.34|4076.7|114.762|247.333|516.619|2379.915|
|20 中|[M04](releasegl-battle-60-20-1.txt)|19|0.31|4782.7|110.000|241.789|636.526|2657.426|
|50 高|[M03.1](pre4gl-battle-60-50-2.txt)|16|0.26|8286.8|192.875|351.688|921.638|3164.701|
|50 高|[M04](releasegl-battle-60-50-2.txt)|14|0.23|6631.0|189.786|348.929|1088.336|4217.683|
|100 中|[M03.1](pre4gl-battle-60-100-1.txt)|12|0.20|8318.6|233.417|458.083|1867.517|3877.700|
|100 中|[M04](releasegl-battle-60-100-1.txt)|20|0.32|4917.6|245.950|469.300|929.485|2413.898|
|100 中＋150 掉落|[M03.1](pre4gl-treasure-60-100-1.txt)|17|0.26|6550.7|382.294|617.235|1622.653|2865.039|
|100 中＋150 掉落|[M04](releasegl-treasure-60-100-1.txt)|16|0.25|6164.2|245.625|472.188|1123.406|3162.288|

[百怪掉落實拍](stress.jpg) · [修正後掛件測試](finalfit)。掉落實例化後百怪加 150 件掉落少約 137 次繪製、145 個活動網格。純百怪平均繪製反而多約 13 次。20、50 怪平均幀率略低，20 怪 P95 上升。未降低清晰度、怪數或判定精度。下載成本增加，Votary.glb 從 650512 增至 2116532 bytes。不能把本輪數據外推為手機提速。

2026-12-23 台灣，fee0c15 重新通過 WebGL 2 拾取至再戰、WebGPU 傳奇顯示、鍛造及分頁衝突驗收。已更新對應截圖及操作日誌。12 流派和四組近照沿用 f965b3b，差異只在靜態雕像遮掉多餘掛件。

### 2026-12-23 台灣｜正式站核對

M04 [fee0c15](https://github.com/Lucypigr/Poe-real-6.3/commit/fee0c15f56c99170d4eec00e42537a2279fa59d3) 已由 [Actions 51102175291](https://github.com/Lucypigr/Poe-real-6.3/actions/runs/51102175291) 發布至 [GitHub Pages](https://lucypigr.github.io/Poe-real-6.3/?v=fee0c15)。遠端 172/172 通過，六招通關、重載、重挑、搖桿同時瞄準與取消、32 件滑動換裝、掛件和物件池檢查成功。revision.txt 對應完整 SHA。入口、兩份 JS、CSS、chapel.env、nave.webp、Votary.glb 逐位元組與本機 dist 一致。後續證據提交只改文件，不重新發布。Actions 提示既有 Node 20 actions 由 Node 24 代跑，後續維護時留意。
