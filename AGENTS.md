# 維護約定

- 範圍維持 M03.1。先讀 HANDOFF.md 和 DESIGN.md，確認 Git 基準及未提交修改。
- src/game.ts 禁止依賴 DOM 或引擎。維持既有裝備、詞綴索引及存檔欄位。舊存檔不支援時保留原文，遷移需副本測試。
- 新外部資產逐件核權，更新 ASSET_CREDITS.md 與可重現腳本。禁止加入密鑰、未獲准的服務與付費依賴。
- npm test、npm run build、正常入口及觸控驗收後才發布。記錄實測硬體與模擬範圍。交接與 docs/DEVLOG.md 按台灣日期增量更新。
