# 裂界 · 幽燼誓約

M06，原創斜俯視地城 ARPG。穿過灰燼前庭與懺悔長廊，在沉鐘聖所擊敗沉鐘之王。撿起傳奇裝備後再入裂界。

**M05 裂界星脈**　點右上「星」或按 T。初始 2 點，Lv.3 選專精，Lv.6 和 Lv.10 進階，Lv.16 達 60 點。可免費預覽與收藏五套星圖。「專精」選擇推薦後，按「依目前等級」再套用並確認，主力技能與符文另至「符」配置。[操作與驗收](docs/m05/README.md)

**M04 打寶**　靠近光柱拾取，打開右上角背包（B）。點「比較」檢視或穿戴，雙持用副手選項。先收藏要保留的裝備，再分解多餘物品。到「幽燼熔爐」選基底鍛造，接著選裝備蝕刻。「獵冊」查傳奇來源，「篩選」可套用流派條件，沒有看到掉落時可重設。材料自動入袋。

[裝備圖鑑](docs/m04/CATALOG.md) · [實測與截圖](docs/m04/QA.md)

## 操作

- 鍵鼠用 WASD 移動，左鍵朝游標連斬。1～5 依序為裂刃、焚葬、霜槍、雷鏈、迴鋒。空白鍵影躍，E 拾取，B 打開行囊，Esc 設定。
- 手機轉橫向。左拇指移動，右側點按選敵或拖曳指定技能方向。靠近戰利品點拾取，點右上背包後選裝備更換。
- 避開橙紅色預警區。血量歸零可重挑，進度按網站來源儲存在本機。再入地城、重載或改畫質會重置當輪敵人與地面物品。角色等級、經驗、已拾取物品、穿戴及通關數保留。

## 重現

Node 24，先執行 npm ci，再用 npm run dev。npm test 執行 Vitest，npm run build 會先型別檢查，再以相對路徑建立 dist。必須經 HTTP(S) 載入。WebGPU 需要安全來源與可用的 adapter。測試用 Chromium 預設路徑為 /usr/bin/chromium，CI 改用 Playwright 安裝的版本。

- 自動模式先試 WebGPU，無法初始化時改用 WebGL 2。以 ?api=gpu 或 ?api=gl 強制單一後端。q=0 到 q=3 代表低到極高。
- npm run dev 啟動後，分別執行 node scripts/play.mjs、node scripts/touch.mjs。可設定 BASE 指向實際預覽網址，包含結尾斜線。API=gpu 可測 WebGPU。
- node scripts/bench.mjs gl-0-20 gl-0-50 gl-0-100 gpu-0-20 gpu-0-50 gpu-0-100 依次測量固定數量的骨架角色。輸出順序為引擎、角色數、啟動毫秒、JS 堆 MiB、當幀繪製呼叫、FPS、平均幀毫秒。
- node scripts/frames.mjs 在本機開發伺服器拍攝技能分鏡，使用人工前置狀態。正常玩家路徑在 play.mjs。
- 工作流程見 .github/workflows/pages.yml。正式版本以 revision.txt 對應 commit。部署狀態查 HANDOFF.md 和 Actions。

## M01.1 · 手機性能入口

[正式遊戲](https://lucypigr.github.io/Poe-real-6.3/) · [效能試煉](https://lucypigr.github.io/Poe-real-6.3/?perf=1) · [量測方法及原版對照](docs/m01.1/PROFILE.md)

橫向開啟效能試煉，預設中畫質、20 隻、60 秒。選擇後端、定點待機或自動戰鬥，按「開始測試」。手機保持前景，結束按「複製報告」。若系統拒絕剪貼簿權限，可長按選取報告。建議一併提供裝置型號、系統、低電量模式及發熱情況。測試不會改動正常遊戲進度。正式遊戲的設定選單也能進入，切頁會結束本輪地城。

開發重現另見 scripts/compare.mjs、scripts/mobile.mjs、scripts/lifecycle.mjs 與 scripts/visual.mjs。M01 舊版 12 幀指令只供相容，M01.1 固定對照的 20 幀樣本和限時實測分開記錄。

## M01.2 · 沉鐘聖所

[遊戲](https://lucypigr.github.io/Poe-real-6.3/) · [中畫質自適應 20 怪](https://lucypigr.github.io/Poe-real-6.3/?perf=1&api=gpu&q=1&scene=battle&scale=auto&stress=20&seconds=60) · [驗收報告](docs/m01.2/QA.md)

沿用 M01.1 的操作與存檔。普通入口不再載入舊人物外形。舞台、裝備及動作規格見 DESIGN.md，生成與授權見 ASSET_CREDITS.md。若瀏覽器不支援 WebGPU，可在效能試煉選擇 WebGL 2。測試自動補員，不會修改遊戲進度。

以相同 BASE 重現。node scripts/fitting.mjs 測試鞋底、右手和三種武器。node scripts/poses.mjs roster 產生角色檢查鏡頭。node scripts/reel.mjs release 將受控技能取樣存至 evidence/release。node scripts/mobile.mjs gpu battle 60 20 1 final auto 執行 60 秒固定種子戰鬥。20 可換成 50、100，60 可換成 600，1 換成 2 為高畫質。省略最後兩項保留既有固定畫質測試介面。

## M06 裂界遠征

在橫向畫面右上點「境」或按 M，選地區及難度。入口可整備。沿金色箭頭走近門，清場後按通行或 F。紅紋先警示再生效。小地圖可開啟大圖、拖動與縮放。支路有交易、挑戰、機關與秘藏。拾取需要的裝備再從王座北側離開。主動結束遠征會放棄該實例和未撿物品。

舊角色可直接進第一區。地城存於相同網站的 localStorage，使用同一瀏覽器及來源繼續。測試入口 ?perf=1 不寫入角色。見 [M06 驗收](docs/m06/)。
