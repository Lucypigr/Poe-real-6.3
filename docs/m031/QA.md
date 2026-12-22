# 裂界：幽燼誓約｜0.3.1 遊戲畫面與驗收

[正式入口](https://lucypigr.github.io/Poe-real-6.3/) · [九種敵人的狩獵配置](https://lucypigr.github.io/Poe-real-6.3/?hunt) · [菁英配置](https://lucypigr.github.io/Poe-real-6.3/?elite) · [手機效能設定](https://lucypigr.github.io/Poe-real-6.3/?perf=1) · [數據與完整報告](perf.md) · [美術規格](ART.md) · [授權](../../ASSET_CREDITS.md)

[基準 8ab7049](https://github.com/Lucypigr/Poe-real-6.3/commit/8ab70497f9386a67943154e31aa32a0118d4fb5c) 含 M03 最後一筆文件，程式為 5f779e5。基準可從 restore-m03 還原。[118b715](https://github.com/Lucypigr/Poe-real-6.3/commit/118b7154929d3ff9c58e6435c739a1078339ed1f) 改版後，[38792d2](https://github.com/Lucypigr/Poe-real-6.3/commit/38792d252c29d330b091a1eaaf2d270e4716f2be) 再調整超過 32 怪的場景成本。未變更戰鬥數值、存檔格式或地圖碰撞。

## 同構圖遊戲引擎畫面

以下使用 Chromium、SwiftShader、WebGL 2，非 iPhone。BASE 指向各自的建置根目錄。執行 node scripts/gallery.mjs after31 2 gate choir stair crypt boss heroes foes king，前版使用相同腳本並將 after31 改為 before31。種子 1101，1280×720，高，固定視角。實際遊戲同一座地城共五個觀測位置。狩獵和菁英模式更換遭遇，並未另外新增地圖。截圖使用引擎畫布，不包含 DOM，近拍移動攝影機並調整演員站位，王座近拍指定第二階段血量。貼圖和角色皆來自遊戲執行檔。按圖片查看完整解析度。

|位置|M03|M03.1|
|---|---|---|
|入口|[![原版](before-gate2.jpg)](before-gate2.jpg)|[![新版](after-gate2.jpg)](after-gate2.jpg)|
|正廳|[![原版](before-choir2.jpg)](before-choir2.jpg)|[![新版](after-choir2.jpg)](after-choir2.jpg)|
|階梯|[![原版](before-stair2.jpg)](before-stair2.jpg)|[![新版](after-stair2.jpg)](after-stair2.jpg)|
|墓室|[![原版](before-crypt2.jpg)](before-crypt2.jpg)|[![新版](after-crypt2.jpg)](after-crypt2.jpg)|
|王座|[![原版](before-boss2.jpg)](before-boss2.jpg)|[![新版](after-boss2.jpg)](after-boss2.jpg)|
|主角|[![原版](before-heroes2.jpg)](before-heroes2.jpg)|[![新版](after-heroes2.jpg)](after-heroes2.jpg)|
|敵人|[![原版](before-foes2.jpg)](before-foes2.jpg)|[![新版](after-foes2.jpg)](after-foes2.jpg)|
|王二階|[![原版](before-king2.jpg)](before-king2.jpg)|[![新版](after-king2.jpg)](after-king2.jpg)|

整體觀察。地面嵌金不再由數十條懸浮細線拼成。階梯由紅毯識別，接近王座後換成較大的十二向嵌紋。第一輪高檔觀察到肩甲偏暗與地面偏黃，修正石材乘色、曝光和金屬亮度，再拍攝上表。近看盔甲、冠飾和武器仍見多邊形輪廓，地面局部仍能辨認相同磚塊。近景火把和蠟燭形體簡單。各房間的光源方向與配色仍有重複，場邊可見地圖外黑底。

### 入口四檔

[低 882×496](after-gate0.jpg) · [中 1084×610](after-gate1.jpg) · [高 1280×720](after-gate2.jpg) · [極高 1542×867](after-gate3.jpg)。相同視窗，固定各檔內部解析度。由左至右、由上至下排列。

![同機四檔](quality.jpg)

### 操作與影片

[進場](enter.jpg) · [觸控施法](mobile.jpg) · [32 件背包底部](bag-end.jpg) · [通關](victory.jpg) · [WebGPU 中 20](final31gpu-battle-60-20-1.jpg) · [WebGPU 高 50](budget31gpu-battle-60-50-2.jpg) · [WebGPU 中 100](budget31gpu-battle-60-100-1.jpg) · [混戰](final31gpu-mix-600-20-1.jpg)

[M03 原速](../m03/play.webm) · [M03.1 原速](play.webm)。由 scripts/play.mjs 操作正常入口，以 canvas.captureStream 錄製，無 DOM 或音軌，保留牆鐘時間。M03.1 共 137 幀、約 696 秒，軟體光柵同時處理高檔畫面擷取，間隔很長。抽幀檢查了入口、施法、階梯、警示區、王戰與收招。此檔不適合評估真機流暢度。

## 失敗與復測

- 新增混戰驗收發現綁定符文會觸發外部傳入的存檔回呼。網頁入口既有唯讀防線，另在測試驅動起始時隔離回呼。合成 600 秒混戰跑滿 36,000 次更新，確認補員、技能、掉落與零寫入。
- 原一小時模擬在並行 SwiftShader 繪製時超過 Vitest 5 秒預設。暫停獨立錄影工作後以不變測試執行 npm test -- --maxWorkers=1，先後 [135 項](tests.log)、[136 項](budget-tests.log) 通過。npm run build 包含 TypeScript 和 Vite。Babylon 主依賴區塊超過 Vite 500 kB 提示線，初次下載仍有成本。
- WebGPU 以多個 uniform 合併宣告時出現 GPUValidationError 及黑畫布，無效輪次未計入比較。改為每行單一參數後重測，核對實際混戰及三種數量畫面。注意手動暫停引擎後直接呼叫 scene.render 不會自動提交 WebGPU 畫格，以正常主迴圈為準。
- 本機邊拍攝邊玩時完成全部六個初始施放鍵、拾取換裝、Boss 勝利及重載，最後等待死亡重試逾 90 秒。保留此失敗。[第一次獨立 CI](https://github.com/Lucypigr/Poe-real-6.3/actions/runs/51070434399) 原腳本確認 retry ok。三輪召喚、投射回收後皆為 422 meshes、40 materials、6 skeletons、0 shots、0 spirits。這只驗證該路徑，長時間 heap 仍須追蹤。

## 代表技能

[九類特效 18 秒](sample31.mp4) · [四時點抽幀](sample31.jpg) · [正常遊玩錄影抽幀](route.jpg)。角色與三名敵人重置位置、生命、冷卻，種子 1101。使用 scripts/folio.mjs 呼叫實際 Game.cast、Game.tick 與 world.effect。低檔、640×360 CSS、內部 441×248，步長 1/60 秒，每 10 步擷取 1 幀，每招 12 幀。6 fps 反映模擬時間，不是 60 fps 裝置錄影，無音軌。一般挑戰流程另見 play.webm。

依序檢視崩山斬、幽月刃、灰燼隕落、冰晶長槍、雷霆鎖鏈、腐敗瘟疫、深淵巨像、災厄符印、逆刃壁壘。可辨認白金斬弧、旋刃往返、落石與延遲火焰、藍白冰晶與寒霧、放電分支、綠色腐蝕、巨像浮現、延遲符印以及金色防禦姿態。低檔小畫面中毒素和電弧的細線偏弱，多重效果重疊仍會遮住披肩。沒有逐一量測所有命中幀或每種符文排列。

## 操作證據

[WebKit 模擬截圖](bag-webkit.jpg) · [WebKit 27.2 紀錄](webkit.log) · [Chromium 觸控](touch.log) · [背包捲動](inventory.log)。WebKit Linux 模擬 874×348 DPR 3，重複點擊與更換最後一件裝備後 visualViewport.scale 為 1，scrollX、scrollY 均為 0。Chromium 同時操作搖桿與技能、取消及恢復通過。無 iPhone 硬體或 Android 裝置證據。

首版 CI 共用骨架握持點最大誤差約 0.0000005 公尺，36 個固定樣本的平地最低點誤差小於 0.000001 公尺。檢查三把武器與三套配件顯示，並未驗證樓梯每一步、所有交疊穿模或真實手指動作。此項驗收不代表具備全身 IK。

## 美術差距

目前保留 KayKit 動作重定向、部分場景道具和程式建模。五種召喚沿用對應骨架及外觀，未各自完成獨立高模。裝備為附件式顯示，未重做全身布料。場景需改善終端牆面、斷口、近拍石材和局部故事物件，火盆吊鏈與雕像仍偏簡化。SSAO2 僅在預算允許時開啟，場景光照圖為解析近似，未啟用 SSR、TAA、光線步進體積霧或 VAT。技能新增的是共用動態刻紋層，沿用多項既有輪廓、行為與序列資產。音效為程式合成，未做裝置聽感驗收。此版不評為 Q5。

## 全技能與構築

[36 招影片](skills31.mp4) · [逐招分鏡](skills31.jpg) · [12 流派戰鬥](paths.log)。先拍九種代表招，再補其餘 27 種。影片依內部 ID 0–35 排列，每招 2 秒。將 BASE 設為建置站根網址，在專案根目錄執行 `python scripts/atlas31.py`，需要 Pillow、FFmpeg 和專案的 Playwright Chromium。已經有原始影格時可加 `--encode-only`。四欄為各段第 1、3、5、8 幀。此法可看出蓄力與命中形態，無法驗收所有持續時間或符文排列。另從遊戲介面各套用一次 12 組流派，在固定 Boss 與三名敵人配置確認命中、還原和重載，沒有逐流派通關。

## 發布

[Actions 51073353019](https://github.com/Lucypigr/Poe-real-6.3/actions/runs/51073353019) 完成驗證、建置及部署。[測試摘要](ci.log) 記錄 136 項測試、地城勝利、重載、死亡再挑戰、多指、背包、裝備與釋放檢查。Pages 的 revision.txt 對應 38792d252c29d330b091a1eaaf2d270e4716f2be，[首頁與六個資源](pages.log) 和本機建置逐位元組相符。

## 範圍核對

|項目|狀態|本次證據與限制|
|---|---|---|
|R01|PASS|核對 M03、既有測試與基準影像，保留還原分支。|
|R02|PASS|ART.md 定義照明、構圖、色彩及可讀性標準。|
|R03|PARTIAL|PBR、HDR IBL、UV2 烘焙與分級陰影。間接光為近似，沒有完整全域光照。|
|R04|PARTIAL|涵蓋既有整座地城。邊界、近景道具和局部光照仍有重複。|
|R05|PARTIAL|14 套 GLB 與既有裝備附件。沿用骨架，召喚外觀仍共用。|
|R06|PARTIAL|轉身、混合與持握測試。缺完整動作重製與樓梯逐步接觸驗收。|
|R07|PARTIAL|36 招共有九類新動態刻紋。未逐一重做所有主體和符文分支。|
|R08|PARTIAL|批次化、LOD 與陰影成本下降，百怪幀率仍退步。保留骨架，未驗證 VAT。|
|R09|PASS|素材來源、轉換、授權與匯入見 ASSET_CREDITS.md。|
|R10|PARTIAL|四檔及自適應保留。大型遭遇限制高檔 SSAO2，極高未啟用 SSR。|
|R11|IMPLEMENTED|更新 HUD、圖示、背包與程序音訊。實機觸感、音量待驗。|
|R12|PARTIAL|五處場景、近拍、技能、操作錄影及存檔回歸。軟體渲染幀率限制動態評估。|
|R13|PARTIAL|三組 60 秒與一組 10 分鐘，尚無真機熱穩定資料。|
|R14|PARTIAL|程式及 Pages 已發布。Notion 專案頁未能唯一定位，保留[可貼紀錄](NOTION.md)。|

### 全技能分鏡觀察

逐列檢視 36 招的四個時點。連斬與旋舞可由軌跡的持續時間區分，隕石入鏡與落點分開，陷阱有放置與激發兩次變化。低畫質下第 7、17、19 號的投射線條在石材前偏細，第 28、29、31 號召喚閃光相近。特效重疊時需靠召喚物本體辨認種類，應再改善剪影。低頻抽幀會漏過短暫接觸，不據此斷言每次命中完全對齊。

### 正式站重查

[背包最後一列](livebag-end.jpg) · [套用巨像流派](live31book.jpg) · [戰場召喚](live31.jpg) · [效能入口](live31perf.jpg)

Chromium WebGL 2 低檔，874×348 觸控模擬，以合成舊檔準備裝備。受測試環境網路限制，透過 curl 逐一取回 Pages 的相同 URL，再交給 Playwright 載入，未測手機原生網路快取。連點後滑動至第 32 件、換裝、關閉，縮放為 1，頁面位移為 0。確認 36 招、12 種配置，觸控更換第二格並施放深淵巨像，核對召喚實體，再進入 M03.1 效能面板。過程無收集到的頁面錯誤。戰利品文字仍可能與角色重疊。
