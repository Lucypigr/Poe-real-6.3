# 裂界 M02 · 0.2.0 驗收

[正式入口](https://lucypigr.github.io/Poe-real-6.3/) · [裂界獵場](https://lucypigr.github.io/Poe-real-6.3/?hunt=1) · [菁英地城](https://lucypigr.github.io/Poe-real-6.3/?elite=1) · [效能試煉](https://lucypigr.github.io/Poe-real-6.3/?perf=1)

## 工程核對

- M01.2 基準 8e344b873a88e3b5117ab614ca68c81398890ecf，保留遠端 restore-m012。M02 保留 rift-oath.m01 與 v1，舊版缺少欄位時建立原六鍵與空槽，已損壞資料仍進入唯讀。測試使用合成 v1。回退至舊碼時可讀原有等級與裝備，回退前另保留新存檔副本。
- Notion 技術索引及 Concept-Art Driven Visual QA、Multipart Character Rig、Shader Web3D、AI Flipbook、Video-to-Realtime、程序化 Blender 子頁已讀。沿用 [聖所概念方向](../m01.2/concept.png)，同相機比對冷灰石面、暖色角色輪廓、紅色預警與技能辨識。自製動作與命中事件重建，未使用外部影片生成。
- Babylon 8.56.2 的 VertexAnimationBaker、BakedVertexAnimationManager 可用骨骼矩陣貼圖配實例。原 GLB 以 AnimationGroup 控制 glTF 節點，直接對 Skeleton 逐幀取樣無法保證動作對齊。此版本使用離線 skinned mesh 合批，保留獨立混合、動作時間和武器，不宣稱已部署 VAT。近距離保留原拓樸，中距離縮減環截面，8 公尺後用遠景，普通怪投影距離按品質為 0/4/7/10 公尺，接觸陰影另保留。投射物含拖尾每類池 16 枚，火星池 100，敵人每種池 5。
- 1 公尺空間格用於近鄰檢查、範圍與穿透。固定上限及次級事件保護見 [設計](../../DESIGN.md)。持續傷害與召喚隨遊戲時間，對話框暫停。壓測保持 1101 種子、六招排程和 20/50/100 原型編隊，另加四個強制百怪場景。

## 驗收方法

1. Node 24，npm ci、npm test、npm run build。原有 26 項加 6 個新技能參數案例及 17 個 M02 測試，共 49 項。含一小時邏輯模擬、每個擴充壓測 600 步、穿透與分裂、連鎖、符文、歸屬、擊殺、疊層、菁英、舊檔、三段模型與六段新動作。
2. 將 BASE 指向建置網站。node scripts/play.mjs 經鍵鼠走地城，拾取、換裝、通關、重載與死亡重試。node scripts/touch.mjs 操作雙指、取消與設定。node scripts/fitting.mjs 檢查足底及武器。node scripts/resonance.mjs 使用 844×390 觸控模擬、合成 Lv.5 舊檔和耐久靶群，實際點擊符文換裝、拔除、套用六個推薦、施放與核對傷害、存讀、三輪回收。設 API=gpu 切到 WebGPU。靶群用於驗收，沒有當作正常通關。
3. node scripts/poses.mjs knights hunt 用檢視相機對照新怪；node scripts/reel.mjs spells 12 6 可輸出固定步進新技能序列。實際觸控影片用遊戲畫布錄製，HUD 另見截圖。雲端無實體 GPU，影片流暢度無法代表手機。
4. node scripts/mobile.mjs gpu battle 60 20 1 rc auto，將末段改為 50 2 rc 或 100 1 rc 測固定畫質。原始報告及版本追溯於發布後回填。

M01.2 使用者 iPhone 真機（FPS）中 20 自適應 58.75、高 50 固定 47.37、極高 100 固定 26.14、高 100 固定 28.47、中 100 固定 28.79。M02 手機 FPS、GPU 時間及 10 分鐘熱穩定性仍待驗證。

![六名新敵人與守誓者的遊戲檢視鏡頭](knights0.jpg)

左起為重甲守衛、狂襲獸、腐敗法師、玩家、盾衛、幽魂刺客與裂界召喚者。特寫已調整盾面偏移。使用人形底骨，狂襲獸採雙足獸人，視覺仍屬風格化暗黑奇幻，未宣稱 Q5。武器與披風在極端姿勢仍可能穿插。

![符文與動作欄](codex.jpg)
![密集排列測試，最近菁英顯示全名，其他保留詞綴色框](elite.jpg)

## 2026-12-22 台灣 · 遊戲候選結果

[程式 c233384](https://github.com/Lucypigr/Poe-real-6.3/commit/c23338411077729852883e96d235c08ce82f9bf6) · [CI 與 Pages](https://github.com/Lucypigr/Poe-real-6.3/actions/runs/50935568271)

本機 npm test 4 套 49 項通過，失敗、略過皆 0。TypeScript 與 Vite 建置成功，仍有部分 JavaScript 分塊超過 500 kB 的警告。Chromium 156 軟體渲染驗收如下。

- WebGL 2，960×540，[實際開局](enter.jpg) → [換裝](loot.jpg) → [擊敗鐘王](victory.jpg)，原六招全部施放，升至 Lv.4，讀回及死亡重試通過。[過程](dungeon.log) · [畫布錄影](play.webm)
- WebGL 2，844×390，[雙指移動與瞄準、取消、行囊、設定](touch.log) 通過。
- WebGPU，844×390，[六套構築與箭雨](builds.log) 均由選單配置及觸控鍵施放，確認傷害事件、手動替換、拔除、重載、三輪矛與幽魂回收。三次收尾均為 307 網格、36 材質、6 骨架、0 投射物、0 幽魂。[畫布錄影](resonance.webm) 為未加速的 SwiftShader 畫布，選單暫停及低渲染率會造成長停頓。
- 靜態檔為實際渲染，影片無音軌，未驗實機音色。開發期 WebGL 2 的構築試玩、武器握點與 DPR 3 後端切換另有通過結果，未混用為實機驗收。

### 動態畫面

[六招固定步進影片](skills.mp4) · [取樣圖](sequence.jpg)

WebGL 2，固定中畫質，960×540 視窗，813×457 畫布，編碼補邊至 814×458。seed 1101，鏡頭固定，三名高生命目標。每四次 1/60 模擬步取一張，15 fps 回放、264 幀共 17.6 秒。錄影檢視用步進與真實 FPS 分開。每段 44 幀，只涵蓋技能開始至約 2.93 秒，長效結界與召喚的完整到期由邏輯和回收測試另外確認。序列切段時上一段短暫殘焰可能仍在消散。

|起點（秒）|畫面|
|---|---|
|0|裂地重擊蓄力、放射裂隙、碎片|
|2.93|穿魂長矛的細矛與拖尾。近距目標下可見時間較短|
|5.87|暮影箭雨的定點星紋與錯時箭跡|
|8.80|灰燼結界的固定火圈與多處火舌|
|11.73|冰封符印週期晶簇與收尾冰霧|
|14.67|幽魂離身、追擊及魂線|

## 同機 60 秒 WebGPU 軟體渲染對照

Chromium 156，SwiftShader，844×390，DPR 1，seed 1101。中 20 自適應、高 50 與中 100 固定，每組各一輪。表中解析度為收尾值，時間為毫秒，記憶體為 JS heap。GPU 計時與顯存 N/A。點選怪物數開啟原始報告。

|版本|負載|施放|解析度|FPS|P95|CPU|GPU|Draw Calls|Active Meshes|三角形估計|Heap|
|---|---|---|---|---|---|---|---|---|---|---|---|
|M01.2|[20 怪 / 中](oldgpu-battle-60-20-1.txt)|41|456×210|2.78|612.4|36.660|N/A|233.347|296.359|325862.850|76.5 MiB → 85.9 MiB|
|M02|[20 怪 / 中](rcgpu-battle-60-20-1.txt)|45|456×210|3.04|524.7|31.786|N/A|136.169|240.082|264685.978|76.3 MiB → 154.8 MiB|
|M01.2|[50 怪 / 高](oldgpu-battle-60-50-2.txt)|17|844×390|1.15|1086.7|62.380|N/A|550.739|515.551|823152.464|78.2 MiB → 95.7 MiB|
|M02|[50 怪 / 高](rcgpu-battle-60-50-2.txt)|19|844×390|1.28|1072.9|48.688|N/A|309.818|392.987|773215.247|82.5 MiB → 138.5 MiB|
|M01.2|[100 怪 / 中](oldgpu-battle-60-100-1.txt)|14|715×330|0.91|1353.3|118.420|N/A|980.727|849.327|1305536.764|75.8 MiB → 130.8 MiB|
|M02|[100 怪 / 中](rcgpu-battle-60-100-1.txt)|19|715×330|1.28|1005.7|103.190|N/A|462.260|612.364|880287.688|89.6 MiB → 293.2 MiB|

四種擴充壓測可從 [多重投射](https://lucypigr.github.io/Poe-real-6.3/?perf=1&scene=barrage)、[幽魂](https://lucypigr.github.io/Poe-real-6.3/?perf=1&scene=summon)、[持續與連鎖](https://lucypigr.github.io/Poe-real-6.3/?perf=1&scene=cascade)、[150 掉落](https://lucypigr.github.io/Poe-real-6.3/?perf=1&scene=treasure) 進入。這些是擴充場景，無 M01.2 直接對照。

軟體渲染極慢，原版每幀模擬時間上限 0.12 秒仍保留，所以相同牆鐘秒數不代表相同遊戲進度。角色死亡、粒子和技能次數會影響平均值。單次 heap 起迄受 GC 及快取影響，不能推論長期穩定或無洩漏。

百怪中畫質的 Draw Calls 下降 52.9%、Active Meshes 下降 27.9%、三角形估計下降 32.6%，CPU 每幀耗時從 118.420 降至 103.190 ms，P95 從 1353.3 降至 1005.7 ms。20 怪測試期間另有低優先級單執行緒影片編碼，該列吞吐量僅供參考。三組 M02 的期末 JS heap 均較高，尤以百怪為顯著；三段網格與更多共用模型帶來額外資源，單憑報告無法區分仍被引用的物件與待回收分配。

[額外 heap 診斷](heap.log) 使用 scripts/heap.mjs 在獨立的同配置百怪輪次透過 Chromium CDP 取樣並強制回收，此輪不參與時間比較。開始回收後 120.94 MiB，結束前後 167.90 → 155.01 MiB，骨架由 103 增至 135，包含尚在死亡動畫或池中的單位。派送非 BFCache 的 pagehide 後網格、材質、骨架歸零，回收後 115.78 MiB。此時頁面及測試引用仍在，不能視同關閉分頁，也不能從此輪推算其他輪可回收的容量。長時間常駐與真機記憶體壓力待追蹤。

[四個百怪擴充頁面](workloads.log) 另以 scripts/workloads.mjs 點選效能試煉、檢查參數後在相同網址加入 probe 讀取狀態。WebGL 2 各場景成功啟動；欄位為怪物、投射物、幽魂、法陣、掉落數量。實際取樣依序觀察到 4 枚投射物、2 名幽魂、1 個持續法陣與 150 件掉落。只計入入口和負載冒煙測試，未當作四次 60 秒報告。

## 發布

Actions 50935568271 verify 8 分 42 秒、deploy 12 秒，兩項皆成功。CI 執行原地城、觸控、握點、六構築及 WebGL 2 的 20 怪中畫質靜態、中畫質戰鬥、高畫質戰鬥各 60 秒。GitHub 提示 checkout、setup-node、upload-artifact 的 v4 Action 由 Node 20 過渡到 24，後續需追蹤。Pages revision.txt 已實讀對應 c23338411077729852883e96d235c08ce82f9bf6，後續驗收紀錄提交不觸發重建。

### 正式入口回讀

雲端 Playwright 直連回報 ENETUNREACH，改用 curl 透過環境網路代理取得同一 Pages URL 的實際檔案，由 Playwright 路由提供給 Chromium，依副檔名指定 MIME。瀏覽器中確定 [正式首頁](live.jpg) 有 12 技、6 套構築，點近戰後按第二鍵看到重擊冷卻，進入 [菁英地城](live-elite.jpg) 仍是裂地重擊。在 [測試頁](live-lab.jpg) 啟動百怪多重投射可讀到 WebGPU 100 隻。此檢查不涵蓋終端裝置的 HTTP 快取及 MIME 處理。直接 curl 與 GitHub Actions 另有驗證 revision。
