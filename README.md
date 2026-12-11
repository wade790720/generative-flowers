# Generative Flowers

[![Demo](https://img.shields.io/badge/demo-GitHub%20Pages-222?logo=github)](https://wade790720.github.io/generative-flowers/)
[![Pages](https://github.com/wade790720/generative-flowers/actions/workflows/pages/pages-build-deployment/badge.svg)](https://github.com/wade790720/generative-flowers/actions/workflows/pages/pages-build-deployment)
[![p5.js](https://img.shields.io/badge/p5.js-1.11.1-ED225D?logo=p5dotjs&logoColor=white)](https://p5js.org/)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue)](LICENSE)
[![Last commit](https://img.shields.io/github/last-commit/wade790720/generative-flowers)](https://github.com/wade790720/generative-flowers/commits/main)

用 p5.js 粒子筆刷即時生長的 3D 花朵生成藝術，目前有彼岸花與薰衣草兩件作品。

線上觀看：[彼岸花](https://wade790720.github.io/generative-flowers/)、[薰衣草](https://wade790720.github.io/generative-flowers/?flower=lavender)

## 目錄

- [背景](#背景)
- [安裝](#安裝)
- [使用](#使用)
- [風格](#風格)
- [結構](#結構)
- [貢獻](#貢獻)
- [授權](#授權)

## 背景

筆刷、粒子、圖層與 3D 投影是所有花種共用的引擎，每種花只需要寫自己的形態與配色。

每一片花瓣、每一根花蕊都是一顆 3D 粒子，沿著向量生長、旋轉、縮小，每一幀用動態產生的筆刷紋理把軌跡畫進圖層。圖層依花的遠近由後往前排，焦平面在中段偏前，離焦平面越遠的圖層越模糊，遠景同時變暗。圖層以 SCREEN 混合模式疊加，所以亮度只增不減。後製先疊一層 30% 的寬光暈、一層 25% 的細光暈與一層 BURN，接著讓畫面下方三成漸漸溶進底色，再加上暗角，最後以 60% 不透明度用 MULTIPLY 疊上紙紋圖。

## 安裝

不需要建置，也沒有相依套件，p5.js v1.11.1 已放在 `lib/`。

需要：

- 支援 WebGL 的瀏覽器，例如近期版本的 Chrome、Edge、Firefox、Safari
- 一個本機靜態伺服器，擇一即可：
  - Python 3
  - Node.js（使用 `npx`）

```bash
git clone https://github.com/wade790720/generative-flowers.git
cd generative-flowers
```

## 使用

頁面會載入紙紋圖檔與花種腳本，直接雙擊開啟 HTML（`file://`）時瀏覽器會擋下這些請求，所以請用本機伺服器：

```bash
python -m http.server 8000
# 或
npx serve .
```

然後開啟：

- 彼岸花：<http://localhost:8000/index.html>
- 薰衣草：<http://localhost:8000/index.html?flower=lavender>

### 操作

用畫面底部的面板切換花種和風格。手動選了風格之後，自動輪播會停止，畫面會停在那個風格，要恢復輪播就按面板上的「開始輪播」（彼岸花每 20 秒、薰衣草每 60 秒換一次）。

| 按鍵 | 作用 |
|---|---|
| `S` | 存成 JPEG，檔名為 `花種_時間.jpg`，例如 `Lycoris_20261211T120000.jpg` |
| `D` | 開關除錯模式，畫出座標軸與每顆粒子的路徑線，左上角顯示角度、相機與粒子數 |

畫布以 1000×1000、像素密度 2 繪製，再等比例縮放到視窗大小，所以存出的圖是 2000×2000。

## 風格

| 作品 | 風格 | 畫面 |
|---|---|---|
| 彼岸花 | 經典 | 紅花黑底 |
| | 透白 | 冷調銀白花瓣、淡金細花蕊、沿花蕊的露珠、深藍夜色 |
| | 水墨 | 米白宣紙、濃淡墨色、花粉一點朱紅 |
| 薰衣草 | 經典 | 紫色花穗由下往上綻放 |
| | 藍紫 | 深靛藍夜色、灰藍綠花莖 |

### 新增風格

在該花種的 `*StyleManager.js` 裡新增一組設定，並把名稱加進 `styleNames`：

```javascript
const LYCORIS_STYLES = {
  myStyle: {
    name: '我的風格',            // 面板上顯示的名稱
    background: '#0a0b1f',       // 選填，預設黑色
    glow: '#1a2046',             // 選填，花叢背後的霧光顏色，沒有設定時不畫
    config: {
      green: { count: 3, settings: { /* 花莖筆刷 */ } },
      red:   { count: 3, settings: { /* 花瓣筆刷 */ } },
      // white、black，以及選填的 yellow、stamen、dew
    }
  }
};
```

彼岸花色槽的用途：

| 色槽 | 用在 |
|---|---|
| `green` | 花莖，必填 |
| `red`、`white`、`black` | 花瓣，三者會互相混合 |
| `yellow`（選填） | 花蕊尖端的花粉，沒有設定時不畫花粉 |
| `stamen`（選填） | 花蕊，沒有設定時沿用花瓣筆刷 |
| `dew`（選填） | 有設定時，花蕊生長途中會留下露珠 |

薰衣草的花莖同樣用 `green`，花瓣用 `purple`、`white` 與 `black`（三者互相混合），細節見 `LavenderFlower.js` 的 `LavenderBrushManager`。

引擎只能在暗底上疊加亮色。要做白底效果時，可以設定 `invert: true`，後製最後會整張反相再疊上紙紋，所以配色要寫成反相前的顏色，例如水墨的朱紅花粉在設定裡寫成青色。

## 結構

```
generative-flowers/
├── index.html                 # 唯一入口，用 ?flower= 選花種
├── LICENSE                    # MIT
├── assets/
│   └── canvas-background.jpg  # 紙紋
├── lib/
│   └── p5.min.js              # p5.js v1.11.1
├── tools/                     # 在瀏覽器主控台執行的檢查
│   ├── selftest.js            # 換風格、改視窗、除錯模式會不會出錯
│   └── snapshot.js            # 固定亂數畫出一個風格，回傳畫面雜湊
└── src/
    ├── core/                  # 生命週期、場景、風格管理
    │   ├── main.js
    │   ├── AppConfig.js
    │   ├── SceneManager.js
    │   ├── BaseStyleManager.js
    │   └── ResourceManager.js # 重複使用畫布的資源池
    ├── systems/               # 共用渲染系統
    │   ├── Particle.js
    │   ├── BrushSystem.js
    │   └── LayerSystem.js
    ├── controls/              # 輸入與介面
    │   ├── Controls.js
    │   ├── DebugManager.js
    │   └── dock.js            # 底部花種、風格面板
    ├── utils/
    │   ├── vector3d.js
    │   ├── easing.js
    │   └── shader.js
    └── flowers/
        ├── FlowerBase.js      # 共用的畫刷管理器與花朵生成器
        ├── lycoris/
        │   ├── LycorisFlower.js
        │   ├── LycorisStyleManager.js
        │   └── lycorisScene.js
        └── lavender/
            ├── LavenderFlower.js
            ├── LavenderStyleManager.js
            └── lavenderScene.js
```

腳本以 `<script>` 依序載入、透過全域變數互相呼叫，所以 HTML 裡的載入順序不能任意調換。共用腳本直接寫在 `index.html`，各花種的三個檔案則由 `index.html` 依網址參數 `?flower=` 動態載入，沒帶參數或參數不認得時載入彼岸花。

### 檢查

改完程式後，用本機伺服器開啟頁面，在主控台執行 `await import('./tools/selftest.js')`，它會連續換風格、觸發視窗縮放、開關除錯模式，檢查畫布數量有沒有增加、動畫有沒有停住、`push` 與 `pop` 是否成對，以及過程中有沒有錯誤，結果會用表格印在主控台。

只整理程式、不打算改變畫面時，可以用 `snapshot.js` 對照修改前後的畫面。它會固定亂數種子、`frameCount`、圖層漂移與滑鼠位置，畫完 600 幀後回傳第 60、200、600 幀畫面的雜湊值。

在修改前後的版本各執行一次 `(await import('./tools/snapshot.js?' + Date.now())).default('crystal')`，雜湊相同就代表每個像素都一樣。網址後面加上時間是為了避開瀏覽器快取，每次執行前也要先重新整理頁面，因為上一個場景留下的計時器會影響結果。

### 命名規範

檔案主體是一個 class 時用大駝峰（PascalCase），檔名與那個 class 同名，例如 `SceneManager.js`、`Particle.js`、`LycorisStyleManager.js`。入口腳本、函式或常數集合，以及包含多個 class 的工具集合用小駝峰（camelCase），例如 `main.js`、`easing.js`、`dock.js`、`vector3d.js`、`lycorisScene.js`。

每種花一個資料夾，放該花的 class、風格設定與場景腳本。新增花種時，在 `src/flowers/<花名>/` 下建立 `<花名>StyleManager.js`、`<花名>Flower.js` 與 `<花名>Scene.js`，類別檔用大駝峰、場景檔用小駝峰，再把花名加進 `index.html` 的 `FLOWERS` 與 `src/controls/dock.js` 的 `DOCK_FLOWERS`。

## 貢獻

問題與建議請到 [GitHub Issues](https://github.com/wade790720/generative-flowers/issues) 提出。

## 授權

本專案的程式碼以 [MIT 授權](LICENSE)釋出。`lib/p5.min.js` 是 p5.js v1.11.1，依 p5.js 本身的 LGPL-2.1 授權散布。
