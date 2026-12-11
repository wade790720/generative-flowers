// 彼岸花生成系統
// 流程: 風格選擇 → 粒子生成 → 花莖生長 → 花朵經放 → 花蕊生成 → 花粉效果
// 技術: 3D向量數學、柏林噪聲、粒子系統、回調鏈控制

window.styleManager = new LycorisStyleManager();
window.styleManager.initializeDefault = function() {
  this.switchToStyle('default');
  this.startAutoRotation();
};

const lycorisFlower = new LycorisFlower();
const brushManager = lycorisFlower.brushManager;
const flowerGenerator = new LycorisFlowerGenerator(brushManager);

function generateFlowers(options = {}) {
  lycorisFlower.generateFlowers(options);
}

// 花莖生成器
class FlowerStemGenerator {
  // 創建花莖粒子配置
  static createStemParticleConfig(pos, plantGrowthDirection, plantDrawingLayer) {
    return {
      p: pos.copy(),
      vector: plantGrowthDirection,
      velocityShrinkFactor: 0.995,
      radiusShrinkFactor: 0.995,
      acceleration: createVector(0, -0.01, 0),
      radius: random(15, 25),
      color: color(100, 100, 100),
      preDelay: 0,
      renderJitter: 5,
      lifespan: random(40, 250),
      mainGraphics: plantDrawingLayer.graphics,
      maxSegments: 10,
      brush: random(brushManager.getMixedBrush('plant')),
      brush2: random(brushManager.getMixedBrush('plant')),
      renderType: "brushImageLerp",
      speedLimit: 5,
      isBrushRotateFollowVelocity: true,

      // 花莖生長完畢時生成花朵
      endCallback: (_this) => {
        flowerGenerator.generateFlower(_this);
      },

      // 風動效果
      tick: (_this) => {
        _this.p.x += map(noise(_this.randomId, frameCount / 30), 0, 1, -1, 1) * 1.1;
        _this.p.y += map(noise(frameCount / 30, _this.randomId, 1000), 0, 1, -1, 1) * 1.1;
        _this.p.z += map(noise(1000, _this.randomId, frameCount / 30), 0, 1, -1, 1) * 1.1;
      }
    };
  }

  // 生成花莖
  static generateStem(pos) {
    colorMode(HSB);

    // 計算植物生長方向
    let plantGrowthDirection = Rotation3D.rotateRandom(
      createVector(0, -random(0.9, 1) - 1, 0),
      random(PI / 2)
    );

    // 選擇繪製圖層
    let plantDrawingLayer = layerSystem.getRandomLayer();

    // 創建花莖粒子配置並加入場景
    const particleConfig = this.createStemParticleConfig(pos, plantGrowthDirection, plantDrawingLayer);
    sceneManager.addParticle(new Particle(particleConfig));
  }
}

// 花朵結尾效果生成器
class FlowerEndGenerator {
  generateFlowerEnd(stamenParticle) {
    const pollenRadius = random(4, 8);
    const yellowBrushes = brushManager.getBrush('yellow');
    if (!yellowBrushes.length) return;  // yellow 是選填色槽

    const pollenConfig = {
      p: stamenParticle.p.copy(),
      radius: pollenRadius,
      vector: Rotation3D.rotateRandom(
        stamenParticle.vector.copy().normalize().mult(random(0.8, 1)),
        random(-1, 1) * PI
      ),
      radiusShrinkFactor: 0.98,
      lifespan: pollenRadius * 2.5,
      velocityShrinkFactor: 0.9,
      preDelay: 0,
      mainGraphics: stamenParticle.mainGraphics,
      color: color(50, 100, 100),
      brush: random(yellowBrushes),
      brush2: random(yellowBrushes),
      brushLerpMap: k => k,
      maxSegments: 5,
      renderType: "brushImageLerp",
      radiusMappingFunc: (p) => {
        let _p = easeInOutQuad(p);
        let rr = sqrt(1 - pow(map(_p, 0, 1, -1, 1), 2));
        return rr;
      }
    };

    sceneManager.addParticle(new Particle(pollenConfig));
  }
}

// 全域花朵結尾效果生成器實例
const flowerEndGenerator = new FlowerEndGenerator();
