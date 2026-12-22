# 裂界：幽燼誓約｜M04 0.4.0

[最新 M04 補驗與正式部署紀錄](rig/NOTION.md)

2026-12-22 台灣。Lucypigr/Poe-real-6.3 main，基準 327fe57。沿用 M03.1 解析度、雙後端、36 技能、48 符文和舊存檔。從背包進入幽燼熔爐、倉庫、篩選與獵冊。九部位、61 種基底、100 種隨機詞綴、24 件傳奇、8 種材料及 8 種製作操作。舊裝保留原值，不重擲。新裝 T1 限掉落，傳奇與收藏禁止分解。

種子 404 共生成 100000 件，普通怪每件傳奇率 3.10%，菁英 12.60%，王必掉專屬池。24 趟自動戰鬥全勝。十二套雙傳奇配裝受控實戰命中並存活。Chromium WebGPU 與 WebGL 2 以軟體渲染測試。真機 FPS、長期經濟及全套動作穿模仍需觀察。

[遊戲](https://lucypigr.github.io/Poe-real-6.3/) · [測試報告](https://github.com/Lucypigr/Poe-real-6.3/blob/main/docs/m04/QA.md) · [圖鑑](https://github.com/Lucypigr/Poe-real-6.3/blob/main/docs/m04/CATALOG.md)

### 2026-12-23 台灣｜正式站核對

M04 [fee0c15](https://github.com/Lucypigr/Poe-real-6.3/commit/fee0c15f56c99170d4eec00e42537a2279fa59d3) 已由 [Actions 51102175291](https://github.com/Lucypigr/Poe-real-6.3/actions/runs/51102175291) 發布至 [GitHub Pages](https://lucypigr.github.io/Poe-real-6.3/?v=fee0c15)。遠端 172/172 通過，六招通關、重載、重挑、搖桿同時瞄準與取消、32 件滑動換裝、掛件和物件池檢查成功。revision.txt 對應完整 SHA。入口、兩份 JS、CSS、chapel.env、nave.webp、Votary.glb 逐位元組與本機 dist 一致。後續證據提交只改文件，不重新發布。Actions 提示既有 Node 20 actions 由 Node 24 代跑，後續維護時留意。

Linux Chromium SwiftShader WebGL 2 60 秒，20 中、50 高、100 中、100 中加 150 掉落依序為 0.31、0.23、0.32、0.25 FPS，P95 分別 4782.7、6631.0、4917.6、6164.2 ms。大量掉落 Draw Calls 382.294 降至 245.625，iPhone 與 Android 真機待驗。
