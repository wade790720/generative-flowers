/*
=== Lavender 風格管理器 (專用於 lavender.html) ===

【功能概述】
- 繼承 BaseStyleManager，專門管理薰衣草(Lavender)的2種風格
- 實現60秒自動輪播功能
- 支援手動切換風格
- 只適用於 lavender.html + lavenderScene.js

【支援風格】
1. default - 經典
2. twilight - 藍紫
*/

// Lavender 薰衣草風格配置
const LAVENDER_STYLES = {
  // 經典薰衣草
  default: {
    name: '經典',
    config: {
      green: {
        count: 6,
        settings: {
          brushColor: () => color(random(140, 160), random(35, 55), random(20, 35)),
          brushAlpha: 1,
          brushNoiseScale: () => random(30, 150),
          brushColorVariant: 0.4,
          brushCanvasSize: 160,
          aspectRatio: 0.12
        }
      },
      purple: {
        count: 8,
        settings: {
          brushColor: () => color(random(265, 280), random(45, 65), random(35, 55)),
          brushAlpha: 0.85,
          brushNoiseScale: () => random(15, 70),
          brushColorVariant: 0.3,
          aspectRatio: 0.5,
          brushCanvasSize: 120,
          brushTimeFactor: 0.08
        }
      },
      black: {
        count: 5,
        settings: {
          brushColor: () => color(random(350, 10), random(80, 95), random(10, 25)),
          brushAlpha: 0.9,
          brushNoiseScale: () => random(10, 500),
          brushColorVariant: 0.8,
          aspectRatio: 0.2,
          brushCanvasSize: 200,
          brushTimeFactor: 0.1
        }
      },
      white: {
        count: 2,
        settings: {
          brushColor: () => color(random(0, 10), random(0, 20), random(90, 100)),
          brushAlpha: 0.3,
          brushNoiseScale: () => random(100, 500),
          brushColorVariant: 0.5,
          aspectRatio: 0.7,
          brushCanvasSize: 50,
          brushTimeFactor: 0.1
        }
      }
    }
  },
  
  // 暮光藍紫風格
  // 暮色、微涼：深靛藍夜空，莖降成灰藍綠，不搶藍紫花色
  twilight: {
    name: '藍紫',
    background: '#0a0b1f',
    config: {
      green: {
        count: 6,
        settings: {
          brushColor: () => color(random(185, 200), random(15, 25), random(28, 42)),
          brushAlpha: 0.85,
          brushNoiseScale: () => random(30, 150),
          brushColorVariant: 0.4,
          brushCanvasSize: 160,
          aspectRatio: 0.12
        }
      },
      purple: {
        count: 15,
        settings: {
          brushColor: () => color(240, random(30, 45), random(75, 85)),
          brushAlpha: 0.8,
          brushNoiseScale: () => random(15, 80),
          brushColorVariant: 0.35,
          aspectRatio: 0.28,
          brushCanvasSize: 125,
          brushTimeFactor: 0.06
        }
      },
      darkPurple: {
        count: 10,
        settings: {
          brushColor: () => color(230, random(40, 55), random(25, 35)),
          brushAlpha: 0.75,
          brushNoiseScale: () => random(10, 60),
          brushColorVariant: 0.4,
          aspectRatio: 0.22,
          brushCanvasSize: 110,
          brushTimeFactor: 0.08
        }
      },
      lightPurple: {
        count: 12,
        settings: {
          brushColor: () => color(240, random(25, 40), random(60, 75)),
          brushAlpha: 0.65,
          brushNoiseScale: () => random(20, 100),
          brushColorVariant: 0.3,
          aspectRatio: 0.32,
          brushCanvasSize: 140,
          brushTimeFactor: 0.05
        }
      },
      white: {
        count: 8,
        settings: {
          brushColor: () => color(245, random(45, 60), random(40, 50)),
          brushAlpha: 0.7,
          brushNoiseScale: () => random(30, 150),
          brushColorVariant: 0.2,
          aspectRatio: 0.35,
          brushCanvasSize: 130,
          brushTimeFactor: 0.04
        }
      }
    }
  },
};

// Lavender 專用風格管理器
class LavenderStyleManager extends BaseStyleManager {
  constructor() {
    const config = {
      flowerType: 'Lavender',
      styles: LAVENDER_STYLES,
      styleNames: ['default', 'twilight'],
      defaultStyle: 'default',
      rotationInterval: 60000, // 60秒
    };
    
    super(config);
  }
  
  // 實現基類的抽象方法：初始化 Lavender 畫刷管理器
  initializeBrushManager() {
    // 檢查所有必要的依賴
    if (typeof window.FlowerBrushManager === 'undefined') {
      console.error('[ERROR] FlowerBrushManager 未找到，請確保 FlowerBase.js 已載入');
      return false;
    }
    
    if (typeof brushManager !== 'undefined' && brushManager) {
      // 重用現有的 brushManager
      this.brushManager = brushManager;
      this.brushManager.updateStyle(this.currentStyle.config);
      this.brushManager.initializeAllBrushes();
      return true;
    } else {
      // 創建新的畫刷管理器
      try {
        this.brushManager = new window.FlowerBrushManager(this.currentStyle.config);
        this.brushManager.initializeAllBrushes();
        return true;
      } catch (error) {
        console.error('[ERROR] 無法創建 FlowerBrushManager:', error);
        return false;
      }
    }
  }
  
  
  // 實現基類的抽象方法：生成當前風格的花朵
  generateCurrentStyleFlowers() {
    
    // 檢查畫刷管理器狀態
    if (!this.brushManager) {
      console.error('[ERROR] BrushManager not initialized, attempting to initialize...');
      if (!this.initializeBrushManager()) {
        console.error('[ERROR] Failed to initialize BrushManager, aborting flower generation');
        return;
      }
    }
    
    const options = {
      style: this.currentStyleName,
      flowerCount: 40,
      position: { x: [-200, 200], y: [-30, 30], z: [-200, 200] }
    };
    
    
    // 調用對應的 lavender 生成函數
    let functionCalled = false;
    switch (this.currentStyleName) {
      case 'twilight':
      case 'default':
      default:
        if (typeof generateFlowers !== 'undefined') {
          generateFlowers({ ...options, style: this.currentStyleName });
          functionCalled = true;
        } else {
          console.error('[ERROR] generateFlowers function not found');
        }
        break;
    }
    
    if (functionCalled) {
    } else {
      console.error('[ERROR] No flower generation function was called');
    }
  }
  
}

// 使用通用模組匯出
createModuleExports(LavenderStyleManager, LAVENDER_STYLES, 'LavenderStyleManager');