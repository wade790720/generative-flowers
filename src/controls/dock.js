// 底部面板：切換花種（換頁）與風格，一次只顯示一種
const DOCK_FLOWERS = [
  { type: 'Lycoris', label: '彼岸花', href: 'index.html' },
  { type: 'Lavender', label: '薰衣草', href: 'index.html?flower=lavender' }
];

function renderDock() {
  const sm = window.styleManager;
  if (!sm) return;
  let dock = document.getElementById('dock');
  if (!dock) {
    dock = document.createElement('nav');
    dock.id = 'dock';
    dock.setAttribute('aria-label', '花種與風格');
    document.body.appendChild(dock);
  }
  const info = sm.getCurrentStyleInfo();
  dock.replaceChildren(
    ...DOCK_FLOWERS.map(f => {
      const a = document.createElement('a');
      a.href = f.href;
      a.textContent = f.label;
      if (f.type === sm.flowerType) a.setAttribute('aria-current', 'page');
      return a;
    }),
    Object.assign(document.createElement('span'), { className: 'sep' }),
    ...sm.getAllStyles().map(s => {
      const b = document.createElement('button');
      b.textContent = s.displayName.replace(/^[^\p{L}]+/u, ''); // 去掉名稱前的 emoji
      b.setAttribute('aria-pressed', s.name === info.name);
      // 手動選風格就停在這一種，不再自動輪播
      b.onclick = () => { sm.stopAutoRotation(); sm.switchToStyle(s.name); };
      return b;
    }),
    (() => {
      const b = document.createElement('button');
      b.textContent = sm.isRotating ? '暫停輪播' : '開始輪播';
      b.setAttribute('aria-pressed', sm.isRotating);
      b.onclick = () => sm.toggleRotation();  // toggleRotation 會觸發 stylechange 重畫面板
      return b;
    })()
  );
}

window.addEventListener('stylechange', renderDock);
