class AppConfig {
  constructor() {
    this.fov = 1000;
    this.zoom = 2.4;
    this.debug = false;
  }

  getCanvasConfig() {
    return {
      width: 1000,
      height: 1000,
      pixelDensity: 2
    };
  }

  getCameraConfig() {
    return {
      fov: this.fov,
      zoom: this.zoom
    };
  }

  toggleDebug() {
    this.debug = !this.debug;
    return this.debug;
  }
}