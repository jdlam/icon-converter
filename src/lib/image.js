import sharp from 'sharp';

export const DEFAULT_SIZES = [16, 32, 48, 64, 128, 192, 256, 512];

/**
 * Load an image and return its sharp instance and metadata
 */
export async function loadImage(inputPath) {
  const image = sharp(inputPath);
  const metadata = await image.metadata();
  return { image, metadata };
}

/**
 * Trim whitespace/transparent areas from around the logo
 */
export async function trimWhitespace(inputBuffer) {
  // Trim transparent/white borders from the image
  return sharp(inputBuffer)
    .trim({
      background: { r: 255, g: 255, b: 255, alpha: 0 },
      threshold: 20,
    })
    .toBuffer();
}

/**
 * Resize an image to a target size
 * Logo fills 80% of the canvas (by width or height), centered with padding
 * Uses lanczos3 kernel for high-quality downscaling and applies sharpening
 */
export async function resizeImage(inputBuffer, size) {
  // Logo should fit within 80% of the canvas size
  const maxLogoSize = Math.round(size * 0.8);

  // Resize the logo to fit within 80% of target size, maintaining aspect ratio
  const resizedLogo = await sharp(inputBuffer)
    .resize(maxLogoSize, maxLogoSize, {
      fit: 'inside',
      kernel: 'lanczos3',
    })
    .sharpen({
      sigma: 0.5,
      m1: 0.5,
      m2: 0.5,
    })
    .toBuffer();

  // Get the actual dimensions of the resized logo
  const resizedMetadata = await sharp(resizedLogo).metadata();
  const logoWidth = resizedMetadata.width;
  const logoHeight = resizedMetadata.height;

  // Calculate padding to center the logo
  const leftPadding = Math.round((size - logoWidth) / 2);
  const topPadding = Math.round((size - logoHeight) / 2);

  // Create transparent canvas and center the logo
  return sharp({
    create: {
      width: size,
      height: size,
      channels: 4,
      background: { r: 0, g: 0, b: 0, alpha: 0 },
    },
  })
    .composite([{
      input: resizedLogo,
      top: topPadding,
      left: leftPadding,
    }])
    .png()
    .toBuffer();
}

/**
 * Save a buffer as PNG with high quality settings
 */
export async function savePng(inputBuffer, outputPath) {
  await sharp(inputBuffer)
    .png({
      compressionLevel: 9,
      adaptiveFiltering: true,
      palette: false,
    })
    .toFile(outputPath);
}

/**
 * Save a buffer as SVG (embeds the image as base64 data URI)
 */
export async function saveSvg(inputBuffer, outputPath, size) {
  const fs = await import('fs/promises');

  // Convert to PNG buffer for embedding
  const pngBuffer = await sharp(inputBuffer)
    .png({
      compressionLevel: 9,
      adaptiveFiltering: true,
      palette: false,
    })
    .toBuffer();

  const base64 = pngBuffer.toString('base64');
  const dataUri = `data:image/png;base64,${base64}`;

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">
  <image width="${size}" height="${size}" href="${dataUri}"/>
</svg>`;

  await fs.writeFile(outputPath, svg, 'utf8');
}

/**
 * Get image buffer from file
 */
export async function getImageBuffer(inputPath) {
  return sharp(inputPath).toBuffer();
}

/**
 * Ensure image has alpha channel (for transparency)
 */
export async function ensureAlpha(inputBuffer) {
  return sharp(inputBuffer)
    .ensureAlpha()
    .toBuffer();
}

export default {
  DEFAULT_SIZES,
  loadImage,
  trimWhitespace,
  resizeImage,
  savePng,
  saveSvg,
  getImageBuffer,
  ensureAlpha,
};
