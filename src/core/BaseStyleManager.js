// 風格管理器基類 - 提供通用風格管理功能
// 功能: 自動輪播、風格切換、狀態追蹤

class BaseStyleManager {
  constructor(config = {}) {
    // 管理器配置
    this.flowerType = config.flowerType || 'unknown';
    this.styles = config.styles || {};
    this.styleNames = config.styleNames || [];
    this.defaultStyle = config.defaultStyle || this.styleNames[0];
    this.rotationInterval = config.rotationInterval || 20000;
    
    // 當前狀態
    this.currentStyleName = this.defaultStyle;
    this.currentStyle = this.styles[this.defaultStyle];
    this.currentStyleIndex = this.styleNames.indexOf(this.defaultStyle);
    this.rotationTimer = null;
    this.isRotating = false;
  }
  
  // 抽象方法：生成當前風格的花朵 (子類別必須實現)
  generateCurrentStyleFlowers() {
    throw new Error('generateCurrentStyleFlowers() 必須由子類別實現');
  }
  
  // 核心方法：切換到指定風格
  switchToStyle(styleName) {
    if (!this.styles[styleName]) {
      console.warn('[ERROR] ' + this.flowerType + ' style "' + styleName + '" not found');
      return false;
    }

    this.currentStyleName = styleName;
    this.currentStyle = this.styles[styleName];
    this.currentStyleIndex = this.styleNames.indexOf(styleName);

    // brushManager 由花種的場景檔建立；舊畫刷在 initializeAllBrushes 裡釋放
    brushManager.updateStyle(this.currentStyle.config);
    brushManager.initializeAllBrushes();

    sceneManager.clearScene();
    // 圖層會保留舊筆觸，不清會讓前一種風格疊在畫面上
    layerSystem.clearAllLayer();
    this.generateCurrentStyleFlowers();

    window.dispatchEvent(new Event('stylechange'));
    return true;
  }
  
  // === 輪播控制 ===
  
  // 開始自動輪播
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
  
  // 停止自動輪播
  stopAutoRotation() {
    if (this.rotationTimer) {
      clearInterval(this.rotationTimer);
      this.rotationTimer = null;
    }
    this.isRotating = false;
    window.dispatchEvent(new Event('stylechange'));
  }
  
  // 切換輪播狀態
  toggleRotation() {
    if (this.isRotating) this.stopAutoRotation();
    else this.startAutoRotation();
  }
  
  // === 導航控制 ===
  
  // 切換到下一個風格
  nextStyle() {
    this.currentStyleIndex = (this.currentStyleIndex + 1) % this.styleNames.length;
    const nextStyleName = this.styleNames[this.currentStyleIndex];
    this.switchToStyle(nextStyleName);
  }
  
  // === 資訊獲取 ===
  
  // 獲取當前風格信息
  getCurrentStyleInfo() {
    return {
      name: this.currentStyleName,
      displayName: this.currentStyle.name,
      isRotating: this.isRotating
    };
  }
  
  // 獲取所有風格列表
  getAllStyles() {
    return this.styleNames.map(name => ({
      name: name,
      displayName: this.styles[name].name,
      type: this.flowerType
    }));
  }
  
}
