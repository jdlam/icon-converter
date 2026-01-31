import { removeBackground } from '@imgly/background-removal-node';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import logger from '../utils/logger.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Resolve the path to the background-removal-node package's dist directory
const publicPath = `file://${join(__dirname, '../../node_modules/@imgly/background-removal-node/dist/')}`

/**
 * Remove background from an image using local AI model
 * Returns a buffer with transparent background
 */
export async function removeImageBackground(inputBuffer) {
  logger.info('Removing background (this may take a moment on first run)...');

  const blob = new Blob([inputBuffer], { type: 'image/png' });

  const resultBlob = await removeBackground(blob, {
    publicPath,
    progress: (key, current, total) => {
      if (key === 'compute:inference') {
        const percent = Math.round((current / total) * 100);
        logger.progress(`Processing: ${percent}%`);
      }
    },
  });

  logger.clearProgress();

  const arrayBuffer = await resultBlob.arrayBuffer();
  return Buffer.from(arrayBuffer);
}

export default {
  removeImageBackground,
};
