const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const inUse = () => [...getResourceManager().graphicsPool.values()].reduce((n, p) => n + p.inUse.length, 0);
const errors = [];
const onError = (e) => errors.push(e.message);
window.addEventListener('error', onError);

const results = [];
const check = (ok, name, detail) => results.push({ ok, name, detail });
const advances = async (ms) => { const f = frameCount; await sleep(ms); return frameCount > f; };

const brushColors = Object.values(brushManager.brushes).flat().map((b) => b.brushColor.mode);
check(brushColors.length > 0 && brushColors.every((m) => m === 'hsb'), '筆刷以 HSB 建立', brushColors.join(','));

const wasRotating = styleManager.isRotating;
styleManager.stopAutoRotation();

const styles = styleManager.styleNames;
styleManager.switchToStyle(styles[0]);
const base = inUse();
for (let i = 1; i <= 6; i++) styleManager.switchToStyle(styles[i % styles.length]);
styleManager.switchToStyle(styles[0]);
check(inUse() === base, '換風格 7 次後畫布數不變', `${base} → ${inUse()}`);

const layer = layerSystem.layers[0].graphics;
check(layer.width === width && layer.height === height, '圖層和畫布一樣大', `${layer.width}×${layer.height}`);

await sleep(1000);
window.dispatchEvent(new Event('resize'));
check(await advances(1500), '改視窗大小後動畫還在跑');

const pressD = () => { p5.instance._setProperty('key', 'd'); keyPressed(); };
pressD();
const debugRuns = await advances(3000);
pressD();
check(debugRuns, '除錯模式 3 秒後動畫還在跑');
const types = [...new Set(sceneManager.particles.map((p) => p.renderType))];
check(!appConfig.debug && types.join() === 'brushImageLerp', '關掉除錯模式後重新長出筆刷', types.join(','));

const depths = [mainGraphics, ...layerSystem.layers.map((l) => l.graphics)].map((g) => g._renderer._pushPopDepth);
check(depths.every((d) => d === 0), '每幀結束時 push 與 pop 成對', depths.join(','));

check(errors.length === 0, '過程中沒有錯誤', errors.slice(0, 3).join(' | '));
window.removeEventListener('error', onError);
if (wasRotating) styleManager.startAutoRotation();

console.table(results);
const failed = results.filter((r) => !r.ok);
if (failed.length) throw new Error(`selftest 失敗：${failed.map((r) => r.name).join('、')}`);
console.log('selftest 全部通過');
export default results;
