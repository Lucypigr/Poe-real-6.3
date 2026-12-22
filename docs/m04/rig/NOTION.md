# 裂界：幽燼誓約｜M04 裝備補驗

Lucypigr/Poe-real-6.3，main，基準 8acf13c。保留 R01–R08、M03.1 清晰度與存檔。24 組傳奇 3D 器飾和 4 組副手副本，改正左手握點、雙手接觸和新單手武器的裂刃接觸時序。22 把武器、44 組動作、220 個姿勢取樣，傷害與命中特效事件對齊。只驗裂刃與焚葬代表動作，未涵蓋所有混搭與過渡。十二套雙傳奇流派受控戰鬥均命中並存活。

種子 404 生成十萬件、61 基底五種分解時點共 305 路徑、八種工序逐步讀回。WebGL 2 儲存額度失敗及 WebGPU 過期分頁寫入回滾均通過。兩座雕像多餘備件從 140 降為 24，主角預設投影清單由 75 降為 3，沒有降低畫質與怪數。模型增大 528328 bytes。壓力測試為 Linux 軟體渲染，不能推論手機效能。

### 2026-12-23 台灣｜M04 裝備補驗正式發布

[40e9041](https://github.com/Lucypigr/Poe-real-6.3/commit/40e9041e550877a65ddd86ee1e1e9b8cf146948f) 經 [Actions 51117916292](https://github.com/Lucypigr/Poe-real-6.3/actions/runs/51117916292) 建置、驗收與部署成功。[正式遊戲](https://lucypigr.github.io/Poe-real-6.3/?v=40e9041) · [手機效能入口](https://lucypigr.github.io/Poe-real-6.3/?perf=1) · [補驗報告](https://github.com/Lucypigr/Poe-real-6.3/blob/main/docs/m04/rig/README.md)。

本機與 CI 各通過 175/175。遠端六招通關、讀檔、重挑、多指搖桿與施放、32 件背包滑動換裝、握姿及池化檢查通過。revision.txt 核對完整程式 SHA，入口、兩份 JS、CSS、環境貼圖、地城貼圖與 Votary.glb 均和本機產物逐位元組相符。後續只提交報告。Vite 大型分塊及既有 Actions 的 Node 20 相容提示仍存在。iPhone 與 Android 真機待驗。

獨立重跑軟體 WebGL 2 百怪 0.29 → 0.29 FPS，百怪加 150 掉落 0.33 → 0.30 FPS。後者 CPU 耗時下降，軟體 GPU 計時上升。小樣本無法將差異歸因於單一效果。真機仍待驗證。
