import path from 'path';
import fs from 'fs/promises';
import { DEFAULT_SIZES, trimWhitespace, resizeImage, savePng, saveSvg, getImageBuffer } from '../lib/image.js';
import { removeImageBackground } from '../lib/background.js';
import { generateVariant, parseVariants } from '../lib/variants.js';
import { generateFavicon, generateSvgFavicon } from '../lib/favicon.js';
import logger from '../utils/logger.js';

const SUPPORTED_EXTENSIONS = ['.png', '.jpg', '.jpeg', '.webp', '.svg'];
const SUPPORTED_FORMATS = ['png', 'svg'];

/**
 * Parse sizes from command line argument
 */
function parseSizes(sizesString) {
  if (!sizesString) {
    return DEFAULT_SIZES;
  }

  return sizesString
    .split(',')
    .map((s) => parseInt(s.trim(), 10))
    .filter((s) => !isNaN(s) && s > 0);
}

/**
 * Parse formats from command line argument
 */
function parseFormats(formatsString) {
  if (!formatsString) {
    return ['png'];
  }

  const formats = formatsString.split(',').map((f) => f.trim().toLowerCase());

  for (const format of formats) {
    if (!SUPPORTED_FORMATS.includes(format)) {
      throw new Error(
        `Unsupported output format: ${format}. Supported formats: ${SUPPORTED_FORMATS.join(', ')}`
      );
    }
  }

  return formats;
}

/**
 * Validate input file
 */
async function validateInput(inputPath) {
  const ext = path.extname(inputPath).toLowerCase();

  if (!SUPPORTED_EXTENSIONS.includes(ext)) {
    throw new Error(
      `Unsupported file format: ${ext}. Supported formats: ${SUPPORTED_EXTENSIONS.join(', ')}`
    );
  }

  try {
    await fs.access(inputPath);
  } catch {
    throw new Error(`File not found: ${inputPath}`);
  }
}

/**
 * Main convert command handler
 */
export async function convert(inputPath, options) {
  const startTime = Date.now();

  // Resolve paths
  const absoluteInputPath = path.resolve(inputPath);
  const baseName = path.basename(inputPath, path.extname(inputPath));
  const outputDir = path.resolve(options.output || './icons');

  // Parse options
  const sizes = parseSizes(options.sizes);
  const variants = parseVariants(options.variants);
  const formats = parseFormats(options.format);
  const shouldRemoveBg = options.removeBg || false;
  const shouldGenerateFavicon = options.favicon || false;

  logger.header(`Converting: ${path.basename(inputPath)}`);
  logger.info(`Output directory: ${outputDir}`);
  logger.info(`Sizes: ${sizes.join(', ')}`);
  logger.info(`Variants: ${variants.join(', ')}`);
  logger.info(`Formats: ${formats.join(', ')}`);

  // Validate input
  await validateInput(absoluteInputPath);

  // Ensure output directory exists
  await fs.mkdir(outputDir, { recursive: true });

  // Load and process the image
  logger.info('Loading image...');
  let imageBuffer = await getImageBuffer(absoluteInputPath);

  // Remove background if requested
  if (shouldRemoveBg) {
    imageBuffer = await removeImageBackground(imageBuffer);
    logger.success('Background removed');
  }

  // Trim whitespace around the logo
  logger.info('Trimming whitespace...');
  imageBuffer = await trimWhitespace(imageBuffer);
  logger.success('Trimmed whitespace');

  // Track generated files
  const generatedFiles = [];
  const includeSvgFavicon = shouldGenerateFavicon && formats.includes('svg');
  const faviconCount = shouldGenerateFavicon ? (includeSvgFavicon ? 2 : 1) : 0;
  const totalOperations = variants.length * sizes.length * formats.length + faviconCount;
  let completedOperations = 0;

  // Generate each variant
  for (const variant of variants) {
    logger.info(`Generating ${variant} variant...`);

    // Generate the variant
    const variantBuffer = await generateVariant(imageBuffer, variant);

    // Generate each size
    for (const size of sizes) {
      const resizedBuffer = await resizeImage(variantBuffer, size);

      // Generate each format
      for (const format of formats) {
        completedOperations++;
        const outputName = `${baseName}-${variant}-${size}.${format}`;
        const outputPath = path.join(outputDir, outputName);

        logger.step(completedOperations, totalOperations, `Creating ${outputName}`);

        if (format === 'png') {
          await savePng(resizedBuffer, outputPath);
        } else if (format === 'svg') {
          await saveSvg(resizedBuffer, outputPath, size);
        }

        generatedFiles.push(outputPath);
      }
    }
  }

  // Generate favicon if requested
  if (shouldGenerateFavicon) {
    // Always use transparent background for favicon
    const faviconVariantBuffer = await generateVariant(imageBuffer, 'transparent');

    // Generate ICO favicon
    completedOperations++;
    const faviconIcoPath = path.join(outputDir, 'favicon.ico');
    logger.step(completedOperations, totalOperations, 'Creating favicon.ico');
    await generateFavicon(faviconVariantBuffer, faviconIcoPath);
    generatedFiles.push(faviconIcoPath);

    // Generate SVG favicon if SVG format is requested
    if (includeSvgFavicon) {
      completedOperations++;
      const faviconSvgPath = path.join(outputDir, 'favicon.svg');
      logger.step(completedOperations, totalOperations, 'Creating favicon.svg');
      await generateSvgFavicon(faviconVariantBuffer, faviconSvgPath);
      generatedFiles.push(faviconSvgPath);
    }

    logger.success('Favicon generated');
  }

  const elapsed = ((Date.now() - startTime) / 1000).toFixed(1);
  logger.header('Complete!');
  logger.success(`Generated ${generatedFiles.length} files in ${elapsed}s`);
  logger.info(`Output: ${outputDir}`);

  return generatedFiles;
}

export default {
  convert,
};
