# Icons CLI

A Node.js CLI tool that converts images into web-ready icons with support for resizing, background removal, square cropping, and light/dark mode variants.

## Installation

```bash
npm install
npm link
```

## Usage

```bash
icons convert <input> [options]
```

### Options

| Option | Description |
|--------|-------------|
| `-o, --output <dir>` | Output directory (default: `./icons`) |
| `-s, --sizes <sizes>` | Comma-separated sizes to generate (default: `16,32,48,64,128,192,256,512`) |
| `-v, --variants <variants>` | Comma-separated variants: `transparent`, `light`, `dark` (default: `transparent`) |
| `--format <formats>` | Comma-separated output formats: `png`, `svg` (default: `png`) |
| `-r, --remove-bg` | Remove background using AI before processing |
| `-f, --favicon` | Generate favicon.ico (and favicon.svg if SVG format is enabled) |

### Supported Input Formats

- PNG
- JPG / JPEG
- WebP
- SVG

### Output Formats

- **PNG** - Raster images with transparency support
- **SVG** - Scalable vector graphics (embeds processed image as base64)

## Examples

### Basic Usage

Generate all default sizes with transparent background:

```bash
icons convert logo.png
```

### Remove Background

Use AI-powered background removal before generating icons:

```bash
icons convert logo.png --remove-bg
```

### Generate Variants

Create light and dark mode versions:

```bash
icons convert logo.png --remove-bg --variants light,dark
```

Generate all three variants (transparent, light, dark):

```bash
icons convert logo.png --remove-bg --variants transparent,light,dark
```

### Custom Sizes

Specify which sizes to generate:

```bash
icons convert logo.png --sizes 32,64,128
```

### Output Formats

Generate SVG files:

```bash
icons convert logo.png --format svg
```

Generate both PNG and SVG:

```bash
icons convert logo.png --format png,svg
```

### Favicon Generation

Generate favicon.ico:

```bash
icons convert logo.png --favicon
```

Generate both favicon.ico and favicon.svg:

```bash
icons convert logo.png --format svg --favicon
```

### Full Example

```bash
icons convert logo.png \
  --remove-bg \
  --sizes 32,64,128,256 \
  --variants transparent,light,dark \
  --format png,svg \
  --output ./public/icons \
  --favicon
```

## Output Structure

```
./public/icons/
├── logo-transparent-32.png
├── logo-transparent-32.svg
├── logo-transparent-64.png
├── logo-transparent-64.svg
├── logo-light-32.png
├── logo-light-32.svg
├── logo-light-64.png
├── logo-light-64.svg
├── logo-dark-32.png
├── logo-dark-32.svg
├── logo-dark-64.png
├── logo-dark-64.svg
├── favicon.ico
└── favicon.svg
```

## Features

### Automatic Whitespace Trimming

The tool automatically trims whitespace and transparent areas around your logo before processing, ensuring the logo fills the icon properly.

### 80% Canvas Fill

Logos are resized to fill 80% of the icon canvas, with 10% padding on each side. This ensures consistent spacing across all icon sizes.

### White Pixel Removal

When generating transparent variants, white and near-white pixels are automatically made transparent. This is useful for logos with white backgrounds that weren't fully removed.

### High-Quality Resizing

Uses Lanczos3 resampling algorithm with sharpening for crisp, high-quality icons at all sizes.

### AI Background Removal

The `--remove-bg` flag uses a local AI model (ONNX-based) to remove backgrounds. The model runs entirely offline after initial download.

## Dependencies

- **sharp** - High-performance image processing
- **@imgly/background-removal-node** - Local AI background removal
- **commander** - CLI argument parsing
- **png-to-ico** - ICO file generation

## License

MIT
