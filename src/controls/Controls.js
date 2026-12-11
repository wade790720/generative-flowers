class Controls {
  handleKeyPressed() {
    if (key === 's' || key === 'S') this.downloadJPEG();
  }

  downloadJPEG() {
    const timestamp = new Date().toISOString()
      .slice(0,19)
      .replace(/[-:]/g,'');
    const flower = styleManager.flowerType;
    save(`${flower}_${timestamp}.jpg`);
  }
}
