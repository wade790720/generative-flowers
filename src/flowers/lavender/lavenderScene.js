window.styleManager = new LavenderStyleManager();
window.styleManager.initializeDefault = function() {
  this.switchToStyle('default');
  this.startAutoRotation();
};

const lavenderFlower = new LavenderFlower();
const brushManager = lavenderFlower.brushManager;
const flowerGenerator = new LavenderFlowerGenerator(brushManager);

function generateFlowers(options = {}) {
  lavenderFlower.generateFlowers(options);
}

class FlowerStemGenerator {
  static createStemParticleConfig(pos, plantGrowthDirection, plantDrawingLayer, plantConfig = {}) {
    const scale = plantConfig.scale || 1.0;
    const curveIntensity = plantConfig.curveIntensity || 1.0;
    
    return {
      p: pos.copy(),
      vector: plantGrowthDirection,
      velocityShrinkFactor: 0.998,
      radiusShrinkFactor: 0.997,
      acceleration: createVector(0, -0.005, 0),
      radius: random(15, 25) * scale,
      color: color(100, 100, 100),
      preDelay: 0,
      renderJitter: 3 / scale,
      lifespan: random(40, 170) * scale,
      mainGraphics: plantDrawingLayer.graphics,
      maxSegments: Math.ceil(12 * scale),
      brush: random(brushManager.getMixedBrush('plant')),
      brush2: random(brushManager.getMixedBrush('plant')),
      renderType: "brushImageLerp",
      speedLimit: 3,
      isBrushRotateFollowVelocity: true,
      recordHistory: true,
      curvePhase: random(TWO_PI),
      curveAmplitude: curveIntensity * random(0.3, 0.8),

      endCallback: (_this) => {
        const spikeCount = int(random(8, 15));
        const path = _this.history;
        const last = path.length - 1;

        for (let i = 0; i < spikeCount; i++) {
          const progressRatio = i / Math.max(spikeCount - 1, 1);
          const stemProgress = 0.6 + progressRatio * 0.4;
          const pathPoint = path[Math.round(stemProgress * last)] || _this.p;

          const offsetParticle = {
            ..._this,
            p: pathPoint.copy()
          };

          const generation = sceneManager.generation;
          setTimeout(() => {
            if (sceneManager.generation !== generation) return;
            flowerGenerator.generateFlower(offsetParticle);
          }, i * 60 + random(-15, 15));
        }
      },

      tick: (_this) => {
        const progress = 1 - (_this.lifespan / _this.originalLive);
        const sCurveOffset = sin(_this.curvePhase + progress * PI) * _this.curveAmplitude;
        
        _this.vector.x += sCurveOffset * 0.02;
        _this.vector.z += cos(_this.curvePhase + progress * PI) * _this.curveAmplitude * 0.01;
        
        const windStrength = plantConfig.scale || 1.0;
        _this.p.x += map(noise(_this.randomId, frameCount / 40), 0, 1, -0.8, 0.8) * windStrength;
        _this.p.y += map(noise(frameCount / 60, _this.randomId, 1500), 0, 1, -0.2, 0.2) * 0.3;
        _this.p.z += map(noise(1500, _this.randomId, frameCount / 45), 0, 1, -0.8, 0.8) * windStrength;
        
        const groupWave = sin(frameCount / 30 + _this.p.x * 0.01) * 0.3;
        _this.p.x += groupWave;
        
      }
    };
  }

  static generateStem(pos, depth, plantConfig = {}) {
    colorMode(HSB);

    let plantGrowthDirection = Rotation3D.rotateRandom(
      createVector(0, -random(0.9, 1) - 1, 0),
      random(radians(35))
    );

    let plantDrawingLayer = layerSystem.getLayerForDepth(depth);

    const particleConfig = this.createStemParticleConfig(pos, plantGrowthDirection, plantDrawingLayer, plantConfig);
    sceneManager.addParticle(new Particle(particleConfig));
  }
}
