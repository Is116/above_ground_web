// Shrinks photos in the browser before upload: a 6MB, 3000×3700 phone photo becomes a few hundred KB.
// The site then resizes again per screen (next/image), so 2560px is plenty for full-width galleries.

const MAX_DIMENSION = 2560;
const QUALITY = 0.82;
/** Images already this small (and within MAX_DIMENSION) are uploaded as-is. */
const SKIP_BELOW_BYTES = 500 * 1024;

async function encode(canvas: HTMLCanvasElement, type: string): Promise<Blob | null> {
  return new Promise((resolve) => canvas.toBlob(resolve, type, QUALITY));
}

/**
 * Returns a resized WebP (or JPEG where the browser can't encode WebP) copy of `file`, or the original
 * when compressing wouldn't help: videos, GIFs (may be animated), SVGs, already-small images, and formats
 * the browser can't decode (e.g. HEIC outside Safari). Re-encoding also drops EXIF data such as GPS location.
 */
export async function compressImage(file: File): Promise<File> {
  if (!file.type.startsWith('image/') || /gif|svg/.test(file.type)) return file;

  let bitmap: ImageBitmap;
  try {
    bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' });
  } catch {
    return file;
  }

  const scale = Math.min(1, MAX_DIMENSION / Math.max(bitmap.width, bitmap.height));
  if (scale === 1 && file.size <= SKIP_BELOW_BYTES) {
    bitmap.close();
    return file;
  }

  const canvas = document.createElement('canvas');
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext('2d')!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();

  let blob = await encode(canvas, 'image/webp');
  if (!blob || blob.type !== 'image/webp') blob = await encode(canvas, 'image/jpeg');
  if (!blob || blob.size >= file.size) return file;

  const ext = blob.type === 'image/webp' ? 'webp' : 'jpg';
  const name = file.name.replace(/\.[^.]+$/, '') + '.' + ext;
  return new File([blob], name, { type: blob.type, lastModified: file.lastModified });
}
