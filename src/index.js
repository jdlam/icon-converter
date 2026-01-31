#!/usr/bin/env node

import { program } from 'commander';
import { convert } from './commands/convert.js';
import logger from './utils/logger.js';

program
  .name('icons')
  .description('CLI tool to convert images into web-ready icons')
  .version('1.0.0');

program
  .command('convert')
  .description('Convert an image to web-ready icons')
  .argument('<input>', 'Input image file (PNG, JPG, JPEG, WebP, SVG)')
  .option('-o, --output <dir>', 'Output directory', './icons')
  .option('-s, --sizes <sizes>', 'Comma-separated sizes to generate (default: 16,32,48,64,128,192,256,512)')
  .option('-v, --variants <variants>', 'Comma-separated variants: transparent, light, dark (default: transparent)')
  .option('--format <formats>', 'Comma-separated output formats: png, svg (default: png)')
  .option('-r, --remove-bg', 'Remove background before processing')
  .option('-f, --favicon', 'Generate favicon.ico')
  .addHelpText('after', `
Examples:
  # Basic usage - generates all sizes with transparent background
  $ icons convert logo.png

  # Remove background first, then generate icons
  $ icons convert logo.png --remove-bg

  # Generate light and dark mode variants
  $ icons convert logo.png --remove-bg --variants light,dark

  # Generate transparent + light + dark variants
  $ icons convert logo.png --remove-bg --variants transparent,light,dark

  # Specify sizes
  $ icons convert logo.png --sizes 32,64,128

  # Specify output directory
  $ icons convert logo.png --output ./public/icons

  # Generate SVG output
  $ icons convert logo.png --format svg

  # Generate both PNG and SVG
  $ icons convert logo.png --format png,svg

  # Generate favicon.ico
  $ icons convert logo.png --favicon

  # Full example
  $ icons convert logo.png \\
      --remove-bg \\
      --sizes 32,64,128,256 \\
      --variants transparent,light,dark \\
      --format png,svg \\
      --output ./public/icons \\
      --favicon
`)
  .action(async (input, options) => {
    try {
      await convert(input, options);
    } catch (error) {
      logger.error(error.message);
      process.exit(1);
    }
  });

program.parse();
