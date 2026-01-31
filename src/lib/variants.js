import sharp from 'sharp';

export const VARIANT_BACKGROUNDS = {
  transparent: null,
  light: '#FFFFFF',
  dark: '#000000',
};

// Threshold for considering a pixel as "white" (0-255)
const WHITE_THRESHOLD = 240;

/**
 * Remove white and near-white pixels from an image by making them transparent
 * @param {Buffer} inputBuffer - Image buffer
 * @returns {Promise<Buffer>} - Image with white pixels made transparent
 */
async function removeWhitePixels(inputBuffer) {
  const image = sharp(inputBuffer).ensureAlpha();
  const metadata = await image.metadata();
  const { width, height } = metadata;

  // Get raw pixel data (RGBA)
  const rawData = await image.raw().toBuffer();

  // Process each pixel
  for (let i = 0; i < rawData.length; i += 4) {
    const r = rawData[i];
    const g = rawData[i + 1];
    const b = rawData[i + 2];

    // Check if pixel is white or near-white
    if (r >= WHITE_THRESHOLD && g >= WHITE_THRESHOLD && b >= WHITE_THRESHOLD) {
      // Calculate how "white" the pixel is (0 = threshold, 1 = pure white)
      const whiteness = Math.min(
        (r - WHITE_THRESHOLD) / (255 - WHITE_THRESHOLD),
        (g - WHITE_THRESHOLD) / (255 - WHITE_THRESHOLD),
        (b - WHITE_THRESHOLD) / (255 - WHITE_THRESHOLD)
      );

      // Make more white pixels more transparent
      const currentAlpha = rawData[i + 3];
      const newAlpha = Math.round(currentAlpha * (1 - whiteness));
      rawData[i + 3] = newAlpha;
    }
  }

  // Create new image from modified pixel data
  return sharp(rawData, {
    raw: {
      width,
      height,
      channels: 4,
    },
  })
    .png()
    .toBuffer();
}

/**
 * Generate a variant of an image with a specific background color
 * @param {Buffer} inputBuffer - Image buffer with transparency
 * @param {string} variant - 'transparent', 'light', or 'dark'
 * @returns {Promise<Buffer>} - Processed image buffer
 */
export async function generateVariant(inputBuffer, variant) {
  const backgroundColor = VARIANT_BACKGROUNDS[variant];

  if (backgroundColor === null) {
    // Transparent variant - remove white pixels and ensure alpha channel
    return removeWhitePixels(inputBuffer);
  }

  // Get the image metadata
  const metadata = await sharp(inputBuffer).metadata();
  const { width, height } = metadata;

  // Create a solid background and composite the image on top
  return sharp({
    create: {
      width,
      height,
      channels: 4,
      background: backgroundColor,
    },
  })
    .composite([{ input: inputBuffer, blend: 'over' }])
    .png()
    .toBuffer();
}

/**
 * Parse variant string into array
 */
export function parseVariants(variantsString) {
  if (!variantsString) {
    return ['transparent'];
  }

  const variants = variantsString.split(',').map((v) => v.trim().toLowerCase());
  const validVariants = Object.keys(VARIANT_BACKGROUNDS);

  for (const variant of variants) {
    if (!validVariants.includes(variant)) {
      throw new Error(
        `Invalid variant: ${variant}. Valid options: ${validVariants.join(', ')}`
      );
    }
  }

  return variants;
}

export default {
  VARIANT_BACKGROUNDS,
  generateVariant,
  parseVariants,
};
