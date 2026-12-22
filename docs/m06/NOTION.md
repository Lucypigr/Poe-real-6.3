# 《裂界：幽燼誓約》M06 · 2026-12-23（台灣）

Lucypigr/Poe-real-6.3 main。程式 0.6.0 [494125c](https://github.com/Lucypigr/Poe-real-6.3/commit/494125c894dc8b18551a18b891c832f9c0101bb6) 已部署。[Actions 51157392096](https://github.com/Lucypigr/Poe-real-6.3/actions/runs/51157392096) 通過，正式入口與 revision 已核對。[遊戲](https://lucypigr.github.io/Poe-real-6.3/?v=494125c) · [效能試煉](https://lucypigr.github.io/Poe-real-6.3/?perf=1)

從「境」或 M 進入裂界遠征。六個區域各八房型，三個難度。清場後走近箭頭按 F 或通行，點左上地圖開大圖。支路事件、祕庫、區域掉落與六類環境危險。擊敗首領後在北側拾取獎勵並返航。使用可重讀的 v1 地城快照，保留原本技能、裝備、熔爐與星脈。

13 套 241 項 CI 全通過。10,000 個 Seed 共 116,382 房，零自然備援，18 組強制備援通過。12 項事件分別驗證。六區巡禮主線使用合成舊角色及步進戰鬥通關。WebGPU 觸控模擬確認進場、開圖縮放、重載、退出。修正安全區殘影、伏擊升級提示、牆面遮擋及飄塵。保留先前超時和首領掉落斷言修正紀錄。

[遊玩影像與測試](https://github.com/Lucypigr/Poe-real-6.3/tree/main/docs/m06) · [效能](https://github.com/Lucypigr/Poe-real-6.3/blob/main/docs/m06/PERF.md)。SwiftShader WebGL 2 固定 20 中、50 高、100 中、100 中加 150 掉落分別為 0.43、0.22、0.23、0.33 FPS。50 和 100 怪平均值低於 M05。待 iPhone 和 Android 真機、硬體長時間測試、進階難度全路線與美術驗收。未進入 M07。
