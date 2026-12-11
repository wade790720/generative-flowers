// LavenderFlower - 薰衣草專用類別
// 繼承 FlowerBase，實現薰衣草特有的邏輯

class LavenderFlower extends FlowerBase {
  constructor() {
    super('lavender');
    this.brushManager = new LavenderBrushManager();
  }

  // 薰衣草專用花朵生成 - 支援叢生模式和世界級構圖
  generateFlowers(options = {}) {
    const {
      flowerCount = 40,
      position = { x: [-100, 100], y: [-20, 20], z: [-100, 100] },
      clusterMode = false
    } = options;

    colorMode(HSB);

    // 畫刷由 StyleManager.switchToStyle 準備好，這裡再產生一組只會佔記憶體

    // 世界級三層景深佈局
    const goldenRatio = 1.618;
    const centerX = (position.x[0] + position.x[1]) * 0.618;
    const centerZ = (position.z[0] + position.z[1]) * 0.382;
    
    if (clusterMode) {
      this._generateClusterMode(flowerCount, position, centerX, centerZ);
    } else {
      this._generateScatteredMode(flowerCount, position, centerX, centerZ);
    }
  }

  // 叢生模式：前景、中景、遠景三層分布
  _generateClusterMode(flowerCount, position, centerX, centerZ) {
    const layers = [
      { depth: 0.2, count: Math.ceil(flowerCount * 0.3), scale: 1.2, focus: true },
      { depth: 0.5, count: Math.ceil(flowerCount * 0.5), scale: 1.0, focus: true },
      { depth: 0.8, count: Math.ceil(flowerCount * 0.2), scale: 0.7, focus: false }
    ];

    layers.forEach((layer, layerIndex) => {
      const clusterCount = Math.ceil(layer.count / 4);
      
      Array.from({ length: clusterCount }).forEach((_, clusterIndex) => {
        const angle = clusterIndex * 2.399; // 黃金角137.5度
        const radius = sqrt(clusterIndex) * 80;
        
        const clusterCenter = createVector(
          centerX + cos(angle) * radius * layer.depth,
          random(position.y[0], position.y[1]) + 300 - layerIndex * 50,
          centerZ + sin(angle) * radius * layer.depth
        );

        const plantsInCluster = random(2, 6);
        Array.from({ length: plantsInCluster }).forEach(() => {
          const offset = createVector(
            random(-30, 30) * layer.scale,
            random(-10, 10),
            random(-30, 30) * layer.scale
          );
          this.generateSinglePlant(clusterCenter.copy().add(offset), layer);
        });
      });
    });
  }

  // 散佈模式：使用斐波那契螺旋分布
  _generateScatteredMode(flowerCount, position, centerX, centerZ) {
    Array.from({ length: flowerCount }).forEach((_, i) => {
      const angle = i * 2.399; // 黃金角
      const radius = sqrt(i) * 25;
      
      const layerDepth = (sin(angle * 0.5) + 1) * 0.5;
      const scale = map(layerDepth, 0, 1, 0.6, 1.2);
      
      const plantPos = createVector(
        centerX + cos(angle) * radius,
        random(position.y[0], position.y[1]) + 300 - layerDepth * 60,
        centerZ + sin(angle) * radius
      );
      
      this.generateSinglePlant(plantPos, { 
        depth: layerDepth, 
        scale: scale, 
        focus: layerDepth < 0.7 
      });
    });
  }

  // 生成單株薰衣草植物
  generateSinglePlant(pos, layerInfo = { depth: 0.5, scale: 1.0, focus: true }) {
    const plantConfig = {
      position: pos,
      scale: layerInfo.scale,
      focusLevel: layerInfo.focus ? 1.0 : map(layerInfo.depth, 0, 1, 0.8, 0.3),
      curveIntensity: map(layerInfo.depth, 0, 1, 1.5, 0.8),
      colorSaturation: map(layerInfo.depth, 0, 1, 1.0, 0.6)
    };
    
    FlowerStemGenerator.generateStem(pos, plantConfig);
  }

}

// 薰衣草專用畫刷管理器
class LavenderBrushManager extends FlowerBrushManager {
  // 初始化薰衣草特有的混合畫刷
  _generateBasicMixedBrushes() {
    super._generateBasicMixedBrushes();
    
    const colorKeys = Object.keys(this.brushes);
    
    // 薰衣草特色混合
    if (colorKeys.includes('purple') && colorKeys.includes('white')) {
      this.mixedBrushes.purpleWhite = this._generateMixedBrushes(this.brushes.purple, this.brushes.white);
    }
    if (colorKeys.includes('purple') && (colorKeys.includes('black') || colorKeys.includes('shadow'))) {
      const darkColor = this.brushes.black || this.brushes.shadow;
      this.mixedBrushes.purpleDark = this._generateMixedBrushes(this.brushes.purple, darkColor);
    }
    
    // 日式風格特殊混合
    if (colorKeys.includes('sakura') && colorKeys.includes('purple')) {
      this.mixedBrushes.sakuraPurple = this._generateMixedBrushes(this.brushes.sakura, this.brushes.purple);
    }
    if (colorKeys.includes('gold') && colorKeys.includes('white')) {
      this.mixedBrushes.goldWhite = this._generateMixedBrushes(this.brushes.gold, this.brushes.white);
    }
    
    // 海洋風格特殊混合
    if (colorKeys.includes('deepBlue') && colorKeys.includes('turquoise')) {
      this.mixedBrushes.oceanBlend = this._generateMixedBrushes(this.brushes.deepBlue, this.brushes.turquoise);
    }
  }

  // 薰衣草專用花瓣畫刷選擇
  getRandomPetalBrushes() {
    const availableOptions = [];
    
    // 基本色彩選項
    if (this.brushes.purple) availableOptions.push(this.brushes.purple);
    if (this.brushes.white) availableOptions.push(this.brushes.white);
    if (this.brushes.sakura) availableOptions.push(this.brushes.sakura);
    if (this.brushes.lightBlue) availableOptions.push(this.brushes.lightBlue);
    if (this.brushes.turquoise) availableOptions.push(this.brushes.turquoise);
    if (this.brushes.celadon) availableOptions.push(this.brushes.celadon);
    if (this.brushes.deepBlue) availableOptions.push(this.brushes.deepBlue);
    
    // 混合色彩選項
    if (this.mixedBrushes.purpleWhite) availableOptions.push(this.mixedBrushes.purpleWhite);
    if (this.mixedBrushes.sakuraPurple) availableOptions.push(this.mixedBrushes.sakuraPurple);
    if (this.mixedBrushes.oceanBlend) availableOptions.push(this.mixedBrushes.oceanBlend);
    if (this.mixedBrushes.goldWhite) availableOptions.push(this.mixedBrushes.goldWhite);
    
    // 如果沒有找到合適的選項，回退到基本配色
    if (availableOptions.length === 0) {
      return this.brushes.purple || this.brushes.white || [];
    }
    
    return random(availableOptions);
  }
}

// 薰衣草專用花朵生成器
class LavenderFlowerGenerator extends BaseFlowerGenerator {
  // 薰衣草特有的花朵參數計算
  _calculateFlowerParameters(stemParticle) {
    const baseParams = super._calculateFlowerParameters(stemParticle);
    
    // 薰衣草特色調整：花穗向上且內彎
    const vc1_tilted = p5.Vector.lerp(baseParams.vc1, stemParticle.vector, random(-0.4, -0.2)).normalize();
    
    return {
      ...baseParams,
      vc1_tilted,
      petalCount: int(random(12, 24)),  // 薰衣草花穗：密集花瓣
      flowerRadius: random(15, 35),     // 較小半徑，更密集
      rotateFactor: random(0.2, 0.6)    // 較穩定的旋轉
    };
  }

  // 薰衣草特有的花瓣生成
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
        stemParticle, flowerParams, vc_final, -0.8, 0.995  // 向內彎曲
      );

      // 薰衣草花瓣動畫
      petalConfig.tick = (_this) => {
        this._applyPetalRotation(_this, flowerParams, vc_final);
      };

      sceneManager.addParticle(new Particle(petalConfig));
    }
  }

  // 創建花瓣粒子配置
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
      // 花瓣小又慢，8 段幾乎疊在同一處；薰衣草花瓣數是彼岸花的十倍，段數直接決定 FPS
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

  // 應用花瓣旋轉動畫
  _applyPetalRotation(particle, flowerParams, vc_final) {
    let amp = 1 / pow(map(particle.lifespan / particle.originalLive, 1, 0, 3, 0.3), 2) / 10 * flowerParams.rotateFactor;
    particle.vector = Rotation3D.rotateInPlane(flowerParams.flowerCenterV, vc_final, particle.vector, amp);
    particle.vector = Rotation3D.rotateY(particle.vector, +sin(frameCount / 4 + particle.randomId + noise(frameCount / 3, particle.randomId)) / 30);
    particle.vector = Rotation3D.rotateZ(particle.vector, +cos(frameCount / 6 + particle.randomId + noise(frameCount / 3, particle.randomId, 50)) / 30);
    particle.vector = Rotation3D.rotateX(particle.vector, +sin(frameCount / 7 + particle.randomId + noise(frameCount / 3, particle.randomId, 500)) / 30);
    particle.vector = Rotation3D.rotateZ(particle.vector, +sin(frameCount / 50 + particle.randomId + noise(frameCount / 50, particle.randomId)) / 30);
  }

}
