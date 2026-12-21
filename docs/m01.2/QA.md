# M01.2 · 沉鐘聖所驗收

2026-12-22 台灣。Babylon.js 8.56.2、TypeScript 5.9.3、Vite 7.3.8。M01.1 [還原分支](https://github.com/Lucypigr/Poe-real-6.3/tree/archive/m01.1) 94252d6 含舊遊戲 c36999e 及交接。回退時從該分支建立候選重新建置驗收，保留目前 main 歷史及存檔。

## 美術標準

[概念圖，非遊戲畫面](concept.png) 對照 DESIGN.md 的輪廓、材質與配色。Notion 已查 11 章索引、Concept-Art Driven Visual QA、Multipart Character Rig、AI Procedural Blender Asset Pipeline、AssetFurnace、Shader Web3D、AI Flipbook 和 Video-to-Realtime VFX。採固定鏡頭與受控時間取樣、共骨架、腳本化 Blender、原創序列與即時重建。當地無硬體 GPU，未安裝 AssetFurnace 模型或使用付費服務。無外部影片輸入。使用原有 CC0 動作，自製五套角色外形和原創教堂模組。

## 分層測試

- Vitest 原 23 項和新增 3 項，檢查五套骨架、裝飾、動作、模組頂點與圖示。Vite 打包 Babylon 為一個獨立模組，首頁 modulepreload 由 442 降至 1，仍有單檔超過 500 kB 提醒。
- 最初 WebGPU 浮點環境圖出現不支援的 texture filter 和 mip，畫面黑塊。已換六張 UNORM 探針。早期自適應在渲染後立即重建目標，造成 Destroyed texture，改在下一幀繪製前切換。瀏覽器測試現在攔截 GPUValidationError。中間曾在重建 dist 時重設舊測試，頁面未能載入，最終比較以建置完成的獨立場次為準。
- 霧氣遮罩 clone 導致每輪多 2 貼圖，改成共享。修正後三輪觸發特效再回收，均為 294 個網格、24 材質、7 骨架、37 貼圖，銷毀後網格及材質均 0。此為鞋底貼合修正前的檢查。
- 握點與腳底。scripts/fitting.mjs 以 36 次繪製檢查劍、斧、鐮可見性、鐮柄到右手 socket 的偏差與待機、步行、跑步、攻擊、受擊過渡。原先最深下沉約 8.1 cm，現於動畫後對主角實際鞋底投影到地表。平地樣本垂直偏差和握點偏差均小於 1 mm。這是最低點與插槽的檢查，不能保證每種坡度及動作皆無滑步或穿模。
- 角色比例與舊版有明顯差異。盔甲細部、布料擺動、環境密度、受擊與人群遮擋仍有限，未達概念圖寫實完成度。配件使用分件與權重，沒有即時布料模擬。保留原碰撞和技能前搖，未加延遲判定的停幀。

## 實機基準

M01.1 使用者回傳 iPhone Safari，WebGPU、中、自適應、seed 1101、20 怪、60.01 秒、121 次技能，CSS 874×348，DPR 3，內部 740×294。58.76 FPS，P95 17.0 ms，CPU 6.319 ms，GPU N/A。機型與溫度未知。M01.2 尚無同機回傳，中畫質 55–60 FPS、高畫質 30 FPS 皆未判定。50、100 怪和 10 分鐘仍可從同一表單選擇。
