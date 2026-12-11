class Vector3DUtils {
  static DEFAULT_FOV = 1000;
  static DEFAULT_ZOOM = 1;

  static projectTo2D(
    point3D,
    camera = createVector(0, 0, 0),
    fov = this.DEFAULT_FOV,
    zoom = this.DEFAULT_ZOOM
  ) {
    const relativePoint = p5.Vector.sub(point3D, camera);
    const scale = fov / (fov + relativePoint.z);
    return createVector(
      relativePoint.x * scale * zoom,
      relativePoint.y * scale * zoom
    );
  }
}

const GOLDEN_ANGLE = 2.399;  // 弧度，約 137.5 度

class Rotation3D {
  static rotateAroundAxis(point, axis, angle) {
    const cosA = cos(angle);
    const sinA = sin(angle);
    const axisNorm = axis.copy().normalize();

    const { x: ax, y: ay, z: az } = axisNorm;
    const oneMinusCos = 1 - cosA;

    const x = point.x * (cosA + oneMinusCos * ax * ax) +
      point.y * (oneMinusCos * ax * ay - sinA * az) +
      point.z * (oneMinusCos * ax * az + sinA * ay);

    const y = point.x * (oneMinusCos * ay * ax + sinA * az) +
      point.y * (cosA + oneMinusCos * ay * ay) +
      point.z * (oneMinusCos * ay * az - sinA * ax);

    const z = point.x * (oneMinusCos * az * ax - sinA * ay) +
      point.y * (oneMinusCos * az * ay + sinA * ax) +
      point.z * (cosA + oneMinusCos * az * az);

    return createVector(x, y, z);
  }

  static rotateInPlane(planeA, planeB, v, angle) {
    const normal = planeA.cross(planeB).normalize();
    const projection = v.copy().sub(normal.copy().mult(v.dot(normal)));
    return projection.copy().mult(cos(angle)).add(normal.cross(projection).mult(sin(angle)));
  }

  static rotateX(point, angle) {
    return this.rotateAroundAxis(point, createVector(1, 0, 0), angle);
  }

  static rotateY(point, angle) {
    return this.rotateAroundAxis(point, createVector(0, 1, 0), angle);
  }

  static rotateZ(point, angle) {
    return this.rotateAroundAxis(point, createVector(0, 0, 1), angle);
  }

  static rotateRandom(vector, maxAngle) {
    const angles = {
      x: random(-maxAngle, maxAngle),
      y: random(-maxAngle, maxAngle),
      z: random(-maxAngle, maxAngle)
    };

    return this.rotateZ(
      this.rotateY(
        this.rotateX(vector, angles.x),
        angles.y
      ),
      angles.z
    );
  }
}

class Graphics3D {
  static CROSSHAIR_LENGTH = 30;
  static AXIS_LENGTH = 1000;

  static drawCrosshair(x, y) {
    push();
    stroke(255);
    strokeWeight(1);
    const len = this.CROSSHAIR_LENGTH;
    line(x - len, y, x + len, y);
    line(x, y - len, x, y + len);
    pop();
  }

  static drawAxes(angleX = 0, angleY = 0, angleZ = 0, cameraPosition = null, fov = 1000, zoom = 1) {
    push();
    colorMode(RGB);
    const len = this.AXIS_LENGTH;

    if (!cameraPosition) {
      cameraPosition = createVector(0, 0, -200);
    }

    this.draw3DLine(
      createVector(-len, 0, 0),
      createVector(len, 0, 0),
      color(255, 0, 0),
      angleX, angleY, angleZ, cameraPosition, fov, zoom
    );

    this.draw3DLine(
      createVector(0, -len, 0),
      createVector(0, len, 0),
      color(0, 255, 0),
      angleX, angleY, angleZ, cameraPosition, fov, zoom
    );

    this.draw3DLine(
      createVector(0, 0, -len),
      createVector(0, 0, len),
      color(0, 0, 255),
      angleX, angleY, angleZ, cameraPosition, fov, zoom
    );
    pop();
  }

  static draw3DLine(start, end, col, angleX = 0, angleY = 0, angleZ = 0, cameraPosition = null, fov = 1000, zoom = 1) {
    const graphics = layerSystem.layers[0].graphics || mainGraphics;
    graphics.push();
    graphics.stroke(col);
    graphics.strokeWeight(1);

    if (!cameraPosition) {
      cameraPosition = createVector(0, 0, -200);
    }

    const transformPoint = (point) => {
      let rotated = Rotation3D.rotateY(point, angleY);
      rotated = Rotation3D.rotateX(rotated, angleX);
      rotated = Rotation3D.rotateZ(rotated, angleZ);
      return Vector3DUtils.projectTo2D(rotated, cameraPosition, fov, zoom);
    };

    const start2D = transformPoint(start);
    const end2D = transformPoint(end);

    graphics.line(start2D.x, start2D.y, end2D.x, end2D.y);
    graphics.pop();
  }
}