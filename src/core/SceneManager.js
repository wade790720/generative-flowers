/**
 * 場景管理器
 * 負責管理 3D 場景中的粒子系統、相機控制和渲染後處理
 */
class SceneManager {
  constructor() {
    // 粒子系統列表
    this.particles = [];
    // 3D 旋轉角度控制
    this.angleX = 0;
    this.angleY = 0; 
    this.angleZ = 0;
    // 相機位置
    this.cameraPosition = null;
    // 每次清場加一，延遲排定的生成可以用它判斷場景是否已經換過
    this.generation = 0;
  }

  /**
   * 初始化場景參數
   */
  initialize() {
    // 設定初始相機位置（往後退 200 單位）
    this.cameraPosition = createVector(0, 0, -200);
    
    // 根據螢幕中心計算初始旋轉角度
    const center = { x: width / 2, y: height / 2 };
    this.angleY = map(center.x, 0, width, -PI, PI);
    this.angleX = map(center.y, 0, height, -PI, PI);
    this.angleZ = this.angleY * 0.5;
  }

  updateSceneState(debugManager) {
    const sceneState = {
      angles: { angleX: this.angleX, angleY: this.angleY, angleZ: this.angleZ }
    };
    
    const updatedState = debugManager.updateSceneState(sceneState);
    this.angleX = updatedState.angles.angleX;
    this.angleY = updatedState.angles.angleY;
    this.angleZ = updatedState.angles.angleZ;
  }

  /**
   * 渲染所有粒子
   * @param {Object} mainGraphics - 主要縪圖層
   * @param {Object} debugManager - 除錯管理器
   * @param {number} fov - 相機視野
   * @param {number} zoom - 縮放倍數
   */
  renderParticles(mainGraphics, debugManager, fov, zoom) {
    mainGraphics.stroke(0);
    mainGraphics.fill(0);

    // 透過除錯管理器處理粒子
    this.particles = debugManager.processParticles(this.particles);
    
    // 更新並縪製所有粒子
    for (let particle of this.particles) {
      particle.update();
      particle.draw({
        angleX: this.angleX,
        angleY: this.angleY, 
        angleZ: this.angleZ,
        camera: this.cameraPosition,
        fov, zoom
      });
    }
    
    // 按距離排序粒子（從遠到近）
    this.particles = this.sortParticles();
    mainGraphics.pop();
  }

  /**
   * 按距離排序粒子，實現正確的深度緩衝
   * @returns {Array} 排序後的粒子陣列
   */
  sortParticles() {
    // 死亡粒子的位置已釋放成 null，排序前一定要先移除（除錯模式也一樣）
    this.particles = this.particles.filter(particle => particle.isAlive);
    
    // 按距離排序（遠到近）實現 Z-buffer 效果；距離先算好，比較時不再建向量
    const cam = this.cameraPosition;
    const dist = new Map(this.particles.map((p) => [p, (p.p.x - cam.x) ** 2 + (p.p.y - cam.y) ** 2 + (p.p.z - cam.z) ** 2]));
    return this.particles.sort((p1, p2) => dist.get(p2) - dist.get(p1));
  }

  /**
   * 應用渲染後處理效果
   * 包括層級系統、混合效果和紋理叠加
   */
  applyPostProcessing(mainGraphics, layerSystem, overAllTexture) {
    // 第一階段：基本渲染和層級系統
    push();
    drawingContext.globalAlpha = 1;
    background(window.styleManager?.currentStyle?.background ?? 0);  // 風格可指定背景色
    mainGraphics.clear();
    mainGraphics.blendMode(BLEND);
    layerSystem.update();
    layerSystem.draw(mainGraphics);
    image(mainGraphics, 0, 0);
    pop();

    // 第二階段：混合效果和紋理叠加
    push();
    this.applyBlendEffects(mainGraphics);
    // 引擎只能黑底畫光；invert 風格（水墨）整張反相成白底墨色，再疊紙紋
    if (window.styleManager?.currentStyle?.invert) this.applyInvert();
    this.applyTextureOverlay(overAllTexture);
    pop();
  }

  /**
   * 應用混合效果：網幕混合和燃燒混合
   */
  applyBlendEffects(mainGraphics) {
    rectMode(CORNER);
    // 網幕混合模式：增加亮度，產生發光效果
    blendMode(SCREEN);
    drawingContext.filter = "blur(2px)";  // 模糊效果
    drawingContext.globalAlpha = 0.25;
    image(mainGraphics, 0, 0);
    
    // 燃燒混合模式：加深陰影和對比
    drawingContext.globalAlpha = 0.25;
    blendMode(BURN);
    image(mainGraphics, 0, 0);
  }

  applyInvert() {
    drawingContext.filter = "";
    drawingContext.globalAlpha = 1;
    blendMode(DIFFERENCE);
    noStroke();
    fill('#ffffff');
    rect(0, 0, width, height);
  }

  applyTextureOverlay(overAllTexture) {
    drawingContext.filter = "";
    drawingContext.globalAlpha = 0.6;
    blendMode(MULTIPLY);
    image(overAllTexture, 0, 0, width, height);  // 紋理已裁成正方形
  }

  addParticle(particle) {
    this.particles.push(particle);
  }

  clearScene() {
    this.particles = [];
    this.generation++;
  }

  getParticleCount() {
    return this.particles.length;
  }

  getAngles() {
    return {
      angleX: this.angleX,
      angleY: this.angleY,
      angleZ: this.angleZ
    };
  }

  getCameraInfo() {
    return {
      position: this.cameraPosition
    };
  }
}