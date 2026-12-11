class BaseStyleManager {
  constructor(config = {}) {
    this.flowerType = config.flowerType || 'unknown';
    this.styles = config.styles || {};
    this.styleNames = config.styleNames || [];
    this.defaultStyle = config.defaultStyle || this.styleNames[0];
    this.rotationInterval = config.rotationInterval || 20000;
    
    this.currentStyleName = this.defaultStyle;
    this.currentStyle = this.styles[this.defaultStyle];
    this.currentStyleIndex = this.styleNames.indexOf(this.defaultStyle);
    this.rotationTimer = null;
    this.isRotating = false;
  }
  
  generateCurrentStyleFlowers() {
    throw new Error('generateCurrentStyleFlowers() 必須由子類別實現');
  }
  
  switchToStyle(styleName) {
    if (!this.styles[styleName]) {
      console.warn('[ERROR] ' + this.flowerType + ' style "' + styleName + '" not found');
      return false;
    }

    this.currentStyleName = styleName;
    this.currentStyle = this.styles[styleName];
    this.currentStyleIndex = this.styleNames.indexOf(styleName);

    brushManager.updateStyle(this.currentStyle.config);
    brushManager.initializeAllBrushes();

    sceneManager.clearScene();
    layerSystem.clearAllLayer();
    this.generateCurrentStyleFlowers();

    window.dispatchEvent(new Event('stylechange'));
    return true;
  }
  
  startAutoRotation() {
    if (this.isRotating) {
      return;
    }
    
    this.isRotating = true;
    
    this.rotationTimer = setInterval(() => {
      this.nextStyle();
    }, this.rotationInterval);
    window.dispatchEvent(new Event('stylechange'));
  }
  
  stopAutoRotation() {
    if (this.rotationTimer) {
      clearInterval(this.rotationTimer);
      this.rotationTimer = null;
    }
    this.isRotating = false;
    window.dispatchEvent(new Event('stylechange'));
  }
  
  toggleRotation() {
    if (this.isRotating) this.stopAutoRotation();
    else this.startAutoRotation();
  }
  
  nextStyle() {
    this.currentStyleIndex = (this.currentStyleIndex + 1) % this.styleNames.length;
    const nextStyleName = this.styleNames[this.currentStyleIndex];
    this.switchToStyle(nextStyleName);
  }
  
  getCurrentStyleInfo() {
    return {
      name: this.currentStyleName,
      displayName: this.currentStyle.name,
      isRotating: this.isRotating
    };
  }
  
  getAllStyles() {
    return this.styleNames.map(name => ({
      name: name,
      displayName: this.styles[name].name,
      type: this.flowerType
    }));
  }
  
}
