import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import sharp from 'sharp';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function createGroundedDigestive() {
  const originalPath = path.join(__dirname, '..', 'src', 'assets', 'images', 'digestive-journey.original.webp');
  const targetPath = path.join(__dirname, '..', 'src', 'assets', 'images', 'digestive-journey.webp');

  const origMeta = await sharp(originalPath).metadata();
  const W = origMeta.width;   // 1122
  const H = origMeta.height;  // 1402

  console.log(`Processing original: ${W}x${H}`);

  // 1. Build Ground Contact Shadow Layer via SVG
  // Colors and opacities calibrated to match microbiome-molecule-grounded.webp
  const shadowSvg = `
  <svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <filter id="blurCore" x="-50%" y="-50%" width="200%" height="200%">
        <feGaussianBlur in="SourceGraphic" stdDeviation="5" />
      </filter>
      <filter id="blurMid" x="-50%" y="-50%" width="200%" height="200%">
        <feGaussianBlur in="SourceGraphic" stdDeviation="12" />
      </filter>
      <filter id="blurWide" x="-50%" y="-50%" width="200%" height="200%">
        <feGaussianBlur in="SourceGraphic" stdDeviation="24" />
      </filter>
      <filter id="blurHaze" x="-50%" y="-50%" width="200%" height="200%">
        <feGaussianBlur in="SourceGraphic" stdDeviation="38" />
      </filter>
    </defs>

    <!-- STOMACH BULB SHADOW (Base contact at x=585, y=1110) -->
    <!-- Soft outer ground haze -->
    <ellipse cx="585" cy="1120" rx="340" ry="34" fill="rgba(105, 55, 90, 0.08)" filter="url(#blurHaze)" />
    <!-- Wide ambient diffusion -->
    <ellipse cx="585" cy="1116" rx="265" ry="26" fill="rgba(85, 45, 75, 0.16)" filter="url(#blurWide)" />
    <!-- Mid ambient penumbra -->
    <ellipse cx="585" cy="1114" rx="195" ry="18" fill="rgba(65, 30, 55, 0.28)" filter="url(#blurMid)" />
    <!-- Tight dark contact core -->
    <ellipse cx="585" cy="1112" rx="135" ry="11" fill="rgba(40, 18, 35, 0.52)" filter="url(#blurCore)" />

    <!-- DUODENUM TUBE LOOP SHADOW (Base contact at x=360, y=1256) -->
    <!-- Wide diffusion -->
    <ellipse cx="360" cy="1264" rx="170" ry="22" fill="rgba(85, 45, 75, 0.11)" filter="url(#blurWide)" />
    <!-- Mid ambient -->
    <ellipse cx="360" cy="1261" rx="120" ry="15" fill="rgba(65, 30, 55, 0.22)" filter="url(#blurMid)" />
    <!-- Tight contact core -->
    <ellipse cx="360" cy="1258" rx="80" ry="9" fill="rgba(40, 18, 35, 0.42)" filter="url(#blurCore)" />
  </svg>
  `;

  const shadowBuffer = await sharp(Buffer.from(shadowSvg)).png().toBuffer();

  // 2. Build Inverted Reflection for Stomach Bulb
  // Extract bottom 55px of stomach bulb (y=1055..1110, x=440..760)
  const bulbReflRegion = { left: 440, top: 1055, width: 320, height: 55 };
  const bulbReflRaw = await sharp(originalPath)
    .extract(bulbReflRegion)
    .flip() // vertical flip
    .blur(3.5)
    .raw()
    .toBuffer({ resolveWithObject: true });

  // Apply linear fade-out to the reflection (from 0.35 opacity at top to 0 at bottom)
  const bulbData = bulbReflRaw.data;
  const bW = bulbReflRaw.info.width;
  const bH = bulbReflRaw.info.height;

  for (let y = 0; y < bH; y++) {
    const factor = Math.max(0, 1 - (y / bH)) * 0.36;
    for (let x = 0; x < bW; x++) {
      const idx = (y * bW + x) * 4;
      bulbData[idx + 3] = Math.round(bulbData[idx + 3] * factor);
    }
  }

  const bulbReflPng = await sharp(bulbData, {
    raw: { width: bW, height: bH, channels: 4 }
  }).png().toBuffer();

  // 3. Build Inverted Reflection for Duodenum Tube Loop
  // Extract bottom 40px of tube loop (y=1215..1255, x=290..430)
  const tubeReflRegion = { left: 290, top: 1215, width: 140, height: 40 };
  const tubeReflRaw = await sharp(originalPath)
    .extract(tubeReflRegion)
    .flip()
    .blur(3.0)
    .raw()
    .toBuffer({ resolveWithObject: true });

  const tubeData = tubeReflRaw.data;
  const tW = tubeReflRaw.info.width;
  const tH = tubeReflRaw.info.height;

  for (let y = 0; y < tH; y++) {
    const factor = Math.max(0, 1 - (y / tH)) * 0.30;
    for (let x = 0; x < tW; x++) {
      const idx = (y * tW + x) * 4;
      tubeData[idx + 3] = Math.round(tubeData[idx + 3] * factor);
    }
  }

  const tubeReflPng = await sharp(tubeData, {
    raw: { width: tW, height: tH, channels: 4 }
  }).png().toBuffer();

  // 4. Composite everything together onto a blank 1122x1402 transparent canvas
  // Layer order:
  // Base -> Reflections -> Shadows -> Original Illustration
  const finalImage = await sharp({
    create: {
      width: W,
      height: H,
      channels: 4,
      background: { r: 0, g: 0, b: 0, alpha: 0 }
    }
  })
    .composite([
      // Stomach reflection placed directly below y=1110
      {
        input: bulbReflPng,
        left: bulbReflRegion.left,
        top: 1110,
        blend: 'over'
      },
      // Tube reflection placed directly below y=1255
      {
        input: tubeReflPng,
        left: tubeReflRegion.left,
        top: 1255,
        blend: 'over'
      },
      // Shadows
      {
        input: shadowBuffer,
        left: 0,
        top: 0,
        blend: 'over'
      },
      // Original stomach illustration on top
      {
        input: originalPath,
        left: 0,
        top: 0,
        blend: 'over'
      }
    ])
    .webp({ quality: 95, effort: 6 })
    .toFile(targetPath);

  console.log('Successfully created grounded digestive journey webp:', finalImage);

  // Also save a preview crop of the shadow/reflection area for quick visual check
  const previewCrop = path.join(__dirname, '..', 'scratch_preview_grounded.png');
  await sharp(targetPath)
    .extract({ left: 200, top: 1000, width: 750, height: 350 })
    .png()
    .toFile(previewCrop);
  console.log('Saved preview crop to:', previewCrop);
}

createGroundedDigestive().catch(err => {
  console.error('Error generating grounded image:', err);
  process.exit(1);
});
