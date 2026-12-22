# M01 / v0.1.0 交接

2026-12-21 台灣。Lucypigr/Poe-real-6.3，main 基準 8b931a42f0cda66161d114a20d4c9f32200b0df6，原庫只有 README。此候選包含遊戲與驗收證據。尚未核對正式發布。

- 入口 index.html。操作、測試指令見 README.md。核心 src/game.ts，場景 src/world.ts，輸入與持久化 src/main.ts，音訊 src/audio.ts。
- npm test 16/16，npm run build 成功。Chromium 156 軟體渲染完成一輪遊玩、重載與重挑。詳見 docs/DEVLOG.md 以及 docs/evidence。移動裝置只做橫向觸控模擬。
- Pages 原本未啟用，設定 API 回傳 403 Resource not accessible by integration。需要 repository 管理者在 Settings → Pages 選 GitHub Actions。啟用後查詢最新 commit 的 workflow，成功後核對 revision.txt、首頁、資產及實際遊玩。Notion 未找到同名專案頁，勿將日誌寫入其他遊戲或共用技術庫。
- 僅維持 M01。待實機、長時間渲染、畫質分級驗收。Q3/Q5 尚未認定。優先看百怪繪製呼叫、角色網格合併、亮處過曝、遠景空隙、斜坡落腳和武器可讀性。保留六招、舊檔鍵名、已入手物品及雙後端。

## 遠端回查

main 程式 cf89115，含工作流程的候選 abfd71e。[驗收及部署](https://github.com/Lucypigr/Poe-real-6.3/actions/runs/50837869668) 的 verify 已成功，deploy 因 Pages 未設定而在建立部署時收到 404。管理者啟用後重跑該次 deploy，revision.txt 應為 abfd71e6bfb0611b1fa218e51687d56a97891504。本次文件回填無遊戲或設定變更。Notion 可直接使用 docs/DEVLOG.md。

## M01.1 / 0.1.1（2026-12-22 台灣）

本節取代以上 M01 發布待辦。基準 da0455f。管理者已設定 Pages，API 確認來源 workflow。入口為 [遊戲](https://lucypigr.github.io/Poe-real-6.3/) 與 [效能試煉](https://lucypigr.github.io/Poe-real-6.3/?perf=1)。依 docs/m01.1/PROFILE.md 重現，原始輸出、流程與限制見 docs/DEVLOG.md。既有 16 項加新 7 項全數通過，未更改正常存檔或打寶規則。不要將定點壓測等同實戰，JS heap 不代表完整 GPU 資源。下一步收集同裝置真機報告、複測短樣本退化、評估模型材質與過度繪製。不更新 Notion、不換引擎、不啟動 M02。

### M01.1 正式站已核對 · 2026-12-22 台灣

main 程式與 Pages revision.txt 為 c36999edb46adc5a79bf19f08b2b2cfa3d8cf421。[Actions 50845711104](https://github.com/Lucypigr/Poe-real-6.3/actions/runs/50845711104) 成功。文件回填不重新部署。已修正相機後製計時。雙後端通關、三輪資源回收、CI 三組 60 秒及公開站操作詳見 [PROFILE](docs/m01.1/PROFILE.md)。10 分鐘為較早中畫質穩定性樣本。留意首次載入曾有單一模組 503，重試已恢復，待評估打包與弱網啟動。優先取得 iPhone、Android 同機對照及高溫長測，檢查透明階段、GL 50 與 GPU 20 退步。不啟動 M02。

## M01.2 候選版 0.1.2 · 2026-12-22 台灣

基準 94252d6，GitHub archive/m01.1 可恢復。沿用遊戲與試煉路徑、技能和存檔。新版世界在 src/world.ts，HUD 在 src/heraldry.ts、main.ts、style.css。素材重建見 ASSET_CREDITS.md。測試、視覺與效能限制見 [QA](docs/m01.2/QA.md)。完成 26 項測試和建置。未拿到新版本手機報告前不可聲稱已達真機目標。只推進 M01.2。

### M01.2 正式入口回查

2026-12-22 台灣。程式與 revision.txt 4989fa170a7f7cab730060c155ec673bf3be85ca，[Actions](https://github.com/Lucypigr/Poe-real-6.3/actions/runs/50863368902) verify、deploy 皆成功。最後一次為測試證據及日誌文件提交，不改部署。26/26，六招通關、存檔、重挑、觸控、武器與腳底、GPU 重設及回收皆通過。完整結果與限制見 [QA](docs/m01.2/QA.md)。優先收集同一 iPhone WebGPU 中畫質自適應 20 怪戰鬥報告，核對軟體渲染退步是否波及真機。Notion 尚缺專案頁，日誌增量在 docs/m01.2/NOTION.md，勿改寫其他遊戲或共用技術庫。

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

## 2026-12-22 台灣 · M02 / 0.2.0

基準 main 8e344b8，遠端 restore-m012 已核對。「符」或 K 連接 src/main.ts 的配置與獵場入口，src/game.ts 與 src/runes.ts 實作技能、事件及敵人，src/world.ts 接入三段 GLB、攻擊動作和視覺池。保留技能前六項、Boss ID 3、裝備及 v1 存檔契約。請見 docs/m02/QA.md 及 DESIGN.md。先通過 verify 才由 Pages 發布，未執行 M03。真機與持續熱測仍待後續。

### M02 發布確認 · 2026-12-22 台灣

正式遊戲對應 c233384，Actions 50935568271 成功，Pages revision 相符。後續紀錄及診斷腳本不改動遊戲。詳見 docs/m02/QA.md 與 docs/m02/NOTION.md。M02 真機及長時間穩定性待驗證，尤其百怪期末 JS heap 偏高。無法唯一識別 Notion 專案頁，尚未線上回填。未啟動 M03。

### 2026-12-22 台灣 · M02 手機修正

src/main.ts 與 src/style.css 調整遊戲手勢與雙欄背包；scripts/inventory.mjs 驗證連點視窗、雙欄滑動、末件換裝及捲動位置。Vitest 49 項通過，Vite 建置成功。維持 v1 存檔。實機 Safari 雙點行為待確認。

手機修正版 3a022bd 已上線，Actions 51035988298 成功，正式站檔案回測與 WebKit 模擬結果見 docs/DEVLOG.md。

### 2026-12-22 台灣 · M03 候選

前版保留在 restore-m02（20badaa）。0.3.0 由「符」選 36 技能、48 符文、十二流派，Lv.6 開第三槽，Lv.7 集齊。src/grimoire.ts、runes.ts、game.ts 維護 ID 與作用。沿用 rift-oath.m01 的 version 1，載入時補 24 列及三個配置記錄，勿重排技能與物品。遇格式錯誤保留原文。舊版無法直接讀取 36 列配置，回退程式前須另存新版資料。已核對 npm test -- --maxWorkers=1、npm run build 和 scripts/paths.mjs。詳見 docs/m03/QA.md。等待實機資料，未涉及下一里程碑。

### 2026-12-22 台灣 · M03 正式驗收

首版 c4e4248 的符文換拔驗收失敗，未部署。修正後 5f779e5970d4ef75abfbd75e691ca33918effb7c 由 Actions 51048846453 部署，Pages revision、HTML、入口 JS、CSS 及巨像操作核對成功。後續提交只含腳本及驗收紀錄。見 docs/m03/QA.md、perf.md 和 NOTION.md。WebGPU 和 WebGL 2 在軟體渲染環境驗證，請勿以此評估 iPhone。建議下一次實機先從 ?perf=1&api=gpu&q=1&scene=battle&stress=20&seconds=60&scale=auto 取得 60 秒結果。保持手機橫向及前景。Notion 尚無唯一的專案頁。未修改大型天賦、製作及經濟系統。

### M03.1 · 2026-12-22 台灣 · 0.3.1 候選

M03 程式 5f779e5，文件與復原分支 restore-m03 皆指向 8ab70497f9386a67943154e31aa32a0118d4fb5c。沿用存檔 rift-oath.m01 v1、36 技能、48 符文、12 流派、六鍵、9 一般怪、雙階段 Boss。未變更 src/game.ts、技能或裝備規則。從首頁進入，?hunt 與 ?elite 沿用原遭遇變體，?perf=1 可選「混戰 · 召喚與掉寶」。手動 WebGL 2 或 WebGPU 與四檔畫質維持原入口。

環境與英雄在 src/world.ts，投影殘紋在 src/engraving.ts，音訊與介面在 src/audio.ts、style.css、heraldry.ts。重建見 ASSET_CREDITS.md。驗證用 npm test -- --maxWorkers=1、npm run build、BASE 指向 dist 根路徑的 scripts/play.mjs、touch.mjs、inventory.mjs、fitting.mjs、resonance.mjs、gallery.mjs、folio.mjs、mobile.mjs。135 項在隔離繪圖負載後通過。WebGPU 第一版有 shader uniform 緩衝區大小錯誤，已逐行拆分宣告，第一輪報告作廢。不要用手動停止 WebGPU 引擎後未提交的畫布判讀畫面。

iPhone 與硬體 GPU 尚未驗收。SwiftShader 自動化只驗相容性與場景，混戰 605.62 秒只繪製 102 幀，另有並行錄影負載。正式提交、部署及視覺缺口待驗收紀錄回填。範圍止於 M03.1。

### M03.1 · 大型遭遇修正

118b715 首版 [Actions 51070434399](https://github.com/Lucypigr/Poe-real-6.3/actions/runs/51070434399) 完成正式部署。SwiftShader 本機邊錄影邊測時通關重載後死亡等待逾 90 秒，Actions 獨立 runner 以相同案例完成勝利、重載與死亡重試。修正大型遭遇繪製成本，規則見 DESIGN.md。變更點限於初始人口超過 32 的渲染預算，接續請比對 docs/m031/perf.md。原版及修正版報告均保留。

### M03.1 · 發布核對（2026-12-22 台灣）

正式程式 38792d252c29d330b091a1eaaf2d270e4716f2be。[Actions](https://github.com/Lucypigr/Poe-real-6.3/actions/runs/51073353019) 完成 136 項測試、通關、重載、重試、觸控、資源檢查、建置與部署。[正式站](https://lucypigr.github.io/Poe-real-6.3/) revision.txt 與首頁、JS、CSS、HDR 環境、地面及主角檔案均核對。後續證據提交不另發版。還原點為 restore-m03 的 8ab7049。

[驗收索引](docs/m031/QA.md) 含八組實際前後對照及技能影片。從 [效能面板](https://lucypigr.github.io/Poe-real-6.3/?perf=1) 優先確認 iPhone 中檔 20、50、100 怪與 600 秒混戰。SwiftShader 百怪提交下降但 CPU 幀時間增加，後續應用相同解析度依序隔離材質、蒙皮與陰影成本，並多輪記錄暖機後堆積和紋理數。近拍、動作、共享特效及場景邊界仍未達 Q5。專案 Notion 頁面未能確認，增量見 [NOTION.md](docs/m031/NOTION.md)。未變更 M03 規則與存檔。

### M03.1 手機清晰度修正 · 2026-12-22 台灣

接續 9897169。中檔 874×348 DPR 3 從 740×294 改為 1179×469。以 canvas CSS 尺寸和螢幕像素比計算初始化、旋轉及自適應基準，設定內可直接看渲染尺寸。138 項測試、建置與 Chromium WebGL 2 觸控模擬的中檔尺寸切換、設定及返回驗收通過。[實際對照](docs/m031/clarity/README.md)。真機 GPU 負載及熱度待確認，請勿直接沿用舊解析度成績。

## M04 · 0.4.0｜2026-12-22 台灣

Lucypigr/Poe-real-6.3 main，舊程式基準 327fe57。B 開啟行囊，進幽燼熔爐或獵冊，?elite 可進菁英路線，?perf=1 保留測試工具。src/arsenal.ts 是物品規則與遷移入口，src/game.ts 負責事件與技能特化，src/workshop.ts 處理行囊交易，src/main.ts 檢查原存檔，src/world.ts 掛載裝備與共用掉落批次。沿用 rift-oath.m01。保留舊 ID 與原始值，請勿用舊版程式覆蓋已含新物件的存檔。回復舊程式做比較時用獨立瀏覽器環境。

[測試、證據及限制](docs/m04/QA.md) · [資料表](docs/m04/CATALOG.md)。持續追蹤實機觸控、密集掉落、各握姿與長期流派平衡，保持 M03.1 清晰度。Notion 專案頁未定位，勿寫入其他專案或共用技術庫。

### 2026-12-23 台灣｜正式站核對

M04 [fee0c15](https://github.com/Lucypigr/Poe-real-6.3/commit/fee0c15f56c99170d4eec00e42537a2279fa59d3) 已由 [Actions 51102175291](https://github.com/Lucypigr/Poe-real-6.3/actions/runs/51102175291) 發布至 [GitHub Pages](https://lucypigr.github.io/Poe-real-6.3/?v=fee0c15)。遠端 172/172 通過，六招通關、重載、重挑、搖桿同時瞄準與取消、32 件滑動換裝、掛件和物件池檢查成功。revision.txt 對應完整 SHA。入口、兩份 JS、CSS、chapel.env、nave.webp、Votary.glb 逐位元組與本機 dist 一致。後續證據提交只改文件，不重新發布。Actions 提示既有 Node 20 actions 由 Node 24 代跑，後續維護時留意。

## 2026-12-23 台灣｜M04 裝備補驗

程式基準 8acf13c，前次正式程式 fee0c15。保留存檔鍵及所有數值。scripts/forge.py 更新主角模型，src/grip.ts 控制持武器的上肢，src/world.ts 選取器飾與陰影投射者。見 [逐武器核對](docs/m04/rig/README.md)。本機 npm run build、11 套 175 項通過，100000 件生成、305 組回收及 44 組武器動作。後續仍須區別 SwiftShader 與手機真機數據。範圍止於 M04。

### 2026-12-23 台灣｜M04 裝備補驗正式發布

[40e9041](https://github.com/Lucypigr/Poe-real-6.3/commit/40e9041e550877a65ddd86ee1e1e9b8cf146948f) 經 [Actions 51117916292](https://github.com/Lucypigr/Poe-real-6.3/actions/runs/51117916292) 建置、驗收與部署成功。[正式遊戲](https://lucypigr.github.io/Poe-real-6.3/?v=40e9041) · [手機效能入口](https://lucypigr.github.io/Poe-real-6.3/?perf=1) · [補驗報告](https://github.com/Lucypigr/Poe-real-6.3/blob/main/docs/m04/rig/README.md)。

本機與 CI 各通過 175/175。遠端六招通關、讀檔、重挑、多指搖桿與施放、32 件背包滑動換裝、握姿及池化檢查通過。revision.txt 核對完整程式 SHA，入口、兩份 JS、CSS、環境貼圖、地城貼圖與 Votary.glb 均和本機產物逐位元組相符。後續只提交報告。Vite 大型分塊及既有 Actions 的 Node 20 相容提示仍存在。iPhone 與 Android 真機待驗。

## 2026-12-23 · M05 0.5.0

從 0a94dc4 接續，原 M04 正式程式 40e9041。右上「星」或 T 進入星脈，專精頁套用當級規劃，技能書另選同名流派。已實作六域 180 節點、12 核心、12 專精三階、5 份規劃，測試程式見 tests/stars.test.ts 與 scripts/stars.mjs。保留存檔鍵 rift-oath.m01、舊版技能欄、M04 經濟及清晰度。不要重排節點。驗收詳見 [M05 紀錄](docs/m05/README.md)。iPhone Safari、Android 真機待驗。Notion 尚無可核對的開發紀錄頁。

### 正式發布核對

[92c3de5](https://github.com/Lucypigr/Poe-real-6.3/commit/92c3de5c25727ce38263ca395105f3fb9d5dac43) 已經 [51143080120](https://github.com/Lucypigr/Poe-real-6.3/actions/runs/51143080120) 部署。正式 revision、HTML、兩份 JS、CSS、chapel.env、nave.webp 和 Votary.glb 均相符。CI 211/211，通關、讀檔、重挑、搖桿與瞄準、多指取消、32 件背包滑動換裝通過。工作流名稱沿用 M02，實際依 SHA 辨識。[效能對照](docs/m05/PERF.md) · [Notion 待貼紀錄](docs/m05/NOTION.md)。後續只提交文件。下一次真機驗收建議先測星脈拖曳、核心定位和儲存重載，再測效能試煉。保留 M05 範圍。

## 2026-12-23 M06 0.6.0

從 main a796ac8、Pages 程式 92c3de5 接續。入口「境」或 M，互動按 F。生成、門、碰撞、事件、導引及資料快照在 src/atlas.ts，遊戲接線在 game.ts 和 main.ts，地圖 UI 在 atlas-ui.ts，渲染分區在 courts.ts 與 world.ts。勿變更既有技能、裝備、星脈 ID 或直接用新生成器重建舊實例。舊角色無 atlas 時補預設值，未知實例版本拒絕覆寫。

執行 npm ci、npm test、npm run build，再以靜態站 BASE 執行 scripts/pilgrim.mjs 與 scripts/voyage.mjs。測試角色及證據範圍見 docs/m06。第一次試玩發現安全區播放舊敵人死亡動畫，已按區域回收並複核。北牆留出側龕，深林粒子改用透明混合。仍待 iPhone 和 Android 真機、完整長時間硬體觀測與美術評核。未進入 M07。

### M06 正式驗收 · 2026-12-23

程式 494125c，Actions 51157392096 完成，Pages revision 與 11 項檔案核對一致。13 套 241 項通過。補交文件使用 [skip ci]。完整報告及操作錄影見 docs/m06。空間索引改用可重用陣列，碰撞半徑不變。固定試煉 50、100 怪的 SwiftShader 平均幀率較 M05 低，保留全部樣本。無指定 Notion 專案頁時使用 docs/m06/NOTION.md。待真機測試。
