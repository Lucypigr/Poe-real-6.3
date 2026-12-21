# M01 素材來源

下列三包皆由 Kay Lousberg（https://kaylousberg.com/）製作及散布。逐包核對所列版本根目錄 LICENSE.txt，均為 [Creative Commons Zero 1.0](https://creativecommons.org/publicdomain/zero/1.0/)，可商用、改作與再散布，署名自願。這裡僅使用作者免費 repository 所列檔案。原始授權副本位於 public。

| 套件與固定來源 | 內容和處理 | 授權副本 |
|---|---|---|
| [KayKit Adventurers 1.0](https://github.com/KayKit-Game-Assets/KayKit-Character-Pack-Adventures/tree/672074b73ba276876a19e8816ecdc5241817ab47) | Knight.glb，含材質、骨架和 12 個保留動作。用於玩家及改材質、隱藏部分肢體的石像 | hero.txt |
| [KayKit Skeletons 1.0](https://github.com/KayKit-Game-Assets/KayKit-Character-Pack-Skeletons-1.0/tree/15b62b9bad122f72926c10fb14d622c73819fa54) | Skeleton_Minion、Rogue、Mage、Warrior 的 GLB，去除檔名前綴與不用的動畫。Skeleton_Axe、Blade、Staff 的 glTF、bin 與 skeleton_texture.png 用於右手武器 | dead.txt |
| [KayKit Dungeon Remastered 1.0](https://github.com/KayKit-Game-Assets/KayKit-Dungeon-Remastered/tree/b0ca9bd96a8072ab36a3a5464f00ed1e06a16d07) | pillar_decorated、wall_archedwindow_gated、wall_broken、rubble_large、torch_lit、banner_patternA_red、candle_triple、table_medium_tablecloth_decorated_B。保留內嵌材質，重命名為 .glb、排列及縮放。stairs_wide 一併匯入備查，場內階梯用自行建模以符合坡度 | dungeon.txt |

## 專案製作

- scripts/assets.py 以固定亂數建立 ash.webp、relief.webp、pyre.webp，分別為岩石色彩、法線和 4×4 火焰序列圖。無外部照片或 AI 影片。
- src/world.ts 製作誓劍、祭紋、拱門、鋪面、階梯、法術網格、拖尾、地面投影與 Shader。src/main.ts 內嵌六招圖示。src/audio.ts 透過 Web Audio 振盪器、濾波噪聲和音量包絡產生音效，沒有外部取樣。無付費素材、權重或 GPU 服務。
- 盤點後發現 CC0 已涵蓋骨架、場景與裝備。技能需配合遊戲命中時間，選用自製序列、幾何和合成音。查閱 Notion 的 Shader Web3D、AI Flipbook VFX、AssetFurnace。採用序列圖與即時合成流程，未採用外部影片生成或 AssetFurnace 權重，未確認其商用與硬體條件。
- 重新匯入時在有 git、Python 3、NumPy、Pillow 的環境執行 python scripts/assets.py。腳本在上層使用 hero、dead、dungeon 三個資料夾，已存在時核對 SHA，不會重置現有 checkout。建置只需提交的成品，不需下載模型。
- Babylon.js core / loaders 8.56.2 採 Apache-2.0，見 public/BABYLON_LICENSE.md。Vite 設定複製該版引擎套件中 glslang 和 twgsl 的 WebGPU 編譯輔助檔至網站本機路徑。引擎授權與美術授權分開。
