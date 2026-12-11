// 薰衣草花朵生成系統
// 流程: 風格選擇 → 粒子生成 → 花莖生長 → 花朵經放 → 花蕊生成
// 技術: 3D向量數學、柏林噪聲、粒子系統、回調鏈控制

// 載入基礎類別和薰衣草專用類別
// 注意：這些檔案需要在此檔案之前載入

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

// 【步驟4】花莖生成器 - 專門負責生成花朵植物的莖部
// 這是植物生長的第一階段：從根部向上長出花莖
class FlowerStemGenerator {
  // 創建世界級花莖粒子配置 - 融入S曲線和動態美學
  static createStemParticleConfig(pos, plantGrowthDirection, plantDrawingLayer, plantConfig = {}) {
    const scale = plantConfig.scale || 1.0;
    const curveIntensity = plantConfig.curveIntensity || 1.0;
    
    return {
      p: pos.copy(),                        // 起始位置
      vector: plantGrowthDirection,         // 生長方向向量
      velocityShrinkFactor: 0.998,          // 速度衰減係數
      radiusShrinkFactor: 0.997,            // 半徑衰減係數
      acceleration: createVector(0, -0.005, 0), // 重力加速度
      radius: random(15, 25) * scale,       // 根據景深調整粗細
      color: color(100, 100, 100),          // 莖部顏色
      preDelay: 0,                          // 延遲時間
      renderJitter: 3 / scale,              // 遠景減少抖動
      lifespan: random(30, 200) * scale,    // 根據景深調整長度
      mainGraphics: plantDrawingLayer.graphics,
      maxSegments: Math.ceil(12 * scale),   // 景深影響細節度
      brush: random(brushManager.getMixedBrush('plant')),
      brush2: random(brushManager.getMixedBrush('plant')),
      renderType: "brushImageLerp",
      speedLimit: 3,
      isBrushRotateFollowVelocity: true,
      curvePhase: random(TWO_PI),           // S曲線相位
      curveAmplitude: curveIntensity * random(0.3, 0.8), // S曲線幅度

      // 花莖生長完畢時生成花穗
      endCallback: (_this) => {
        const spikeCount = int(random(8, 15));
        // 花穗沿著莖實際走過的路徑排在上段 40%，由下往上開，不會浮在莖外面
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

      // S曲線生長和風動效果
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

  // 生成花莖
  static generateStem(pos, plantConfig = {}) {
    colorMode(HSB);

    // 計算植物生長方向
    let plantGrowthDirection = Rotation3D.rotateRandom(
      createVector(0, -random(0.9, 1) - 1, 0),
      random(radians(35))
    );

    // 選擇繪製圖層
    let plantDrawingLayer = layerSystem.getRandomLayer();

    // 創建花莖粒子配置並加入場景
    const particleConfig = this.createStemParticleConfig(pos, plantGrowthDirection, plantDrawingLayer, plantConfig);
    sceneManager.addParticle(new Particle(particleConfig));
  }
}
