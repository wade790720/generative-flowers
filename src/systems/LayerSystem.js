class Layer {
  constructor(args = {}) {
    let def = {
      graphics: acquireGraphics(width, height),
      position: createVector(0, 0),
      rotation: 0,
      scale: 1.02,
      randomId: int(random(100000))
    };
    Object.assign(def, args);
    Object.assign(this, def);

    this.graphics.translate(width / 2, height / 2);
  }
  
  clear() {
    this.graphics.clear();
  }

}

class LayerSystem {
  constructor(numLayers) {
    this.layers = [];
    this.numLayers = numLayers;
    
    this.initLayers();
  }

  initLayers() {
    for (let i = 0; i < this.numLayers; i++) {
      this.addLayer();
    }
  }

  addLayer() {
    const layer = new Layer();
    this.layers.push(layer);
    return layer;
  }

  clearAllLayer() {
    this.layers.forEach(layer => layer.clear());
  }

  update() {
    for (let layer of this.layers) {
      layer.position.x = sin(frameCount / 250 + layer.randomId + mouseX / 500) * width / 50;
      layer.position.y = cos(frameCount / 450 + layer.randomId + mouseY / 500) * width / 80;
      layer.rotation = cos(frameCount / 800 + layer.randomId) / 100;
    }
  }

  draw(mainGraphics) {
    for (let i = 0; i < this.layers.length; i++) {
      const layer = this.layers[i];
        mainGraphics.push();
        const { blur, alpha } = this.focusAt(i);
        mainGraphics.drawingContext.filter = `blur(${blur}px)`;
        mainGraphics.drawingContext.globalAlpha = alpha;

        mainGraphics.blendMode(SCREEN);
        mainGraphics.translate(layer.position.x, layer.position.y);
        mainGraphics.rotate(layer.rotation);
        mainGraphics.scale(layer.scale);
        mainGraphics.image(layer.graphics, 0, 0);
        mainGraphics.pop();
    }
  }

  

  // 圖層 0 最遠、最後一層最近，焦平面在中段偏前；遠景又糊又暗，近景只糊不暗
  focusAt(i) {
    const t = i / (this.layers.length - 1);
    const focus = 0.6;
    const d = t < focus ? (focus - t) / focus : (t - focus) / (1 - focus) * 0.5;
    return { blur: int(12 * pow(d, 1.5)), alpha: t < focus ? 1 - 0.45 * d : 1 };
  }

  // depth：0 最遠、1 最近
  getLayerForDepth(depth) {
    const n = this.layers.length;
    return this.layers[constrain(floor(depth * n), 0, n - 1)];
  }
  
}
