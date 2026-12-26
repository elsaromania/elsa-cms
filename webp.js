// Conversie automată client-side în WebP pentru toate imaginile încărcate în CMS.
// Păstrează SVG-urile ca vectori și optimizează PNG/JPG/BMP/GIF în WebP cu raport de compresie.

(function () {
  function formatBytes(bytes) {
    if (!bytes || bytes < 1024) return `${bytes || 0} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  }

  function replaceExtWithWebp(filename) {
    const base = (filename || 'imagine').replace(/\.[^.]+$/, '');
    return `${base}.webp`;
  }

  async function convertImageToWebP(file, options = {}) {
    const maxWidth = options.maxWidth || 1600;
    const maxHeight = options.maxHeight || 1600;
    const quality = typeof options.quality === 'number' ? options.quality : 0.84;

    if (!file) throw new Error('Fișier imagine lipsă.');

    // SVG rămâne vector pentru claritate maximă la sigle/iconițe
    if (file.type === 'image/svg+xml' || /\.svg$/i.test(file.name)) {
      const dataUrl = await readAsDataUrl(file);
      return {
        file,
        dataUrl,
        name: file.name,
        originalSize: file.size,
        finalSize: file.size,
        converted: false,
        summary: `${formatBytes(file.size)} (SVG păstrat)`
      };
    }

    const img = await loadImageFromFile(file);
    let targetW = img.naturalWidth || img.width;
    let targetH = img.naturalHeight || img.height;

    const ratio = Math.min(1, maxWidth / targetW, maxHeight / targetH);
    targetW = Math.max(1, Math.round(targetW * ratio));
    targetH = Math.max(1, Math.round(targetH * ratio));

    const canvas = document.createElement('canvas');
    canvas.width = targetW;
    canvas.height = targetH;
    const ctx = canvas.getContext('2d');
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(img, 0, 0, targetW, targetH);

    const blob = await new Promise((resolve, reject) => {
      canvas.toBlob(
        b => (b ? resolve(b) : reject(new Error('Browserul nu a putut genera WebP.'))),
        'image/webp',
        quality
      );
    });

    const webpName = replaceExtWithWebp(file.name);
    const webpFile = new File([blob], webpName, { type: 'image/webp', lastModified: Date.now() });
    const dataUrl = await readAsDataUrl(webpFile);

    const savedPct = file.size > 0 ? Math.max(0, Math.round((1 - webpFile.size / file.size) * 100)) : 0;
    return {
      file: webpFile,
      dataUrl,
      name: webpName,
      width: targetW,
      height: targetH,
      originalSize: file.size,
      finalSize: webpFile.size,
      converted: true,
      summary: `${formatBytes(file.size)} → ${formatBytes(webpFile.size)} WebP (-${savedPct}%)`
    };
  }

  function loadImageFromFile(file) {
    return new Promise((resolve, reject) => {
      const url = URL.createObjectURL(file);
      const img = new Image();
      img.onload = () => {
        URL.revokeObjectURL(url);
        resolve(img);
      };
      img.onerror = () => {
        URL.revokeObjectURL(url);
        reject(new Error('Nu am putut citi fișierul imagine.'));
      };
      img.src = url;
    });
  }

  function readAsDataUrl(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = () => reject(new Error('Eroare la citirea imaginii.'));
      reader.readAsDataURL(file);
    });
  }

  window.ELSA_WEBP = {
    convertImageToWebP,
    formatBytes
  };
})();
