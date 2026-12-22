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

## M01.1 · 網格整理與美術檢查

沿用上列 CC0 Skeletons 原始版本。scripts/assets.py 呼叫 scripts/skin.py，將 Minion、Rogue、Mage、Warrior 共用皮膚與材質的身體部位分組，串接索引及屬性。保留獨立眼睛材質、原距離細節、獨立配件節點、骨架與動畫。無新外部模型、服務或費用。

角色與怪物的放大頭部、圓輪廓、純色裝甲使小螢幕容易分辨，但不足以表現寫實殘破與陰暗恐怖。後續素材優先順序如下，未在本次替換。

1. 沉鐘之王需要專屬鐘甲、破損披風、兩階段姿態和更清楚的手臂預警。現用放大 Warrior。
2. 紅披風守誓者與三種骷髏保留識別色及骨架動作接口，後續替換為風化金屬、粗織布、舊骨與有法線及粗糙度細節的貼圖，保留斜俯視武器輪廓。
3. 斷首雕像、祭壇和長廊的重複部件需專用殘破雕刻、碎邊、積灰和遠景遮擋資產。先保留 KayKit 的比例與可讀性。這一版僅限制啞光石材及階毯受光，避免 PBR 火把亮度使標準材質泛白。

## M01.2 · 美術製作及可重現來源

- 原動作來源為表首固定版本的 KayKit Adventurers Knight，作者 Kay Lousberg，CC0 1.0，見 public/hero.txt。保留 12 段動作並重新定位上身、手腕、骨盆與腿部，移除控制骨，以共同的 24 關節綁定五套專案自製外形。未再載入舊 Knight 與四隻 Skeletons 的外形和武器。KayKit Dungeon Remastered 的 torch_lit、candle_triple、banner_patternA_red 續用，授權同上表，副本 dungeon.txt。
- Votary、Husk、Shade、Cantor、Vesper 的盔甲、面甲、武器、披風、附件和鐘冠焰由專案腳本 scripts/forge.py 生成。變形用同一右手骨槽，裝備時切換對應網格。靜態塑像取 Votary 姿勢。CC0 來源允許商用、改作和再散布。
- Lancet 窗牆、Cluster 束柱、Reliquary 祭壇及 Scree 碎石為本專案原創，Blender 4.3.2 scripts/nave.py 產出 GLB、UV 及頂點光照。Lite 省去微小倒角；並非刪除遊戲物件。頂點烘焙是方向、朝向與基座衰減近似，未使用光追 GI。
- scripts/slate.py 以固定亂數與解析光源產生 shale、fracture、cavity（RGB 為 AO、粗糙度、金屬度）和六張 nave 環境貼圖。scripts/veil.py 產生 inferno 火焰序列、mist 霧遮罩、patina 表面紋理。未使用外部照片、影片、生成模型權重或第三方音檔。音效來自 src/audio.ts 的 Web Audio 合成，圖示為 src/heraldry.ts 原創 SVG。
- docs/m01.2/concept.png 為本次對話產生的原創 AI 視覺方向圖，僅供美術比對，非遊戲素材或截圖。沒有租用 GPU 或購買 API。新製作內容未另授 CC0，外部來源的 CC0 條款只適用於該來源。
- 根目錄使用已入庫的 Knight.glb 或先執行 python scripts/assets.py 重建原始套件。Python 3.12 配合 numpy、scipy、Pillow 執行 python scripts/forge.py、python scripts/slate.py、python scripts/veil.py。Blender 執行 blender -b -t 3 -P scripts/nave.py。生成後執行 npm test 及 npm run build。

## M02 · 2026-12-22 台灣

沿用上列 Kay Lousberg 的 KayKit Adventurers 1.0 固定版 Knight 骨架與 CC0 動作（public/hero.txt）。Votary.glb 的 OathCast6–11 在原動作上重新編排胸腔／雙臂旋轉，保留下肢接地與 handslot.r。普通怪物三段網格各共用同一骨架、頂點色與既有 patina.webp。所有新增輪廓與紋章由本專案生成，沒有新第三方素材、付費服務或外部生成模型。

|GLB|自製部件與用途|
|---|---|
|Ash、Knife、Choir|朽骨、剝影者、咒葬師原甲冑與武器依權重合批|
|Bastion|重甲守衛的肩甲、尖飾與盔冠|
|Fang|狂襲獸的長吻、角、爪及獠牙|
|Rot|腐敗法師的疫喙和肩部瘤簇|
|Aegis|盾衛的鑲邊鳶盾、盾徽|
|Wraith|刺客的羽刃和面刺，亦用於青綠幽魂|
|Rift|召喚者的骨扇、祭珠、祭袍|

從專案根目錄執行 `blender -b -t 2 -P scripts/crest.py`，再用具 NumPy、SciPy 的 Python 執行 `python scripts/forge.py`。盾面三角化結果保留於 scripts/crest.json。每級重建環形截面密度，合併時保留披風雙骨權重。沿用既有 inferno.webp 火焰序列、mist.webp 霧、PBR 與 Babylon shader，結合 src/world.ts 的地裂、矛尾、箭跡、陣紋、晶簇、魂線，圖標由 src/heraldry.ts 自製，音效由 src/audio.ts 合成。技術庫提供製作方法，無第三方影片或 AI 輸出混入素材。

## M03 · 2026-12-22

- 重新核對 [KayKit 骷髏套件](https://kaylousberg.itch.io/kaykit-skeletons) 和已鎖定的 Adventurers、Skeletons 來源與授權，詳見上表 public/hero.txt、dead.txt。沿用本庫 Votary 動作和 Ash、Bastion、Choir、Fang 三層骨架模型，分別用於骸骨、巨像、法靈、獵犬。調整出場、比例、友軍地標、施法動作與擊中時間。這些召喚外型仍共享敵方母型。
- src/world.ts 以 Babylon.js 的雙面帶狀網格、管線、錐面、軌跡、火焰序列 inferno.webp 及 mist.webp 合成。src/heraldry.ts 新增 24 枚原創刻印。src/audio.ts 重用並調整原創 Web Audio 音色與時長，無外部錄音。scripts/folio.mjs 自遊戲渲染擷取影像。
- 另查 Kenney Particle Pack 與 Impact Sounds，未取得足以核對的頁面內容，未匯入。Notion 技術頁為流程參考，沒有匯入第三方影片、模型權重或範例遊戲資產。無新增付費來源。

## M03.1 破誓聖堂（2026-12-22）

以下三組是 Poly Haven 個別資產，已按 [CC0 1.0](https://polyhaven.com/license) 核對下載、修改及遊戲再散布權。允許商用，無強制署名。僅取美術檔案，未散布網站或 API 資料集。原始 1K 檔名、網址及逐檔 MD5 固定在 scripts/chapel.json。

|作者與來源|改作與使用|
|---|---|
|Dimitrios Savva [Stone Floor](https://polyhaven.com/a/stone_floor)|Diffuse、OpenGL normal、ARM。朝聖廳至王座連續 1280×3328 色彩、法線、環境遮蔽粗糙度金屬度圖，另生成 UV2 光照圖。|
|Rob Tuytel [Medieval Blocks 02](https://polyhaven.com/a/medieval_blocks_02)|Diffuse、OpenGL normal、ARM 轉 WebP，套用於拱牆、柱群、祭壇、碎石和石棺。|
|Andreas Mischok [Sepulchral Chapel Basement](https://polyhaven.com/a/sepulchral_chapel_basement)|Radiance HDR 經 Babylon.js 8.56.2 HDRCubeTexture 和 EnvironmentTextureTools 預過濾、產生輻照係數及八層 mip，128 面寬 chapel.env。|

專案原創新增浮雕、頭冠、披甲和九件配件均沿用原 KayKit 動作來源與既有授權。Vigil、Tomb、Coffer 為本次 Blender 建模，含燈盞、吊鏈、墓龕及包鐵木箱。地面嵌金紋、磨蝕、祭毯、裂紋、九類技能著地特效、UI 與合成音色均為專案製作。未使用外部 AI 影片、付費素材、模型服務或新授權音檔。

### 重建順序

從 repository 根目錄執行。保留已入庫的成品，Pages 建置不依賴外站。生成 ENV 時先啟動本機 Vite，結束後移走暫存 HDR，避免重複打包。Chrome 需要 WebGL 2。模型管線沿用已入庫 Knight.glb、crest.json。裝有 Python、NumPy、SciPy、Pillow、curl 和 Blender 4.3.2 的環境可執行以下命令。

```sh
python scripts/cathedral.py
blender -b -t 2 -P scripts/offerings.py
python scripts/forge.py
node_modules/.bin/vite --host 127.0.0.1 --port 4194 --strictPort &
server=$!
sleep 5
node scripts/env.mjs
kill "$server"
mv public/chapel.hdr evidence/chapel.hdr
npm test
npm run build
```

選用 WebP、GLB 與預過濾 ENV。WebP 降低傳輸量但解碼後仍耗 GPU 記憶體。KTX2/Basis、Meshopt 需要另測 Safari 解碼、載入與法線品質，本版未接入。其他候選包含 ambientCG PavingStones036 與 Poly Haven Castle Brick 07、Old Hall，未納入成品。

## M04｜裝備與拾取

- 原創裝備附件由本專案 scripts/forge.py 在既有 KayKit CC0 骨架上離線生成。依上方既有來源取得原始檔後執行 python scripts/forge.py。public/Votary.glb 內含新兵器、護甲、飾品、盾與法器及雙持副本。沿用骨骼與 PBR 頂點色，依裝備開關網格。傳奇沿用對應基底模型。未引入新外部素材或紋理解碼器。
- src/insignia.ts 原創 SVG，18 類器形、材質、刻痕與流派徽光組合生成 61 個基底圖示和 24 個傳奇圖示。src/world.ts 的分級掉寶、傳奇光柱與地面光紋，src/audio.ts 合成提示音均為專案內製。圖示共用造形語彙，無外購圖庫。
- 參考 Notion 的 Advanced Game Architecture V1.0、Multipart Character Rig、AI Procedural Blender Asset Pipeline、GPU Texture Compression。沿用既有 Python 蒙皮管線，沒有新增需 KTX2 壓縮的大貼圖。上述筆記只用於評估技術。

## M04 補驗｜Heir 與 Twin

專案原創 scripts/forge.py 的 heirlooms() 生成 24 組傳奇飾件與四組左手副本。共用既有 Votary.glb 骨架、金屬材質與頂點色。左手武器改綁 handslot.l。以既有 public/Knight.glb 和 NumPy、SciPy 離線重建，執行 python scripts/forge.py。上方 KayKit 來源與 CC0 條款沿用。本批未引入外部模型、紋理、付費服務或額外授權條件。docs/m04/rig 影像來自專案實際 Babylon 場景。

## M05 · 2026-12-23

裂界星脈的六域徽記、切面寶石、輻射星冠、星軌與框線由本專案以 SVG 路徑和 CSS 漸層原創繪製，見 src/starmap.ts、src/starmap.css。使用瀏覽器既有字型。戰鬥追加效果沿用已有授權紀錄的 M03.1 素材。本次沒有新增外部模型、字型、付費 API 或外部素材授權。

## M06 · 2026-12-23

Poly Haven [CC0](https://polyhaven.com/license) 允許修改、商用及隨遊戲散布，不要求署名。以下各取 1k JPG 的 diff、nor_gl、arm。來源檔 SHA-256 固定於 scripts/realms.json。

| 區域 | 地面材質 | 作者 |
|---|---|---|
| 幽燼大教堂 | [Stone Floor](https://polyhaven.com/a/stone_floor) | Dimitrios Savva |
| 亡者墓窟 | [Mixed Rock Tiles](https://polyhaven.com/a/mixed_rock_tiles) | Dimitrios Savva |
| 熔獄鍛造所 | [Metal Plate](https://polyhaven.com/a/metal_plate) | Rob Tuytel |
| 永霜修道院 | [Snow 02](https://polyhaven.com/a/snow_02) | Rob Tuytel |
| 腐月深林 | [Forest Floor](https://polyhaven.com/a/forest_floor) | eye-candy.xyz |
| 裂界禁域 | [Dark Rock](https://polyhaven.com/a/dark_rock) | Amal Kumar |

在庫根目錄執行 `python scripts/courts.py`（NumPy、Pillow、curl）。下載、驗證及混合區域徽紋與風化邊界，輸出 court0～5 每區四張 WebP，包括 UV2 邊緣遮蔽。這是解析式近似，未做全場景光追 GI。

`blender -b -t 2 -P scripts/realms.py` 在 Blender 4.3.2 重建 Sanctum0～5.glb。尖塔花窗、骨龕、齒輪鍛爐、冰晶、菌根與裂界星盤為本作原創，沿用 scripts/nave.py 的建模函式與頂點光照。地圖、預警刻印、天候、環境音由程式製作。原有牆體、石棺、火把、角色及 IBL 延用上列來源與條款。無新增付費或第三方生成服務。
