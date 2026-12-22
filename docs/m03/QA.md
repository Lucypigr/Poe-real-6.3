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
