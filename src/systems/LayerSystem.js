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
    }
  }

  

  getRandomLayer() {
    return random(this.layers);
  }
  
}
