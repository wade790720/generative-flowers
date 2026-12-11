const hash = async (data) =>
  [...new Uint8Array(await crypto.subtle.digest('SHA-256', data))].slice(0, 8).map((b) => b.toString(16).padStart(2, '0')).join('');

export default async function snap(style, frames = 600, checkpoints = [60, 200, 600]) {
  styleManager.stopAutoRotation();
  noLoop();
  await new Promise((r) => setTimeout(r, 300));

  const realSetTimeout = window.setTimeout;
  const queue = [];
  let now = 0;
  let seq = 0;
  window.setTimeout = (fn, ms = 0) => (queue.push({ t: now + ms, s: seq++, fn }), 0);

  const canvas = drawingContext.canvas;
  const result = {};
  try {
    p5.instance._setProperty('frameCount', 0);
    randomSeed(7);
    noiseSeed(7);
    styleManager.switchToStyle(style);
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
  for (const k of Object.keys(result)) result[k] = await hash(result[k]);
  result.particles = sceneManager.getParticleCount();
  return result;
}
