/**
 * Ridimensiona e comprime l'immagine lato client prima dell'invio al proxy /api/submit.
 * Vantaggi:
 * - Resta ampiamente sotto il limite di 4.5 MB di Vercel e 5 MB di Make.com
 * - Rimuove automaticamente i metadati EXIF (privacy/GDPR, es. GPS)
 * - Normalizza in JPEG compatibile con Replicate (1K/1.6K)
 */
export async function compressImageForUpload(file, { maxDimension = 1600, quality = 0.88 } = {}) {
  if (!file || typeof document === 'undefined') return file;

  return new Promise((resolve) => {
    const objectUrl = URL.createObjectURL(file);
    const img = new Image();

    img.onload = () => {
      URL.revokeObjectURL(objectUrl);

      try {
        const { naturalWidth: w, naturalHeight: h } = img;
        if (!w || !h) {
          resolve(file);
          return;
        }

        const scale = Math.min(1, maxDimension / Math.max(w, h));
        const targetW = Math.max(1, Math.round(w * scale));
        const targetH = Math.max(1, Math.round(h * scale));

        const canvas = document.createElement('canvas');
        canvas.width = targetW;
        canvas.height = targetH;

        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(file);
          return;
        }

        ctx.drawImage(img, 0, 0, targetW, targetH);

        canvas.toBlob(
          (blob) => {
            if (!blob) {
              resolve(file);
              return;
            }
            const baseName = (file.name || 'photo').replace(/\.[^.]+$/, '');
            const compressed = new File([blob], `${baseName}.jpg`, {
              type: 'image/jpeg',
              lastModified: Date.now(),
            });
            resolve(compressed);
          },
          'image/jpeg',
          quality
        );
      } catch {
        resolve(file);
      }
    };

    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      resolve(file);
    };

    img.src = objectUrl;
  });
}
