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
