const LAVENDER_STYLES = {
  default: {
    name: '經典',
    background: '#08060d',
    glow: '#1d1430',
    config: {
      green: {
        count: 3,
        settings: {
          brushColor: () => color(random(140, 160), random(35, 55), random(20, 35)),
          brushAlpha: 0.55,
          brushNoiseScale: () => random(30, 150),
          brushColorVariant: 0.4,
          brushCanvasSize: 160,
          aspectRatio: 0.12
        }
      },
      purple: {
        count: 3,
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
        count: 3,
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
  
  twilight: {
    name: '藍紫',
    background: '#0a0b1f',
    glow: '#1a2046',
    config: {
      green: {
        count: 3,
        settings: {
          brushColor: () => color(random(185, 200), random(15, 25), random(28, 42)),
          brushAlpha: 0.5,
          brushNoiseScale: () => random(30, 150),
          brushColorVariant: 0.4,
          brushCanvasSize: 160,
          aspectRatio: 0.12
        }
      },
      purple: {
        count: 3,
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
      white: {
        count: 3,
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

class LavenderStyleManager extends BaseStyleManager {
  constructor() {
    const config = {
      flowerType: 'Lavender',
      styles: LAVENDER_STYLES,
      styleNames: ['default', 'twilight'],
      defaultStyle: 'default',
      rotationInterval: 60000,
    };
    
    super(config);
  }
  
  generateCurrentStyleFlowers() {
    generateFlowers({ flowerCount: 40, position: { x: [-200, 200], y: [-30, 30], z: [-200, 200] } });
  }
}
