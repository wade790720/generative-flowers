// 圖層類 - 單一繪圖層管理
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
  
  // 清空圖層內容
  clear() {
    this.graphics.clear();
  }

}

// 圖層系統 - 管理多個繪圖層
class LayerSystem {
  constructor(numLayers, debug = false) {
    this.layers = [];
    this.numLayers = numLayers;
    this.debug = debug;
    
    this.initLayers();
  }

  // 初始化所有圖層
  initLayers() {
    for (let i = 0; i < this.numLayers; i++) {
      this.addLayer();
    }
  }

  // 新增圖層
  addLayer() {
    const layer = new Layer();
    this.layers.push(layer);
    return layer;
  }

  // 清空所有圖層
  clearAllLayer() {
    this.layers.forEach(layer => layer.clear());
  }

  // 更新所有圖層位置
  update() {
    for (let layer of this.layers) {
      layer.position.x = sin(frameCount / 250 + layer.randomId + mouseX / 500) * width / 50;
      layer.position.y = cos(frameCount / 450 + layer.randomId + mouseY / 500) * width / 80;
      layer.rotation = cos(frameCount / 800 + layer.randomId) / 100;
    }
  }

  // 繪製所有圖層
  draw(mainGraphics) {
    for (let i = 0; i < this.layers.length; i++) {
      const layer = this.layers[i];
        mainGraphics.push();
        let behindVal = map(i, 3, 0, 1, 0, true);

        if (i < 5) {
          mainGraphics.drawingContext.filter = `blur(${int(behindVal * 10)}px) `;
        }
        
        mainGraphics.blendMode(SCREEN);
        mainGraphics.translate(layer.position.x, layer.position.y);
        mainGraphics.rotate(layer.rotation);
        mainGraphics.scale(layer.scale);
        mainGraphics.image(layer.graphics, 0, 0);
        mainGraphics.pop();

        // Debug模式
        if (this.debug) {
          mainGraphics.push();
          mainGraphics.translate(layer.position.x + width / 2, layer.position.y + height / 2);
          mainGraphics.fill(255, 0, 0);
          mainGraphics.textSize(32);
          mainGraphics.textAlign(CENTER, CENTER);
          mainGraphics.text(`${i} (${layer.randomId})`, 0, 0);
          mainGraphics.pop();
        }
    }
  }

  

  // 隨機挑一層畫花莖（p5 的 random(陣列) 與原本 floor(random(n)) 用掉同一個亂數）
  getRandomLayer() {
    return random(this.layers);
  }
  
}
