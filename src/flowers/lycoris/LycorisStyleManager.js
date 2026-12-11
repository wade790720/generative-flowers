const LYCORIS_STYLES = {
  default: {
    name: '經典',
    config: {
      green: {
        count: 3,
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
        count: 2,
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
        count: 2,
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
        count: 3,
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
        count: 2,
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
  
  crystal: {
    name: '透白',
    background: '#070b16',
    config: {
      green: {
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
      red: {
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
      white: {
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
      black: {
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
      stamen: {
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
      dew: {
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
      yellow: {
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
  
  ink: {
    name: '水墨',
    invert: true,
    background: '#10141f',
    config: {
      green: {
        count: 3,
        settings: {
          brushColor: () => color(0, random(0, 4), random(40, 60)),
          brushAlpha: 0.6,
          brushNoiseScale: () => random(100, 400),
          brushColorVariant: 0.2,
          brushCanvasSize: 200,
          aspectRatio: 0.06
        }
      },
      red: {
        count: 3,
        settings: {
          brushColor: () => color(0, random(0, 4), random(70, 88)),
          brushAlpha: 0.7,
          brushNoiseScale: () => random(40, 200),
          brushColorVariant: 0.3,
          aspectRatio: 0.15,
          brushCanvasSize: 220,
          brushTimeFactor: 0.05
        }
      },
      white: {
        count: 3,
        settings: {
          brushColor: () => color(0, 0, random(22, 38)),
          brushAlpha: 0.4,
          brushNoiseScale: () => random(150, 600),
          brushColorVariant: 0.2,
          aspectRatio: 0.6,
          brushCanvasSize: 300,
          brushTimeFactor: 0.02
        }
      },
      black: {
        count: 2,
        settings: {
          brushColor: () => color(0, 0, random(92, 100)),
          brushAlpha: 0.8,
          brushNoiseScale: () => random(80, 500),
          brushColorVariant: 0.3,
          aspectRatio: 0.2,
          brushCanvasSize: 300,
          brushTimeFactor: 0.03
        }
      },
      yellow: {
        count: 2,
        settings: {
          brushColor: () => color(random(184, 192), random(60, 72), random(72, 84)),
          brushAlpha: 0.85,
          brushNoiseScale: 30,
          brushColorVariant: 0.2,
          aspectRatio: 0.5,
          brushCanvasSize: 200,
          brushTimeFactor: 0.02
        }
      }
    }
  }
};

class LycorisStyleManager extends BaseStyleManager {
  constructor() {
    const config = {
      flowerType: 'Lycoris',
      styles: LYCORIS_STYLES,
      styleNames: ['default', 'crystal', 'ink'],
      defaultStyle: 'default',
      rotationInterval: 20000,
    };
    
    super(config);
  }
  
  generateCurrentStyleFlowers() {
    generateFlowers({ flowerCount: 10, position: { x: [-100, 100], y: [-20, 20], z: [-100, 100] } });
  }
}
