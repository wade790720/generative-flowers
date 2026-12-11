class LavenderFlower {
  constructor() {
    this.brushManager = new LavenderBrushManager();
  }

  generateFlowers(options = {}) {
    const {
      flowerCount = 40,
      position = { x: [-100, 100], y: [-20, 20], z: [-100, 100] }
    } = options;

    colorMode(HSB);

    const centerX = (position.x[0] + position.x[1]) * 0.618;
    const centerZ = (position.z[0] + position.z[1]) * 0.382;
    
    this._generateScatteredMode(flowerCount, position, centerX, centerZ);
  }

  _generateScatteredMode(flowerCount, position, centerX, centerZ) {
    Array.from({ length: flowerCount }).forEach((_, i) => {
      const angle = i * GOLDEN_ANGLE;
      const radius = sqrt(i) * 25;
      
      const layerDepth = (sin(angle * 0.5) + 1) * 0.5;
      const scale = map(layerDepth, 0, 1, 0.6, 1.2);
      
      const plantPos = createVector(
        centerX + cos(angle) * radius,
        random(position.y[0], position.y[1]) + 300 - layerDepth * 60,
        centerZ + sin(angle) * radius
      );
      
      this.generateSinglePlant(plantPos, { depth: layerDepth, scale });
    });
  }

  generateSinglePlant(pos, layerInfo) {
    const plantConfig = {
      scale: layerInfo.scale,
      curveIntensity: map(layerInfo.depth, 0, 1, 1.5, 0.8)
    };
    
    FlowerStemGenerator.generateStem(pos, plantConfig);
  }

}

class LavenderBrushManager extends FlowerBrushManager {
  _generateBasicMixedBrushes() {
    super._generateBasicMixedBrushes();
    
    const colorKeys = Object.keys(this.brushes);
    
    if (colorKeys.includes('purple') && colorKeys.includes('white')) {
      this.mixedBrushes.purpleWhite = this._generateMixedBrushes(this.brushes.purple, this.brushes.white);
    }
    if (colorKeys.includes('purple') && colorKeys.includes('black')) {
      this.mixedBrushes.purpleDark = this._generateMixedBrushes(this.brushes.purple, this.brushes.black);
    }
    
  }

  getRandomPetalBrushes() {
    const availableOptions = [];
    
    if (this.brushes.purple) availableOptions.push(this.brushes.purple);
    if (this.brushes.white) availableOptions.push(this.brushes.white);
    if (this.mixedBrushes.purpleWhite) availableOptions.push(this.mixedBrushes.purpleWhite);
    
    if (availableOptions.length === 0) {
      return this.brushes.purple || this.brushes.white || [];
    }
    
    return random(availableOptions);
  }
}

class LavenderFlowerGenerator extends BaseFlowerGenerator {
  _calculateFlowerParameters(stemParticle) {
    const baseParams = super._calculateFlowerParameters(stemParticle);
    
    const vc1_tilted = p5.Vector.lerp(baseParams.vc1, stemParticle.vector, random(-0.4, -0.2)).normalize();
    
    return {
      ...baseParams,
      vc1_tilted,
      petalCount: int(random(12, 24)),
      flowerRadius: random(15, 35),
      rotateFactor: random(0.2, 0.6)
    };
  }

  _generatePetals(stemParticle, flowerParams) {
    for (let i = 0; i < flowerParams.petalCount; i++) {
      const vc_final = Rotation3D.rotateRandom(
        Rotation3D.rotateAroundAxis(
          flowerParams.vc1_tilted,
          stemParticle.vector,
          flowerParams.startAng + i / flowerParams.petalCount * 2 * PI
        ),
        random(PI / 3)
      );

      const petalConfig = this._createPetalParticleConfig(
        stemParticle, flowerParams, vc_final, -0.8, 0.995
      );

      petalConfig.tick = (_this) => {
        this._applyPetalRotation(_this, flowerParams, vc_final);
      };

      sceneManager.addParticle(new Particle(petalConfig));
    }
  }

  _createPetalParticleConfig(stemParticle, flowerParams, vc_final, vectorMultiplier, shrinkFactor) {
    const _r = flowerParams.flowerRadius * flowerParams.flowerScale;
    const brushes = this.brushManager.getRandomPetalBrushes();

    return {
      p: stemParticle.p.copy(),
      radius: _r,
      vector: vc_final.copy().normalize().mult(vectorMultiplier),
      radiusShrinkFactor: shrinkFactor,
      lifespan: _r * 1.8,
      velocityShrinkFactor: 1.015,
      preDelay: flowerParams.delayFlower,
      mainGraphics: stemParticle.mainGraphics,
      color: color(0, 100, 100),
      brush: random(brushes),
      brush2: random(brushes),
      brushLerpMap: k => easeOutQuad(k),
      maxSegments: 3,
      renderType: "brushImageLerp",
      renderJitter: 1,
      brushAngleNoiseAmplitude: 0.1,
      radiusMappingFunc: (p) => {
        let _p = easeOutSine(easeOutSine(easeOutSine(p))) + noise(stemParticle.randomId, stemParticle.lifespan / 15) / 15;
        let rr = sqrt(1 - pow(map(_p, 0, 1, -1, 1), 2)) * 1.2;
        return rr;
      }
    };
  }

  _applyPetalRotation(particle, flowerParams, vc_final) {
    let amp = 1 / pow(map(particle.lifespan / particle.originalLive, 1, 0, 3, 0.3), 2) / 10 * flowerParams.rotateFactor;
    particle.vector = Rotation3D.rotateInPlane(flowerParams.flowerCenterV, vc_final, particle.vector, amp);
    particle.vector = Rotation3D.rotateY(particle.vector, +sin(frameCount / 4 + particle.randomId + noise(frameCount / 3, particle.randomId)) / 30);
    particle.vector = Rotation3D.rotateZ(particle.vector, +cos(frameCount / 6 + particle.randomId + noise(frameCount / 3, particle.randomId, 50)) / 30);
    particle.vector = Rotation3D.rotateX(particle.vector, +sin(frameCount / 7 + particle.randomId + noise(frameCount / 3, particle.randomId, 500)) / 30);
    particle.vector = Rotation3D.rotateZ(particle.vector, +sin(frameCount / 50 + particle.randomId + noise(frameCount / 50, particle.randomId)) / 30);
  }

}
