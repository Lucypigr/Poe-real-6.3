# M01 / v0.1.0 交接

2026-12-21 台灣。Lucypigr/Poe-real-6.3，main 基準 8b931a42f0cda66161d114a20d4c9f32200b0df6，原庫只有 README。此候選包含遊戲與驗收證據。尚未核對正式發布。

- 入口 index.html。操作、測試指令見 README.md。核心 src/game.ts，場景 src/world.ts，輸入與持久化 src/main.ts，音訊 src/audio.ts。
- npm test 16/16，npm run build 成功。Chromium 156 軟體渲染完成一輪遊玩、重載與重挑。詳見 docs/DEVLOG.md 以及 docs/evidence。移動裝置只做橫向觸控模擬。
- Pages 原本未啟用，設定 API 回傳 403 Resource not accessible by integration。需要 repository 管理者在 Settings → Pages 選 GitHub Actions。啟用後查詢最新 commit 的 workflow，成功後核對 revision.txt、首頁、資產及實際遊玩。Notion 未找到同名專案頁，勿將日誌寫入其他遊戲或共用技術庫。
- 僅維持 M01。待實機、長時間渲染、畫質分級驗收。Q3/Q5 尚未認定。優先看百怪繪製呼叫、角色網格合併、亮處過曝、遠景空隙、斜坡落腳和武器可讀性。保留六招、舊檔鍵名、已入手物品及雙後端。
