## 《裂界：幽燼誓約》M03 · 2026-12-22（台灣）

[正式遊戲](https://lucypigr.github.io/Poe-real-6.3/) · [手機效能試煉](https://lucypigr.github.io/Poe-real-6.3/?perf=1) · [程式 5f779e5](https://github.com/Lucypigr/Poe-real-6.3/commit/5f779e5970d4ef75abfbd75e691ca33918effb7c) · [Actions 51048846453](https://github.com/Lucypigr/Poe-real-6.3/actions/runs/51048846453)

main 0.3.0。從「符」切換 36 種主動和 48 枚輔助，Lv.2–5 每級各系新增一招，Lv.6 第三槽、Lv.7 集齊。十二套流派可套在選定快捷鍵，整套快捷欄與符文可另存三組。修正替換第一槽後立即拔除會指向第二槽的問題。沿用 Babylon.js 8.56.2、雙後端、四檔畫質及既有存檔鍵。M02 可恢復分支 restore-m02。新版配置不應直接交回舊程式讀取。

GitHub Actions 全套 130 項通過並部署，Pages revision 及入口程式相符。已跑自動通關、換裝、重試、合成舊檔、12 組觸控戰鬥、雙指、32 件背包及 WebKit 27.2 模擬。首版 c4e4248 在拔除符文時未通過，未部署。技術索引僅供查閱，未改寫。

本機 WebGPU SwiftShader，20 中、50 高、100 中的 M02 同機重跑為 0.35、0.22、0.31 FPS，M03 為 0.37、0.25、0.30 FPS。百怪投射、召喚、持續與連鎖各 0.23、0.20、0.26 FPS。樣本很少，百怪 CPU 平均時間較高。每組另做百怪特殊負載 3600 步邏輯驗證。iPhone Safari 真機、硬體 GPU、熱穩定性、長期平衡及最終 Q5 美術尚無驗收結論。

[驗收及影像](https://github.com/Lucypigr/Poe-real-6.3/blob/main/docs/m03/QA.md) · [效能數據](https://github.com/Lucypigr/Poe-real-6.3/blob/main/docs/m03/perf.md) · [流派操作](https://github.com/Lucypigr/Poe-real-6.3/blob/main/DESIGN.md)
