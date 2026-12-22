## 2026-12-22｜裂界：幽燼誓約 M01.2 美術候選版

- [正式遊戲](https://lucypigr.github.io/Poe-real-6.3/)／[手機 20 怪戰鬥](https://lucypigr.github.io/Poe-real-6.3/?perf=1&api=gpu&q=1&stress=20&scene=battle&seconds=60&scale=auto)
- [Lucypigr/Poe-real-6.3 main，4989fa1](https://github.com/Lucypigr/Poe-real-6.3/commit/4989fa170a7f7cab730060c155ec673bf3be85ca) 已部署。還原分支 archive/m01.1 位於 94252d6。Babylon.js 8.56.2，玩法、裝備、存檔 v1 和壓測規則不變。
- 五種自製外形共用重新定向的 CC0 動作，三種手持武器、冠焰、地城石作、破損石板、六技特效、音效與 HUD。修復 WebGPU 環境貼圖、縮放時機與特效回收。角色與環境尚未達概念圖細節，局部穿插、場景邊界、旋斬亮度仍待調整。
- [Actions 50863368902](https://github.com/Lucypigr/Poe-real-6.3/actions/runs/50863368902) 成功。26 項測試、建置、Boss 通關、存檔、死亡重挑、多指操作、足底握點及 3 組限時測試通過。已核對 Pages 版本與入口。
- [畫面、錄影、實測與限制](https://github.com/Lucypigr/Poe-real-6.3/blob/main/docs/m01.2/QA.md)。WebGPU SwiftShader 中畫質自適應 20 怪 60 秒由 3.59 降至 1.73 FPS，P95 420.8 → 914.1 ms，不能等同 iPhone。M01.1 真機基準 58.76 FPS，M01.2 使用者回傳 iPhone WebGPU 中畫質自適應 20 怪戰鬥，60.02 秒、121 次施放、58.75 FPS、P95 17.0 ms、CPU 4.991 ms。此輪達中畫質 55–60 FPS 目標。iPhone WebGPU 高畫質固定、50 怪戰鬥 60 秒，平均 47.37 FPS、P95 28.0 ms、CPU 9.412 ms。此輪達 30 FPS 短測目標，iPhone WebGPU 極高畫質固定 100 怪，60.01 秒，平均 26.14 FPS、P95 55.0 ms，未達 30 FPS 參考線。iPhone WebGPU 高畫質固定 100 怪，60.02 秒、122 次施放，平均 28.47 FPS、P95 53.0 ms。比極高畫質百怪多 2.33 FPS，仍未達穩定 30 FPS。10 分鐘熱穩定性待測。未啟動 M02。

### 2026-12-22 08:01 台灣 · M01.2 百怪三檔比較

iPhone WebGPU 中畫質固定 100 怪戰鬥，60.03 秒、121 次施放，平均 28.79 FPS、P95 51.0 ms。比高畫質多 0.32 FPS，三檔百怪皆未穩定達到 30 FPS。10 分鐘持續戰鬥待測。詳見 docs/m01.2/QA.md。僅更新文件。
