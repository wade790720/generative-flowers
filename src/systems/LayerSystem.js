// 圖層類 - 單一繪圖層管理
class Layer {
  constructor(args = {}) {
    // 使用資源管理器獲取graphics
    const resourceManager = getResourceManager();
    
    let def = {
      graphics: resourceManager.acquireGraphics(width, height),
      name: "Unnamed Layer",
      zIndex: 0,
      position: createVector(0, 0),
      rotation: 0,
      scale: 1.02,
      randomId: int(random(100000)),
      resourceManager: resourceManager  // 保存引用用於釋放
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
    this.resourceManager = getResourceManager();
    
    this.initLayers();
  }

  // 初始化所有圖層
  initLayers() {
    for (let i = 0; i < this.numLayers; i++) {
      this.addLayer(`Layer ${i}`);
    }
    this.sortLayers();
  }

  // 新增圖層
  addLayer(name, zIndex = this.layers.length) {
    let layer = new Layer({ 
      name: name, 
      zIndex: zIndex,
      resourceManager: this.resourceManager 
    });
    this.layers.push(layer);
    this.sortLayers();
    return layer;
  }

  // 清空所有圖層
  clearAllLayer() {
    this.layers.forEach(layer => {
      try {
        layer.clear();
      } catch (error) {
        console.error('[LAYER] Error clearing layer:', error);
      }
    });
  }

  // Z軸排序圖層
  sortLayers() {
    this.layers.sort((a, b) => a.zIndex - b.zIndex);
  }

  // 更新所有圖層位置
  update() {
    for (let layer of this.layers) {
      try {
        layer.position.x = sin(frameCount / 250 + layer.randomId + mouseX / 500) * width / 50;
        layer.position.y = cos(frameCount / 450 + layer.randomId + mouseY / 500) * width / 80;
        layer.rotation = cos(frameCount / 800 + layer.randomId) / 100;
      } catch (error) {
        console.error('[LAYER] Error updating layer:', error);
      }
    }
  }

  // 繪製所有圖層
  draw(mainGraphics) {
    for (let i = 0; i < this.layers.length; i++) {
      let layer = this.layers[i];
      if (!layer || !layer.graphics) continue;
      
      try {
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
      } catch (error) {
        console.error(`[LAYER] Error drawing layer ${i}:`, error);
      }
    }
  }

  

  // 隨機獲取圖層
  getRandomLayer(minZIndex = -Infinity, maxZIndex = Infinity) {
    if (this.layers.length === 0) {
      return null;
    }
    
    let filteredLayers = this.layers.filter(
      layer => layer && layer.zIndex >= minZIndex && layer.zIndex <= maxZIndex
    );
    
    if (filteredLayers.length === 0) {
      return null;
    }
    
    let randomIndex = floor(random(filteredLayers.length));
    return filteredLayers[randomIndex];
  }
  
}