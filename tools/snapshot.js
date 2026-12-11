// 用固定亂數種子畫出某個風格，回傳畫面的雜湊值，用來確認重構前後作品一模一樣
// 主控台：const { default: snap } = await import('./tools/snapshot.js?' + Date.now()); await snap('crystal')
// 每次比對前先重新整理頁面，兩個版本都在剛載入的狀態下各跑一次
const hash = async (data) =>
  [...new Uint8Array(await crypto.subtle.digest('SHA-256', data))].slice(0, 8).map((b) => b.toString(16).padStart(2, '0')).join('');

export default async function snap(style, frames = 600, checkpoints = [60, 200, 600]) {
  styleManager.stopAutoRotation();
  noLoop();
  await new Promise((r) => setTimeout(r, 300));

  // 薰衣草的花穗用 setTimeout 延遲生成，改成依模擬時間觸發，才不受機器快慢影響
  const realSetTimeout = window.setTimeout;
  const queue = [];
  let now = 0;
  let seq = 0;
  window.setTimeout = (fn, ms = 0) => (queue.push({ t: now + ms, s: seq++, fn }), 0);

  const canvas = drawingContext.canvas;
  const result = {};
  try {
    // 筆刷 shader 用 frameCount 當時間，建立筆刷前就要歸零
    p5.instance._setProperty('frameCount', 0);
    randomSeed(7);
    noiseSeed(7);
    styleManager.switchToStyle(style);
    // 圖層漂移看載入時抽的 randomId 和滑鼠位置，固定下來
    layerSystem.layers.forEach((layer, i) => (layer.randomId = i * 1000));
    for (let i = 1; i <= frames; i++) {
      p5.instance._setProperty('mouseX', 0);
      p5.instance._setProperty('mouseY', 0);
      redraw();
      now += 1000 / 60;
      queue.sort((a, b) => a.t - b.t || a.s - b.s);
      while (queue.length && queue[0].t <= now) queue.shift().fn();
      if (checkpoints.includes(i)) {
        result[i] = drawingContext.getImageData(0, 0, canvas.width, canvas.height).data;
      }
    }
  } finally {
    window.setTimeout = realSetTimeout;
  }
  // 迴圈中途不能 await，否則上一個場景留下的真 setTimeout 會插進來
  for (const k of Object.keys(result)) result[k] = await hash(result[k]);
  result.particles = sceneManager.getParticleCount();
  return result;
}
