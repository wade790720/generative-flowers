// 重複使用 p5.Graphics：換風格時筆刷的畫布還回池子，下一組筆刷直接拿去用，不必重建
class ResourceManager {
  constructor() {
    this.graphicsPool = new Map();  // "寬x高" -> { available: [], inUse: [] }
  }

  acquireGraphics(width, height) {
    const size = `${width}x${height}`;
    if (!this.graphicsPool.has(size)) this.graphicsPool.set(size, { available: [], inUse: [] });
    const pool = this.graphicsPool.get(size);

    let graphics = pool.available.pop();
    if (graphics) graphics.clear();
    else graphics = createGraphics(width, height);

    pool.inUse.push(graphics);
    return graphics;
  }

  releaseGraphics(graphics) {
    if (!graphics) return false;
    for (const pool of this.graphicsPool.values()) {
      const index = pool.inUse.indexOf(graphics);
      if (index !== -1) {
        pool.inUse.splice(index, 1);
        graphics.clear();
        pool.available.push(graphics);
        return true;
      }
    }
    graphics.remove?.();
    return false;
  }
}

let resourceManager = null;

function getResourceManager() {
  return resourceManager ??= new ResourceManager();
}

function acquireGraphics(width, height) {
  return getResourceManager().acquireGraphics(width, height);
}

function releaseGraphics(graphics) {
  return getResourceManager().releaseGraphics(graphics);
}
