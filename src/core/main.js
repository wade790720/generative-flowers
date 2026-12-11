let overAllTexture;
let cnv;
let mainGraphics;
let layerSystem, brushSystem;
let controls;
let debugManager;
let sceneManager;
let appConfig;

function preload() {
  overAllTexture = loadImage("assets/canvas-background.jpg");
}

function setup() {
  
  appConfig = new AppConfig();
  const canvasConfig = appConfig.getCanvasConfig();

  pixelDensity(canvasConfig.pixelDensity);
  cnv = createCanvas(canvasConfig.width, canvasConfig.height);

  initializeApplication();
}

function initializeApplication() {  
  debugManager = new DebugManager();
  debugManager.setEnabled(appConfig.debug);
  
  sceneManager = new SceneManager();
  
  initializeSystems();
  initializeScene();
  
}

function initializeSystems() {
  mainGraphics = acquireGraphics(width, height);
  
  controls = new Controls();  
  brushSystem = new BrushSystem();
  layerSystem = new LayerSystem(8);
}

function initializeScene() {
  
  sceneManager.initialize();
  
  styleManager.initializeDefault();
}

function draw() {
  const cameraConfig = appConfig.getCameraConfig();

  const angles = sceneManager.getAngles();
  debugManager.preRender(layerSystem, mainGraphics, {
    angles: angles,
    camera: { 
      position: sceneManager.cameraPosition, 
      fov: cameraConfig.fov, 
      zoom: cameraConfig.zoom 
    }
  });

  mainGraphics.push();
  mainGraphics.translate(width, height);

  sceneManager.updateSceneState(debugManager);
  sceneManager.renderParticles(mainGraphics, debugManager, cameraConfig.fov, cameraConfig.zoom);
  sceneManager.applyPostProcessing(mainGraphics, layerSystem, overAllTexture);

  debugManager.drawDebugInfo({
    angles: sceneManager.getAngles(),
    camera: { position: sceneManager.cameraPosition, fov: cameraConfig.fov, zoom: cameraConfig.zoom },
    particleCount: sceneManager.getParticleCount()
  });
}

function keyPressed() {
  if (key === 'd' || key === 'D') {
    const newDebugState = appConfig.toggleDebug();
    debugManager.setEnabled(newDebugState);
    if (!newDebugState) styleManager.switchToStyle(styleManager.currentStyleName);
  }

  controls.handleKeyPressed();
}
