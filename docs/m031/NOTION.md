# 《裂界：幽燼誓約》M03.1｜2026-12-22 台灣

0.3.1，Babylon.js 8.56.2、Vite、TypeScript，WebGPU 與 WebGL 2。Lucypigr/Poe-real-6.3 main 由 8ab7049（還原分支 restore-m03）更新至[正式程式 38792d2](https://github.com/Lucypigr/Poe-real-6.3/commit/38792d252c29d330b091a1eaaf2d270e4716f2be)。[Actions 51073353019](https://github.com/Lucypigr/Poe-real-6.3/actions/runs/51073353019) 成功，核對正式站版本與建置資源。

[開始遊戲](https://lucypigr.github.io/Poe-real-6.3/) · [手機效能](https://lucypigr.github.io/Poe-real-6.3/?perf=1) · [畫面、技能及驗收](https://github.com/Lucypigr/Poe-real-6.3/blob/main/docs/m031/QA.md) · [效能](https://github.com/Lucypigr/Poe-real-6.3/blob/main/docs/m031/perf.md) · [授權](https://github.com/Lucypigr/Poe-real-6.3/blob/main/ASSET_CREDITS.md)

地城更新石材、環境反射、地面光照、嵌紋與裝飾。調整角色盔甲、武器附件、動作混合、技能刻紋、HUD 及合成聲音。保留 36 主動、48 輔助、12 流派、雙階段 Boss、原裝備及存檔，未新增 M04 系統。

136 項自動化測試通過。通關、重載、重試、觸控模擬、32 件背包及換裝通過。12 流派實際短戰確認命中。SwiftShader WebGPU 50 怪高檔從 0.25 到 0.34 FPS，100 怪中檔繪製提交約 375 降至 230，FPS 由 0.30 降到 0.19。混戰 605.62 秒只繪製 102 幀，JS heap 69.4 至 130.9 MiB，須再追蹤。上述資料不可外推 iPhone。

Q5 尚未驗收。後續優先追蹤真機百怪、記憶體與熱降頻，改善近拍模型、共用召喚外觀、腳底接觸、技能主體與地城邊緣。SSR、VAT、完整體積光與全身 IK 未啟用。
