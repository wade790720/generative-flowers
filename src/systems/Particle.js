class Particle {
  constructor(config = {}) {
    const defaults = {
      randomId: random(50000),
      mainGraphics: mainGraphics,
      color: color(255),
      charge: random(-5, 5) * random() * random() * random(),
      axis: createVector(random(-100, 100), random(-100, 100), random(-100, 100)).normalize(),

      renderType: "brushImageLerp",
      renderJitter: 2,
      renderJitterFreq: 100,
      p2D: null,
      p2D2: null,
      brush: null,
      maxSegments: 2,
      brushLerpMap: k => k,
      radiusMappingFunc: null,
      isBrushRotateFollowVelocity: true,
      brushAngleNoiseAmplitude: 0.2,
      history: [],
      recordHistory: false,

      isAlive: true,
      lifespan: int(random([100, 500])),
      originalLive: 0,
      updateCount: 0,
      tick: null,
      endCallback: null,
      preDelay: 0,

      lastPosition: createVector(0, 0, 0),
      p: createVector(0, 0, 0),
      vector: createVector(0, 0, 0),
      acceleration: createVector(0, 0, 0),
      radius: random(),
      speedLimit: random(5, 100),
      radiusShrinkFactor: 0.995,
      velocityShrinkFactor: 0.995
    };

    Object.assign(this, defaults, config);

    this.originalLive = this.lifespan;
    this.disposed = false;
    
    this.maxHistorySize = 200;
    this.historyKeep = 150;
  }

  update() {
    if (this.disposed) return;
    
    if (this.preDelay >= 0) {
      this.preDelay--;
      return;
    }
    this.updateCount++;
    this.lastPosition = this.p.copy();
    this.p.add(this.vector);
    this.vector.add(this.acceleration);
    this.vector.limit(this.radius * this.speedLimit);
    this.vector.mult(this.velocityShrinkFactor);
    this.lifespan -= 1;
    this.radius *= this.radiusShrinkFactor;

    const record = this.recordHistory || appConfig.debug;
    if (record && (frameCount + int(this.randomId)) % 4 == 0) {
      this.history.push(this.p.copy());
    }

    if (this.history.length > this.maxHistorySize) {
      const removeCount = this.history.length - this.historyKeep;
      this.history.splice(0, removeCount);
    }
    if (record && this.lifespan == this.originalLive - 1) {
      this.history.push(this.p.copy());
    }
    if (this.radius < 0.1 || this.lifespan < 0) {
      if (record) this.history.push(this.p.copy());
      if (this.endCallback) this.endCallback(this);
      this.dispose();
      this.isAlive = false;
      return;
    }

    if (this.tick) this.tick(this);
  }

  draw({ angleX, angleY, angleZ, camera, fov, zoom }) {
    if (this.disposed || this.preDelay >= 0 || this.originalLive === this.lifespan) return;

    let mainGraphics = this.mainGraphics;

    mainGraphics.push();
    mainGraphics.fill(this.color);
    mainGraphics.noStroke();

    let rotatedP = Rotation3D.rotateY(this.lastPosition, angleY);
    rotatedP = Rotation3D.rotateX(rotatedP, angleX);
    rotatedP = Rotation3D.rotateZ(rotatedP, angleZ);

    const p2D = Vector3DUtils.projectTo2D(rotatedP, camera, fov, zoom);
    this.p2D = this.applyRenderJitter(p2D);

    let rotatedP2 = Rotation3D.rotateY(this.p, angleY);
    rotatedP2 = Rotation3D.rotateX(rotatedP2, angleX);
    rotatedP2 = Rotation3D.rotateZ(rotatedP2, angleZ);

    const p2D2 = Vector3DUtils.projectTo2D(rotatedP2, camera, fov, zoom);
    this.p2D2 = this.applyRenderJitter(p2D2);

    const currentRadius = this.calculateRadius();

    const headingAngle2D = this.p2D2.copy().sub(this.p2D).heading();
    const naturalBrushRotation = noise(frameCount / 50, this.randomId) * 5 + frameCount / 100;


    const renderMethods = {
      brushImageLerp: () => this.renderBrushImageLerp(mainGraphics, headingAngle2D, naturalBrushRotation, currentRadius),
      history: () => this.renderHistory(mainGraphics, angleX, angleY, angleZ, camera, fov, zoom),
      default: () => {
        mainGraphics.fill(this.color);
        mainGraphics.circle(this.p2D.x, this.p2D.y, currentRadius);
      }
    };

    (renderMethods[this.renderType] || renderMethods.default)();

    mainGraphics.pop();
  }

  #renderBrushCommon(mainGraphics, headingAngle2D, naturalBrushRotation, radius, callback) {
    mainGraphics.imageMode(CENTER);
    for (let i = 0; i < this.maxSegments; i++) {
      const t = i / this.maxSegments;
      const lerpPoint = p5.Vector.lerp(this.p2D, this.p2D2, t);

      mainGraphics.push();
      mainGraphics.translate(lerpPoint.x, lerpPoint.y);

      if (this.isBrushRotateFollowVelocity) {
        mainGraphics.rotate(headingAngle2D);
      }
      mainGraphics.rotate(this.brushAngleNoiseAmplitude * naturalBrushRotation);

      callback();

      mainGraphics.pop();
    }
  }

  renderBrushImageLerp(mainGraphics, headingAngle2D, naturalBrushRotation, radius) {
    const lerpFactor = this.brushLerpMap(this.lifespan / this.originalLive);

    this.#renderBrushCommon(
      mainGraphics,
      headingAngle2D,
      naturalBrushRotation,
      radius,
      () => {
        if (lerpFactor > 0.02) {
          mainGraphics.drawingContext.globalAlpha = lerpFactor;
          mainGraphics.image(this.brush.getImage(), 0, 0, radius, radius);
        }

        if (this.brush2 && lerpFactor < 0.98) {
          mainGraphics.drawingContext.globalAlpha = 1 - lerpFactor;
          mainGraphics.image(this.brush2.getImage(), 0, 0, radius, radius);
        }
      }
    );
  }

  renderHistory(graphics, rotationX, rotationY, rotationZ, cameraPosition, fieldOfView, zoomLevel) {
    if (!this.history.length) return;

    graphics.push();
    graphics.stroke(typeof this.brush?.color === "object" ? this.brush.color : this.color);
    graphics.strokeWeight(1);
    graphics.noFill();
    graphics.beginShape();

    for (let i = 0; i < this.history.length; i++) {
      const position3D = this.history[i];
      let transformedPosition = Rotation3D.rotateY(position3D, rotationY);
      transformedPosition = Rotation3D.rotateX(transformedPosition, rotationX);
      transformedPosition = Rotation3D.rotateZ(transformedPosition, rotationZ);

      const position2D = Vector3DUtils.projectTo2D(transformedPosition, cameraPosition, fieldOfView, zoomLevel);
      graphics.curveVertex(position2D.x, position2D.y);
    }

    graphics.endShape();
    graphics.pop();
  }

  applyRenderJitter(position) {
    let jitteredPosition = position.copy();

    jitteredPosition.x += map(
      noise(
        position.x / this.renderJitterFreq,
        position.y / this.renderJitterFreq,
        position.z / this.renderJitterFreq
      ),
      0, 1, -1, 1
    ) * this.renderJitter;

    jitteredPosition.y += map(
      noise(
        position.x / this.renderJitterFreq,
        position.y / this.renderJitterFreq,
        position.z / this.renderJitterFreq + 5000
      ),
      0, 1, -1, 1
    ) * this.renderJitter;

    jitteredPosition.z += map(
      noise(
        position.x / this.renderJitterFreq,
        position.y / this.renderJitterFreq,
        position.z / this.renderJitterFreq + 500000
      ),
      0, 1, -1, 1
    ) * this.renderJitter;

    return jitteredPosition;
  }
  calculateRadius() {
    let radius = this.radius * (this.radiusMappingFunc ? this.radiusMappingFunc(constrain(this.lifespan / this.originalLive, 0.000001, 1), this) : 1);
    if (isNaN(radius) || radius <= 0) radius = 0.001;

    return radius;
  }
  
  dispose() {
    this.disposed = true;
  }
  
}
