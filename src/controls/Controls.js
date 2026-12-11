// 鍵盤：S 存圖（D 除錯模式在 main.js 處理）
class Controls {
  handleKeyPressed() {
    if (key === 's' || key === 'S') this.downloadJPEG();
  }

  downloadJPEG() {
    const timestamp = new Date().toISOString()
      .slice(0,19)
      .replace(/[-:]/g,'');
    // LycorisStyleManager → Lycoris, LavenderStyleManager → Lavender
    const flower = window.styleManager?.constructor.name.replace('StyleManager', '') || 'Flower';
    save(`${flower}_${timestamp}.jpg`);
  }
}
