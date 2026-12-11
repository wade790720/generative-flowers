class SceneManager {
  constructor() {
    this.particles = [];
    this.angleX = 0;
    this.angleY = 0; 
    this.angleZ = 0;
    this.cameraPosition = null;
    this.generation = 0;
  }

  initialize() {
    this.cameraPosition = createVector(0, 0, -200);
    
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

  renderParticles(mainGraphics, debugManager, fov, zoom) {
    mainGraphics.stroke(0);
    mainGraphics.fill(0);

    this.particles = debugManager.processParticles(this.particles);
    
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
    
    this.particles = this.sortParticles();
    mainGraphics.pop();
  }

  sortParticles() {
    this.particles = this.particles.filter(particle => particle.isAlive);
    
    const cam = this.cameraPosition;
    const dist = new Map(this.particles.map((p) => [p, (p.p.x - cam.x) ** 2 + (p.p.y - cam.y) ** 2 + (p.p.z - cam.z) ** 2]));
    return this.particles.sort((p1, p2) => dist.get(p2) - dist.get(p1));
  }

  applyPostProcessing(mainGraphics, layerSystem, overAllTexture) {
    const style = window.styleManager?.currentStyle;
    const bg = style?.background ?? 0;

    push();
    drawingContext.globalAlpha = 1;
    background(bg);
    if (style?.glow) this.applyGlow(style.glow);
    mainGraphics.clear();
    mainGraphics.blendMode(BLEND);
    layerSystem.update();
    layerSystem.draw(mainGraphics);
    image(mainGraphics, 0, 0);
    pop();

    push();
    this.applyBlendEffects(mainGraphics);
    this.applyGroundFade(bg);
    if (style?.invert) this.applyInvert();
    this.applyVignette();
    this.applyTextureOverlay(overAllTexture);
    pop();
  }

  fillGradient(gradient, stops) {
    stops.forEach(([at, css]) => gradient.addColorStop(at, css));
    drawingContext.filter = "none";
    drawingContext.globalAlpha = 1;
    drawingContext.fillStyle = gradient;
    drawingContext.fillRect(0, 0, width, height);
  }

  // 花叢背後的一團霧光，讓背景不是一片平的底色
  applyGlow(glow) {
    const [r, g, b] = color(glow).levels;
    this.fillGradient(
      drawingContext.createRadialGradient(width * 0.42, height * 0.5, 0, width * 0.42, height * 0.5, width * 0.62),
      [[0, `rgba(${r},${g},${b},1)`], [0.55, `rgba(${r},${g},${b},0.35)`], [1, `rgba(${r},${g},${b},0)`]]
    );
  }

  applyBlendEffects(mainGraphics) {
    rectMode(CORNER);
    blendMode(SCREEN);
    drawingContext.filter = "blur(24px)";
    drawingContext.globalAlpha = 0.3;
    image(mainGraphics, 0, 0);

    drawingContext.filter = "blur(2px)";
    drawingContext.globalAlpha = 0.25;
    image(mainGraphics, 0, 0);

    drawingContext.globalAlpha = 0.25;
    blendMode(BURN);
    image(mainGraphics, 0, 0);
  }

  // 花莖往下溶進底色，不被畫布下緣一刀切斷
  applyGroundFade(bg) {
    const [r, g, b] = color(bg).levels;
    blendMode(BLEND);
    this.fillGradient(
      drawingContext.createLinearGradient(0, height * 0.7, 0, height),
      [[0, `rgba(${r},${g},${b},0)`], [1, `rgba(${r},${g},${b},1)`]]
    );
  }

  applyInvert() {
    drawingContext.filter = "none";
    drawingContext.globalAlpha = 1;
    blendMode(DIFFERENCE);
    noStroke();
    fill('#ffffff');
    rect(0, 0, width, height);
  }

  applyVignette() {
    blendMode(MULTIPLY);
    this.fillGradient(
      drawingContext.createRadialGradient(width / 2, height * 0.45, width * 0.25, width / 2, height * 0.45, width * 0.8),
      [[0, '#ffffff'], [1, '#b9b2aa']]
    );
  }

  applyTextureOverlay(overAllTexture) {
    drawingContext.filter = "none";
    drawingContext.globalAlpha = 0.6;
    blendMode(MULTIPLY);
    image(overAllTexture, 0, 0, width, height);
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
}