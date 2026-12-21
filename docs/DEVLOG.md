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
