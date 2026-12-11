/*
=== Lycoris 風格管理器 (專用於 index.html) ===

【功能概述】
- 繼承 BaseStyleManager，專門管理彼岸花(Lycoris)的3種風格
- 實現20秒自動輪播功能
- 支援手動切換風格
- 只適用於 index.html + lycoris.js

【支援風格】
1. default - 🌺 經典彼岸花
2. crystal - 透白彼岸花
3. ink - 🖋️ 中國水墨
*/

// Lycoris 彼岸花風格配置
const LYCORIS_STYLES = {
  // 經典彼岸花
  default: {
    name: '🌺 經典彼岸花',
    config: {
      green: {
        count: 3,  // 動態池限制：實際最多3個
        settings: {
          brushColor: () => color(random(60, 115) + random() * random() * 10,
            random(80, 85) + random() * random() * 10,
            random(10, 60) + random() * random() * 20),
          brushAlpha: 1,
          brushNoiseScale: () => random(10, 300),
          brushColorVariant: 0.6,
          brushCanvasSize: 200,
          aspectRatio: 0.2
        }
      },
      white: {
        count: 2,  // 動態池限制：實際最多2個
        settings: {
          brushColor: () => color(random(0, 10), random(0, 20), random(90, 100)),
          brushAlpha: 1,
          brushNoiseScale: () => random(10, 500),
          brushColorVariant: 0.5,
          aspectRatio: 0.3,
          brushCanvasSize: 200,
          brushTimeFactor: 0.1
        }
      },
      black: {
        count: 2,  // 動態池限制：實際最多2個
        settings: {
          brushColor: () => color(random(0, 10), random(0, 20), random(0, 30)),
          brushAlpha: 0.8,
          brushNoiseScale: () => random(10, 500),
          brushColorVariant: 0.8,
          aspectRatio: 0.2,
          brushCanvasSize: 200,
          brushTimeFactor: 0.1
        }
      },
      red: {
        count: 3,  // 動態池限制：實際最多3個
        settings: {
          brushColor: () => color(random(340, 390) % 360, random(90, 98), random(80, 100)),
          brushAlpha: 0.8,
          brushNoiseScale: () => random(10, 50),
          brushColorVariant: 0.8,
          aspectRatio: 0.25,
          brushCanvasSize: 300,
          brushTimeFactor: 0.1
        }
      },
      yellow: {
        count: 2,  // 動態池限制：實際最多2個
        settings: {
          brushColor: () => color(random(35, 50), random(90, 98), random(80, 95)),
          brushAlpha: 1,
          brushNoiseScale: 20,
          brushColorVariant: 0.3,
          aspectRatio: 0.2,
          brushCanvasSize: 300,
          brushTimeFactor: 0.1
        }
      }
    }
  },
  
  // 透白彼岸花：冷調銀白花瓣、細香檳金花蕊、沿花蕊掛滿露珠、深藍夜色
  crystal: {
    name: '透白彼岸花',
    background: '#070b16',
    config: {
      green: {  // 花莖：冷灰藍
        count: 3,
        settings: {
          brushColor: () => color(random(200, 215), random(10, 20), random(45, 62)),
          brushAlpha: 0.6,
          brushNoiseScale: () => random(10, 300),
          brushColorVariant: 0.2,
          brushCanvasSize: 200,
          aspectRatio: 0.1
        }
      },
      red: {  // 花瓣主體：帶藍調的銀白，半透明
        count: 3,
        settings: {
          brushColor: () => color(random(200, 225), random(4, 14), random(85, 98)),
          brushAlpha: 0.55,
          brushNoiseScale: () => random(10, 50),
          brushColorVariant: 0.2,
          aspectRatio: 0.25,
          brushCanvasSize: 300,
          brushTimeFactor: 0.1
        }
      },
      white: {  // 高光
        count: 2,
        settings: {
          brushColor: () => color(random(190, 210), random(0, 5), 100),
          brushAlpha: 0.55,
          brushNoiseScale: () => random(10, 500),
          brushColorVariant: 0.15,
          aspectRatio: 0.3,
          brushCanvasSize: 200,
          brushTimeFactor: 0.1
        }
      },
      black: {  // 藍灰陰影，做出玻璃邊緣的層次
        count: 2,
        settings: {
          brushColor: () => color(random(215, 230), random(18, 30), random(40, 60)),
          brushAlpha: 0.3,
          brushNoiseScale: () => random(10, 500),
          brushColorVariant: 0.3,
          aspectRatio: 0.2,
          brushCanvasSize: 200,
          brushTimeFactor: 0.1
        }
      },
      stamen: {  // 花蕊：偏銀的淡金細線
        count: 2,
        settings: {
          brushColor: () => color(random(40, 48), random(10, 20), random(80, 92)),
          brushAlpha: 0.6,
          brushNoiseScale: () => random(10, 50),
          brushColorVariant: 0.15,
          aspectRatio: 0.06,
          brushCanvasSize: 200,
          brushTimeFactor: 0.1
        }
      },
      dew: {  // 沿花蕊的細小露珠
        count: 2,
        settings: {
          brushColor: () => color(random(195, 215), random(0, 10), 100),
          brushAlpha: 0.95,
          brushNoiseScale: 20,
          brushColorVariant: 0.1,
          aspectRatio: 0.9,
          brushCanvasSize: 100,
          brushTimeFactor: 0.1
        }
      },
      yellow: {  // 花蕊尖端的露珠
        count: 2,
        settings: {
          brushColor: () => color(random(195, 215), random(0, 8), 100),
          brushAlpha: 0.9,
          brushNoiseScale: 20,
          brushColorVariant: 0.1,
          aspectRatio: 0.9,
          brushCanvasSize: 200,
          brushTimeFactor: 0.1
        }
      }
    }
  },
  
  // 中國水墨風格
  ink: {
    name: '🖋️ 中國水墨',
    config: {
      green: {
        count: 3,  // 動態池限制
        settings: {
          brushColor: () => color(random(120, 140), random(20, 40), random(15, 35)),
          brushAlpha: 0.6,
          brushNoiseScale: () => random(100, 400),
          brushColorVariant: 0.3,
          brushCanvasSize: 200,
          aspectRatio: 0.06
        }
      },
      white: {
        count: 3,  // 動態池限制 (水墨風格白色重要)
        settings: {
          brushColor: () => color(random(30, 50), random(5, 15), random(92, 100)),
          brushAlpha: 0.4,
          brushNoiseScale: () => random(150, 600),
          brushColorVariant: 0.2,
          aspectRatio: 0.6,
          brushCanvasSize: 300,
          brushTimeFactor: 0.02
        }
      },
      black: {
        count: 3,  // 動態池限制 (水墨風格黑色重要)
        settings: {
          brushColor: () => color(random(0, 20), random(10, 30), random(5, 25)),
          brushAlpha: 0.8,
          brushNoiseScale: () => random(80, 500),
          brushColorVariant: 0.4,
          aspectRatio: 0.2,
          brushCanvasSize: 350,
          brushTimeFactor: 0.03
        }
      },
      red: {
        count: 2,  // 動態池限制
        settings: {
          brushColor: () => color(random(5, 15), random(70, 90), random(50, 70)),
          brushAlpha: 0.7,
          brushNoiseScale: () => random(40, 200),
          brushColorVariant: 0.5,
          aspectRatio: 0.15,
          brushCanvasSize: 180,
          brushTimeFactor: 0.05
        }
      },
      yellow: {
        count: 2,  // 動態池限制
        settings: {
          brushColor: () => color(random(0, 30), random(8, 20), random(60, 80)),
          brushAlpha: 0.5,
          brushNoiseScale: 30,
          brushColorVariant: 0.3,
          aspectRatio: 0.18,
          brushCanvasSize: 220,
          brushTimeFactor: 0.02
        }
      }
    }
  }
};

// Lycoris 專用風格管理器
class LycorisStyleManager extends BaseStyleManager {
  constructor() {
    const config = {
      flowerType: 'Lycoris',
      styles: LYCORIS_STYLES,
      styleNames: ['default', 'crystal', 'ink'],
      defaultStyle: 'default',
      rotationInterval: 20000, // 20秒
      numberKeyMap: {
        1: 'crystal',  // 透白彼岸花
        2: 'ink',      // 7 → 🖋️ 中國水墨
        8: 'default'  // 8 → 🌺 經典彼岸花
      }
    };
    
    super(config);
  }
  
  // 實現基類的抽象方法：初始化 Lycoris 畫刷管理器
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
      flowerCount: 10,
      position: { x: [-100, 100], y: [-20, 20], z: [-100, 100] }
    };

    
    // 調用對應的 lycoris 生成函數
    let functionCalled = false;
    switch (this.currentStyleName) {
      case 'crystal':
        if (typeof generateCrystalLycoris !== 'undefined') {
          generateCrystalLycoris(options);
          functionCalled = true;
        } else {
          console.error('[ERROR] generateCrystalLycoris function not found');
        }
        break;
      case 'ink':
        if (typeof generateInkLycoris !== 'undefined') {
          generateInkLycoris(options);
          functionCalled = true;
        } else {
          console.error('[ERROR] generateInkLycoris function not found');
        }
        break;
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
createModuleExports(LycorisStyleManager, LYCORIS_STYLES, 'LycorisStyleManager');