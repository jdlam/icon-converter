import pngToIco from 'png-to-ico';
import sharp from 'sharp';

const FAVICON_SIZES = [16, 32, 48];

/**
 * Generate a favicon.ico file from an image buffer
 * Creates a multi-size .ico file with 16, 32, and 48 pixel icons
 * Logo fills 80% of each size, centered with padding
 */
export async function generateFavicon(inputBuffer, outputPath) {
  // Generate PNG buffers at each favicon size with high quality settings
  const pngBuffers = await Promise.all(
    FAVICON_SIZES.map(async (size) => {
      // Logo should fit within 80% of the canvas size
      const maxLogoSize = Math.round(size * 0.8);

      // Resize logo to fit within 80% of target size, maintaining aspect ratio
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

      // Get actual dimensions of resized logo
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
    })
  );

  // Convert PNG buffers to ICO
  const icoBuffer = await pngToIco(pngBuffers);

  // Write the favicon
  const fs = await import('fs/promises');
  await fs.writeFile(outputPath, icoBuffer);
}

/**
 * Generate a favicon.svg file from an image buffer
 * Creates a scalable SVG favicon with the logo embedded as base64
 */
export async function generateSvgFavicon(inputBuffer, outputPath) {
  const fs = await import('fs/promises');

  // Standard SVG favicon size (will scale)
  const size = 32;
  const maxLogoSize = Math.round(size * 0.8);

  // Resize logo to fit within 80% of target size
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

  // Get actual dimensions
  const resizedMetadata = await sharp(resizedLogo).metadata();
  const logoWidth = resizedMetadata.width;
  const logoHeight = resizedMetadata.height;

  // Calculate padding to center
  const leftPadding = Math.round((size - logoWidth) / 2);
  const topPadding = Math.round((size - logoHeight) / 2);

  // Create the final image
  const finalImage = await sharp({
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

  // Convert to base64 and create SVG
  const base64 = finalImage.toString('base64');
  const dataUri = `data:image/png;base64,${base64}`;

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">
  <image width="${size}" height="${size}" href="${dataUri}"/>
</svg>`;

  await fs.writeFile(outputPath, svg, 'utf8');
}

export default {
  generateFavicon,
  generateSvgFavicon,
  FAVICON_SIZES,
};
