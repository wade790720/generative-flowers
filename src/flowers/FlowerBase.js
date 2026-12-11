class FlowerBrushManager {
  constructor(styleConfig = {}) {
    this.brushes = {};
    this.mixedBrushes = {};
    this.brushConfigs = styleConfig;
  }

  updateStyle(styleConfig) {
    this.brushConfigs = styleConfig;
  }

  _createBrush(config) {
    const settings = { ...config.settings };
    if (typeof settings.brushColor === 'function') {
      settings.brushColor = settings.brushColor();
    }
    if (typeof settings.brushNoiseScale === 'function') {
      settings.brushNoiseScale = settings.brushNoiseScale();
    }
    return brushSystem.createBrush(settings);
  }

  _generateBrushSet(config, colorType) {
    const brushes = [];
    for (let i = 0; i < config.count; i++) {
      brushes.push(this._createBrush(config));
    }
    return brushes;
  }

  _generateMixedBrushes(brush1, brush2, count = 2) {
    return Array.from({ length: count }).map(() =>
      mergeBrushHeads(random(brush1), random(brush2))
    );
  }

  initializeAllBrushes() {
    [...Object.values(this.brushes), ...Object.values(this.mixedBrushes)].flat().forEach(b => b.dispose());

    colorMode(HSB);

    this.brushes = {};
    this.mixedBrushes = {};
    
    Object.keys(this.brushConfigs).forEach(colorKey => {
      if (this.brushConfigs[colorKey] && this.brushConfigs[colorKey].count) {
        this.brushes[colorKey] = this._generateBrushSet(this.brushConfigs[colorKey], colorKey);
      }
    });

    this._generateBasicMixedBrushes();
  }

  _generateBasicMixedBrushes() {
    const colorKeys = Object.keys(this.brushes);
    if (colorKeys.includes('green')) {
      this.mixedBrushes.plant = this._generateMixedBrushes(this.brushes.green, this.brushes.green);
    }
  }

  getBrush(type) {
    return this.brushes[type] || [];
  }

  getMixedBrush(type) {
    return this.mixedBrushes[type] || [];
  }

  getRandomPetalBrushes() {
    const availableOptions = [];
    
    Object.keys(this.brushes).forEach(key => {
      if (this.brushes[key] && this.brushes[key].length > 0) {
        availableOptions.push(this.brushes[key]);
      }
    });
    
    Object.keys(this.mixedBrushes).forEach(key => {
      if (this.mixedBrushes[key] && this.mixedBrushes[key].length > 0) {
        availableOptions.push(this.mixedBrushes[key]);
      }
    });
    
    if (availableOptions.length === 0) {
      return [];
    }
    
    return random(availableOptions);
  }
}

class BaseFlowerGenerator {
  constructor(brushManager) {
    this.brushManager = brushManager;
  }

  generateFlower(stemParticle) {
    const flowerParams = this._calculateFlowerParameters(stemParticle);
    this._generatePetals(stemParticle, flowerParams);
  }

  _calculateFlowerParameters(stemParticle) {
    return {
      flowerScale: random(0.5, 0.8) / 2,
      flowerCenterV: Rotation3D.rotateRandom(stemParticle.vector.copy(), random(PI / 2) * random(0.5, 1)),
      vc1: stemParticle.vector.cross(createVector(1, 0, -stemParticle.vector.x / stemParticle.vector.z)).normalize(),
      petalCount: int(random(15, 30)),
      flowerRadius: random(25, 45),
      startAng: random(PI),
      rotateFactor: random(0.3, 1.2),
      delayFlower: 0
    };
  }

}
