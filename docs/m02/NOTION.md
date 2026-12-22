## 2026-12-22 台灣 · 裂界：幽燼誓約 M02 / 0.2.0

[正式遊戲](https://lucypigr.github.io/Poe-real-6.3/) · [裂界獵場](https://lucypigr.github.io/Poe-real-6.3/?hunt=1) · [菁英地城](https://lucypigr.github.io/Poe-real-6.3/?elite=1) · [效能試煉](https://lucypigr.github.io/Poe-real-6.3/?perf=1)

- Lucypigr/Poe-real-6.3 main [c233384](https://github.com/Lucypigr/Poe-real-6.3/commit/c23338411077729852883e96d235c08ce82f9bf6) 已部署並核對 revision。M01.2 的 8e344b8 已保留於 restore-m012。
- 開啟右上「符」或 K，六鍵自由配十二招。Lv.2–5 每級三枚符文，每招兩槽。提供近戰、燃燒、冰霜、連鎖、投射物、召喚推薦。原地城保留，另有獵場與菁英地城，共九類普通敵人、六個菁英詞綴、雙階段沉鐘之王。
- [Actions 50935568271](https://github.com/Lucypigr/Poe-real-6.3/actions/runs/50935568271) 成功。49 項 Vitest、建置、Boss、換裝、重載、重試、雙指、六套構築與資源回收通過。四個擴充百怪頁面可啟動。[截圖、影片、原始報告與限制](https://github.com/Lucypigr/Poe-real-6.3/blob/main/docs/m02/QA.md)。
- SwiftShader WebGPU 百怪中畫質繪製呼叫平均 981 → 462，FPS 0.91 → 1.28，JS heap 結束值 130.8 → 293.2 MiB，後續追蹤常駐占用。iPhone M02 幀率與 10 分鐘熱測待驗證。維持 Babylon.js 8.56.2 與本機 v1 存檔，未開工 M03。

- 2026-12-22 台灣，M02 手機修正 3a022bd 上線。遊戲區防雙點縮放，雙欄背包獨立滑動、換裝保留位置。49 項 Vitest、觸控、多尺寸 32 件背包與 WebKit 27.2 模擬通過，iPhone 真機待確認。[驗收與部署](https://github.com/Lucypigr/Poe-real-6.3/actions/runs/51035988298)。
