# 2026-12-21（台灣）｜裂界 · 幽燼誓約 M01 v0.1.0

Lucypigr/Poe-real-6.3 main，基準 8b931a4。Babylon.js 8.56.2、TypeScript 5.9.3、Vite 7.3.8、Vitest 4.1.12、Playwright 1.66.1。查閱 Notion 第 11 章與 Shader Web3D、AI Flipbook VFX、AssetFurnace，採用三包 CC0 角色與地城、自製法印與武器、PBR 地面、火焰圖集和合成音。詳見 ASSET_CREDITS.md。

灰燼前庭往北經長廊至聖所，六招戰鬥、三種骷髏、雙階段沉鐘之王、12 基底、20 詞綴、四稀有度、穿戴升級、存檔和重挑。修正骨架名稱、火焰白框、碎石遮擋與繪製呼叫計數。多指測試曾放錯手指，修正事件後通過。長時模擬初次未觸發死亡，加入開場站定承傷，保留死亡驗證。

- npm test，1 套 16 通過，0 失敗、0 跳過，包含 108000 步、模擬 1 小時的邏輯負載。npm run build 成功，Vite 提示主 JS 大於 500 kB。
- Linux Chromium 156 + SwiftShader，Vite preview。WebGL 2 低畫質 960×540 鍵盤與背包操作，實際使用六招，由 9 敵至 0，升到 4 級，完成拾取、換裝、王擊殺、重載資料比對，再設定低血量驗證死亡與重挑。WebGPU 中畫質 844×390 觸控模擬通過雙指移動、瞄準、取消、背包與暫停。影片為遊戲畫布，DOM 介面見截圖。
- [戰鬥錄影](evidence/play.webm) · [分鏡](evidence/review.jpg) · [觸控](evidence/mobile.jpg) · [背包](evidence/loot.jpg) · [通關](evidence/victory.jpg)

| 後端與場景 | FPS | 幀 ms | Draw Calls | JS 堆 MiB | 啟動 ms |
|---|---:|---:|---:|---:|---:|
| WebGL 2 高，前庭 | 3.71 | 269 | 201 | 88 | 3611 |
| WebGPU 高，前庭 | 2.89 | 346 | 199 | 73 | 3546 |
| WebGL 2 低，20 | 5.03 | 199 | 343 | 83 | 2913 |
| WebGL 2 低，50 | 2.61 | 383 | 683 | 115 | 4137 |
| WebGL 2 低，100 | 1.95 | 512 | 1212 | 174 | 4818 |
| WebGPU 低，20 | 3.92 | 255 | 343 | 91 | 3820 |
| WebGPU 低，50 | 2.36 | 423 | 683 | 130 | 4148 |
| WebGPU 低，100 | 1.58 | 634 | 1212 | 165 | 4003 |

960×540，略過前 5 幀後取最近 12 幀，繪製呼叫為取樣當幀，啟動至第 4 幀，JS 堆非整機或 GPU 記憶體。固定壓測保留動畫、暫停 AI，不等同實戰。無硬體 GPU、iPhone、Android、原生與長時間渲染證據。未驗證 30 FPS 或 Q3，未進 M02。Pages 啟用 API 回傳 403，正式站待驗證。此頁可作 Notion 增量。

## 同日驗收與發布結果

[程式 cf89115](https://github.com/Lucypigr/Poe-real-6.3/commit/cf891150ade8216e5fe1ef2e229f90ea77d75913) 與 [候選 abfd71e](https://github.com/Lucypigr/Poe-real-6.3/commit/abfd71e6bfb0611b1fa218e51687d56a97891504) 已回讀，比對 62 檔 Git tree 一致。[Actions 50837869668](https://github.com/Lucypigr/Poe-real-6.3/actions/runs/50837869668) 的 verify 成功，包含 16/16、建置、六招通關、存檔重載、重挑與觸控。[操作截圖](https://github.com/Lucypigr/Poe-real-6.3/actions/runs/50837869668/artifacts/17453556650) 和 [Pages 產物](https://github.com/Lucypigr/Poe-real-6.3/actions/runs/50837869668/artifacts/17454665223) 已上傳，受保留期限限制。deploy-pages@v4 建立部署回傳 HTTP 404，整體 run 失敗，未上線。需管理者啟用 GitHub Actions 作為 Pages 來源後重跑失敗工作。Notion 尚無唯一識別的專案頁，未寫入。後續日誌提交只更新文件。

# 2026-12-22（台灣）｜M01.1 v0.1.1

main 基準 da0455f，保留 Babylon.js 8.56.2、雙後端、六招、三敵一王、四稀有度、12 基底、20 詞綴、存檔 v1。新增 [效能試煉](https://lucypigr.github.io/Poe-real-6.3/?perf=1)，桌面與手機皆可切換後端、畫質、20／50／100 隻、定點或戰鬥、60 或 600 秒與自適應，測完複製可用計時與負載報告。遊戲設定也能進入。測試模式與正式進度隔離。

- scripts/skin.py 合併同材質與同 LOD 的蒙皮部件；src/world.ts 分區合併靜態物件、凍結矩陣、停止池內動畫、管理陰影與泛光；src/perf.ts 和 src/lab.ts 控制量測、時鐘、報告和受控戰鬥。修正測試影躍離場、限制階毯與底座受光。測試 RNG 僅影響測試 Game。
- 重新執行原有 16 項加 7 項，共 23 項通過。npm run build 成功，仍有大於 500 kB 的 chunk 警告。DPR 3 模擬、WebGL 2 切 WebGPU、三輪特效回收及銷毀已檢查。
- [量測報告與限制](m01.1/PROFILE.md)。同主機、同解析度、同數量下百怪 Draw Calls 1212 → 609。WebGL 2 平均幀 791.66 → 587.91 ms，WebGPU 720.23 → 699.21 ms。WebGL 2 的 50 怪、WebGPU 的 20 怪及前庭幀時間上升。短測為最後兩種啞光材質限光前的批次優化結果，無法推論手機表現。
- 瀏覽器為 Linux Chromium SwiftShader。實體 iPhone、Android、硬體 GPU 與 Q3 未驗收。Notion 按本次指示不寫入，未開 M02。
- 後製計時回歸。5cdcf63 讀不到相機泛光，修正後 WebGPU 高畫質 60 秒每幀 5 道，另加入 CI WebGL 2 高畫質斷言。23 項測試及建置再次通過。10 分鐘穩定性結果與版本範圍見量測報告。

### 2026-12-22 台灣 · M01.1 部署核對

程式 [c36999e](https://github.com/Lucypigr/Poe-real-6.3/commit/c36999edb46adc5a79bf19f08b2b2cfa3d8cf421) 取代 5cdcf63。[Actions](https://github.com/Lucypigr/Poe-real-6.3/actions/runs/50845711104) verify、deploy 成功。23/23、建置、通關、觸控、中畫質定點與戰鬥及高畫質戰鬥各 60 秒通過。最終版同主機百怪 WebGL 2 平均 558.72 ms、WebGPU 610.54 ms，均為 609 次繪製。GL 50 與 GPU 20 仍慢於 M01。詳見[最終版數據與畫面](m01.1/PROFILE.md)。Pages 首次單檔 503，重試成功並確認 revision、測試、返回與背包。本次回填只更新文件及證據。Notion 依指示不處理。

## M01.2 / 0.1.2 · 2026-12-22 台灣

從 94252d6 建立 archive/m01.1 還原點。自製守誓者、三敵和鐘王多部件模型，骨架重定向與腳底貼合、三個裝備武器、半血冠焰，Blender 分級地城與石板 PBR，重製六招、聲音和 HUD。修復 WebGPU 環境貼圖、切換縮放與煙霧釋放。遊戲資料和進度格式不變。Vitest 26/26 及 build 成功，瀏覽器已跑通關、讀檔與觸控，鞋底校正後補入 CI。見 [驗收記錄](m01.2/QA.md)。

### M01.2 部署與驗收

4989fa1 [Actions 50863368902](https://github.com/Lucypigr/Poe-real-6.3/actions/runs/50863368902) 測試及部署成功。Pages 版本、角色、背包、WebGPU 試煉與重設均從公開入口核對。最終本機與 CI 結果、素材對照及影片見 [QA](m01.2/QA.md)。SwiftShader 同條件 20 怪 60 秒 3.59 → 1.73 FPS，手機需回測。後續只提交日誌及證據，Notion 未唯一定位，[增量備份](m01.2/NOTION.md)。

### 2026-12-22 台灣 · M01.2 真機回測

M01.2 使用者回傳 iPhone WebGPU 中畫質自適應 20 怪戰鬥，60.02 秒、121 次施放、58.75 FPS、P95 17.0 ms、CPU 4.991 ms。此輪達中畫質 55–60 FPS 目標。高畫質與 10 分鐘持續戰鬥仍待真機回測。詳見 docs/m01.2/QA.md。本次僅補文件，未改動遊戲或重新部署。

### 2026-12-22 07:44 台灣 · M01.2 高畫質實測

iPhone WebGPU 高畫質固定、50 怪戰鬥 60 秒，平均 47.37 FPS、P95 28.0 ms、CPU 9.412 ms。此輪達 30 FPS 短測目標，10 分鐘熱穩定性和 100 怪仍待驗證。詳見 docs/m01.2/QA.md。僅回填文件，未重新部署。

### 2026-12-22 07:54 台灣 · M01.2 極高畫質壓測

iPhone WebGPU 極高畫質固定 100 怪，60.01 秒，平均 26.14 FPS、P95 55.0 ms，未達 30 FPS 參考線。高畫質固定 100 怪與 10 分鐘熱穩定性仍待測。詳見 docs/m01.2/QA.md。僅回填文件，未重新部署。

### 2026-12-22 07:58 台灣 · M01.2 高畫質百怪回測

iPhone WebGPU 高畫質固定 100 怪，60.02 秒、122 次施放，平均 28.47 FPS、P95 53.0 ms。比極高畫質百怪多 2.33 FPS，仍未達穩定 30 FPS。10 分鐘熱穩定性待測。詳見 docs/m01.2/QA.md。僅更新文件。

### 2026-12-22 08:01 台灣 · M01.2 百怪三檔比較

iPhone WebGPU 中畫質固定 100 怪戰鬥，60.03 秒、121 次施放，平均 28.79 FPS、P95 51.0 ms。比高畫質多 0.32 FPS，三檔百怪皆未穩定達到 30 FPS。10 分鐘持續戰鬥待測。詳見 docs/m01.2/QA.md。僅更新文件。

### 2026-12-22 台灣 · M02 / 0.2.0 候選

自 8e344b8 新增六招、十二符文、六種推薦配置、獵場與菁英版本，保留舊地城。加入合批、三距離模型、陰影預算與投射物回收，效能頁新增四種百怪負載。49 項本機 Vitest 通過。詳細驗收、實機限制及部署追蹤見 docs/m02/QA.md。

M02 候選 c233384 已由 [Actions 50935568271](https://github.com/Lucypigr/Poe-real-6.3/actions/runs/50935568271) 驗收及部署，Pages 版本已核對。三組同機 WebGPU 比較、四個壓測入口、回收診斷、遊玩及六招影片見 [M02 驗收](m02/QA.md)。百怪中畫質繪製呼叫降 52.9%，期末 JS heap 較高，需追蹤實機。後續僅補紀錄與診斷腳本。

### 2026-12-22 台灣 · M02 手機連點與背包修正

從 main 999fb07 接續。遊戲觸控區抑制瀏覽器原生連點和縮放手勢，對話框保留垂直滑動。背包改雙欄獨立捲動、固定標頭與關閉鍵，換裝保留位置。不改戰鬥或存檔。874×348 舊版滿裝時第一件背包物品 y=516，新版 y=104。[原畫面](m02/mobile/oldbag.jpg) · [雙欄](m02/mobile/bag.jpg) · [清單底部](m02/mobile/bag-end.jpg)。Chromium 觸控模擬，合成 32 件物品及四件滿詞綴裝備，測試 874×348、667×320、568×280。舊版雙點放大無法在 Chromium 重現，iPhone Safari 真機仍待確認。

[Actions 51035988298](https://github.com/Lucypigr/Poe-real-6.3/actions/runs/51035988298) 驗收與部署成功，Pages revision.txt 對應 3a022bdffac04321c64b19ec0521e8e13ffaf7b1。以 curl 讀取正式站檔案交給 Chromium Playwright 回測，雙欄捲動、末件換裝、關閉、縮放與視窗位置通過。另於 Linux [WebKit 27.2 觸控模擬](m02/mobile/webkit.jpg) 874×348 DPR 3 點兩下場景及技能鍵，換裝與關閉後 scale=1、scrollX/Y=0。未驗證 iPhone 實機。

### 2026-12-22 台灣 · M03 0.3.0 候選

由 20badaa 延續。新增 24 項主動、36 枚符文、三槽成長、十二流派和三組保存。更新戰鬥來源、觸發限制、傳染、回程、召喚、格擋、Web Audio、技能網格與百怪負載。保留舊地城、背包修正及效能工具。基準 49 項，擴充後 130 項通過，編譯建置成功。Chromium 觸控十二組配置皆有命中，重載恢復，32 件背包末件換裝通過。詳見 docs/m03/QA.md。

M03 觸控回歸發現替換已填符文後選取跳到下一槽，導致立即拔除指向另一枚。修正為只在填空時移到下一個空位。沿用 scripts/resonance.mjs 原操作和斷言。

### 2026-12-22 台灣 · M03 發布與證據

首版 Actions 51047796803 於符文換拔失敗，修正保留原槽後 5f779e5 由 [Actions 51048846453](https://github.com/Lucypigr/Poe-real-6.3/actions/runs/51048846453) 驗收及部署，回讀正式入口檔案相符。130 項通過。三組標準及三組高負載各跑 60 秒，另以 3a022bd 重測基準。scripts/mobile.mjs 在特殊場景鎖定前先選怪物數量並回讀，scripts/folio.mjs 增加總覽錄影模式。詳見 [驗收](m03/QA.md)、[數據](m03/perf.md) 與 [Notion 增量](m03/NOTION.md)。此筆日誌不變動部署程式。iPhone Safari 新版真機驗收尚缺，未取得可唯一識別的 Notion 專案頁。

## 2026-12-22 · M03.1 候選

保留 M03 8ab7049。整合 CC0 石材、教堂 HDR、光照圖、Blender 供燈石棺與木箱、角色裝備浮雕、技能投影、音效及手機 HUD。追加混戰測試、GPU 實測降解析條件、接觸陰影薄實例。TypeScript、Vite、135 項 Vitest、Chromium 多點觸控及 32 件背包換裝通過。WebGPU 初版特效曾造成空畫面，修正後 10 分鐘混戰完成。見 [美術基準](m031/ART.md) 與 [實測](m031/final31gpu-mix-600-20-1.txt)。未認定真機及 Q5 達標。

### M03.1 · 大型遭遇

118b715 驗證與 Pages 發布通過。針對 50 怪 SSAO2 額外幾何通道退化調整場景預算，近敵與主角、Boss 優先，保留怪物與戰鬥判定。新增分級測試後 136 項通過，TypeScript、Vite 建置成功。原速錄影含軟體渲染等待，首輪繪製比較及進一步數據見 [實測紀錄](m031/perf.md)。

### 2026-12-22 台灣 · M03.1 正式站驗收

[38792d2](https://github.com/Lucypigr/Poe-real-6.3/commit/38792d252c29d330b091a1eaaf2d270e4716f2be) 已由 [Actions](https://github.com/Lucypigr/Poe-real-6.3/actions/runs/51073353019) 部署，Pages 版號與七檔比對一致。136 項通過，地城重試在獨立 runner 通過。WebKit 觸控模擬及 12 組短戰另驗。[畫面與限制](m031/QA.md) · [效能](m031/perf.md)。百怪繪製負擔部分下降，SwiftShader 整體幀率未回到 M03，真機待驗。Notion 目標頁未確認。

### 2026-12-22 台灣 · M03.1 手機畫面模糊

修正高密度螢幕中檔低於 CSS 解析度的取樣問題，低至極高分別限制為 1、1.35、1.65、2 倍，保留像素預算。設定顯示實際尺寸。未修改玩法、存檔與觸控座標。npm test -- --maxWorkers=1 共 138 項通過，npm run build 通過。[模擬裝置前後畫面與限制](m031/clarity/README.md)。

## 2026-12-22（台灣）｜M04 0.4.0

整合九部位、61 基底、100 隨機詞綴、24 傳奇、8 材料、幽燼熔爐八道工序、個人倉庫與十二流派篩選。保留 36 招、48 符文與舊裝資料。修正雷鏈套裝手位衝突、地上提示互疊與過期存檔交易。新增武器、護甲、徽記、傳奇光柱與提示音。種子 404 十萬件合法性檢查，八名自動角色 24 趟，雙後端模擬驗收。詳細證據與發布記錄見 [M04](m04/QA.md)。

### 2026-12-23 台灣｜正式站核對

M04 [fee0c15](https://github.com/Lucypigr/Poe-real-6.3/commit/fee0c15f56c99170d4eec00e42537a2279fa59d3) 已由 [Actions 51102175291](https://github.com/Lucypigr/Poe-real-6.3/actions/runs/51102175291) 發布至 [GitHub Pages](https://lucypigr.github.io/Poe-real-6.3/?v=fee0c15)。遠端 172/172 通過，六招通關、重載、重挑、搖桿同時瞄準與取消、32 件滑動換裝、掛件和物件池檢查成功。revision.txt 對應完整 SHA。入口、兩份 JS、CSS、chapel.env、nave.webp、Votary.glb 逐位元組與本機 dist 一致。後續證據提交只改文件，不重新發布。Actions 提示既有 Node 20 actions 由 Node 24 代跑，後續維護時留意。

## 2026-12-23 台灣｜M04 補驗

新增 24 組傳奇器飾與 4 組副手副本。修正左手握點、雙手接觸、單手裂刃時序及未使用部件進入主角投影清單。補驗舊檔交易中斷、分解循環及掉落機率。從 [測試與近照](m04/rig/README.md) 查看每把武器的量測與畫面。

### 2026-12-23 台灣｜M04 裝備補驗正式發布

[40e9041](https://github.com/Lucypigr/Poe-real-6.3/commit/40e9041e550877a65ddd86ee1e1e9b8cf146948f) 經 [Actions 51117916292](https://github.com/Lucypigr/Poe-real-6.3/actions/runs/51117916292) 建置、驗收與部署成功。[正式遊戲](https://lucypigr.github.io/Poe-real-6.3/?v=40e9041) · [手機效能入口](https://lucypigr.github.io/Poe-real-6.3/?perf=1) · [補驗報告](https://github.com/Lucypigr/Poe-real-6.3/blob/main/docs/m04/rig/README.md)。

本機與 CI 各通過 175/175。遠端六招通關、讀檔、重挑、多指搖桿與施放、32 件背包滑動換裝、握姿及池化檢查通過。revision.txt 核對完整程式 SHA，入口、兩份 JS、CSS、環境貼圖、地城貼圖與 Votary.glb 均和本機產物逐位元組相符。後續只提交報告。Vite 大型分塊及既有 Actions 的 Node 20 相容提示仍存在。iPhone 與 Android 真機待驗。

## 2026-12-23 · M05 裂界星脈

新增雙向星圖、配點與重置確認、專精階段、五格草稿、重複讀檔修復和百怪星脈試煉。TypeScript、Vite 與本機 Vitest 211/211 通過。使用 [固定戰鬥紀錄](m05/battles.csv) 檢查 108 場首領與怪群。三種百怪壓測分別完整模擬 3600 步。保留 M04 技能與裝備值，沒有新增付費依賴或改動渲染器。

[92c3de5](https://github.com/Lucypigr/Poe-real-6.3/commit/92c3de5c25727ce38263ca395105f3fb9d5dac43) 已上線。GitHub Actions 51143080120 驗證及 Pages 部署成功，正式版本與指定靜態檔均已核對。新增七份 60 秒 [SwiftShader 報告](m05/PERF.md)。仍需真機測試。Notion 專案頁未能辨識，已保留可貼增量。

## 2026-12-23 台灣 · M06 0.6.0 遠征

新增六區、三難度、48 房模組、12 個房內事件、六類環境傷害、迷霧地圖、支路和紀錄。主線首領連動解鎖、經驗、天賦與主題額外掉落。保留 M05、Babylon.js 8.56.2、WebGPU 和 WebGL 2。程式使用場景分房及非同步預建。實測 [M06 紀錄](m06/) 涵蓋 10,000 Seed、18 組備援、六區控制戰鬥與存檔往返。軟體渲染資料不能評估 iPhone 熱穩定性。

[494125c](https://github.com/Lucypigr/Poe-real-6.3/commit/494125c894dc8b18551a18b891c832f9c0101bb6) 已部署。[Actions](https://github.com/Lucypigr/Poe-real-6.3/actions/runs/51157392096) 241/241。六區巡禮主線控制試玩全部返航。分區及碰撞修正後重跑，含 12 項事件獨立測試。[效能](m06/PERF.md) 與 [地城影像](m06/README.md) 分開記錄。手機真機及長時間熱穩定性尚未驗證。
