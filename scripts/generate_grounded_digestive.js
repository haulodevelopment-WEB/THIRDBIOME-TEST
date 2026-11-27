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

  // 1. Soft Glass Contact Shadow & Specular Gloss SVG Layer
  // Replaces harsh dark floating blob with realistic white-glass ground occlusion
  const shadowSvg = `
  <svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <filter id="blurCore" x="-50%" y="-50%" width="200%" height="200%">
        <feGaussianBlur in="SourceGraphic" stdDeviation="2.5" />
      </filter>
      <filter id="blurMid" x="-50%" y="-50%" width="200%" height="200%">
        <feGaussianBlur in="SourceGraphic" stdDeviation="9" />
      </filter>
      <filter id="blurWide" x="-50%" y="-50%" width="200%" height="200%">
        <feGaussianBlur in="SourceGraphic" stdDeviation="20" />
      </filter>
      <filter id="blurHaze" x="-50%" y="-50%" width="200%" height="200%">
        <feGaussianBlur in="SourceGraphic" stdDeviation="35" />
      </filter>
    </defs>

    <!-- STOMACH BULB GLASS GROUND CONTACT (Base touches glass at y=1109, x=585) -->
    <!-- Subtle soft outer ground haze -->
    <ellipse cx="585" cy="1114" rx="290" ry="18" fill="rgba(125, 80, 115, 0.04)" filter="url(#blurHaze)" />
    <!-- Wide ambient diffusion -->
    <ellipse cx="585" cy="1112" rx="210" ry="12" fill="rgba(105, 65, 95, 0.08)" filter="url(#blurWide)" />
    <!-- Mid ambient penumbra -->
    <ellipse cx="585" cy="1111" rx="150" ry="7" fill="rgba(90, 50, 80, 0.13)" filter="url(#blurMid)" />
    <!-- Ultra-thin soft contact occlusion line (not a dark floating blob) -->
    <ellipse cx="585" cy="1110" rx="105" ry="3.5" fill="rgba(75, 40, 70, 0.19)" filter="url(#blurCore)" />

    <!-- Specular highlight on glass table directly under bulb contact -->
    <ellipse cx="585" cy="1110" rx="120" ry="2" fill="rgba(255, 255, 255, 0.22)" filter="url(#blurCore)" />

    <!-- DUODENUM TUBE LOOP CONTACT (Base touches glass at y=1255, x=360) -->
    <!-- Soft outer haze -->
    <ellipse cx="360" cy="1260" rx="180" ry="15" fill="rgba(125, 80, 115, 0.03)" filter="url(#blurHaze)" />
    <!-- Wide diffusion -->
    <ellipse cx="360" cy="1258" rx="130" ry="9" fill="rgba(105, 65, 95, 0.07)" filter="url(#blurWide)" />
    <!-- Mid penumbra -->
    <ellipse cx="360" cy="1257" rx="85" ry="5.5" fill="rgba(90, 50, 80, 0.12)" filter="url(#blurMid)" />
    <!-- Delicate contact core -->
    <ellipse cx="360" cy="1256" rx="60" ry="3" fill="rgba(75, 40, 70, 0.17)" filter="url(#blurCore)" />
  </svg>
  `;

  const shadowBuffer = await sharp(Buffer.from(shadowSvg)).png().toBuffer();

  // 2. Build Inverted Reflection for Stomach Bulb
  // Extract 150px of stomach bulb (y=960..1109, x=420..800)
  const bulbReflRegion = { left: 420, top: 960, width: 380, height: 149 };
  const bulbReflRaw = await sharp(originalPath)
    .extract(bulbReflRegion)
    .flip() // vertical mirror flip
    .blur(1.8) // silky optical reflection
    .raw()
    .toBuffer({ resolveWithObject: true });

  // Apply smooth glassy fade-out curve (like polished glass reflection)
  const bulbData = bulbReflRaw.data;
  const bW = bulbReflRaw.info.width;
  const bH = bulbReflRaw.info.height;

  for (let y = 0; y < bH; y++) {
    // Natural exponential fade from top contact line downward
    const progress = y / bH;
    const factor = Math.pow(Math.max(0, 1 - progress), 1.35) * 0.40;
    for (let x = 0; x < bW; x++) {
      const idx = (y * bW + x) * 4;
      bulbData[idx + 3] = Math.round(bulbData[idx + 3] * factor);
    }
  }

  const bulbReflPng = await sharp(bulbData, {
    raw: { width: bW, height: bH, channels: 4 }
  }).png().toBuffer();

  // 3. Build Inverted Reflection for Duodenum Tube Loop
  // Extract 95px of tube loop (y=1160..1255, x=260..460)
  const tubeReflRegion = { left: 260, top: 1160, width: 200, height: 95 };
  const tubeReflRaw = await sharp(originalPath)
    .extract(tubeReflRegion)
    .flip()
    .blur(1.8)
    .raw()
    .toBuffer({ resolveWithObject: true });

  const tubeData = tubeReflRaw.data;
  const tW = tubeReflRaw.info.width;
  const tH = tubeReflRaw.info.height;

  for (let y = 0; y < tH; y++) {
    const progress = y / tH;
    const factor = Math.pow(Math.max(0, 1 - progress), 1.35) * 0.34;
    for (let x = 0; x < tW; x++) {
      const idx = (y * tW + x) * 4;
      tubeData[idx + 3] = Math.round(tubeData[idx + 3] * factor);
    }
  }

  const tubeReflPng = await sharp(tubeData, {
    raw: { width: tW, height: tH, channels: 4 }
  }).png().toBuffer();

  // 4. Composite onto a transparent 1122x1402 canvas
  // Layer order:
  // Base Canvas -> Glass Reflections -> Soft Contact Shadows -> Original Stomach Artwork
  const finalImage = await sharp({
    create: {
      width: W,
      height: H,
      channels: 4,
      background: { r: 0, g: 0, b: 0, alpha: 0 }
    }
  })
    .composite([
      // Stomach reflection placed directly below y=1109
      {
        input: bulbReflPng,
        left: bulbReflRegion.left,
        top: 1109,
        blend: 'over'
      },
      // Tube reflection placed directly below y=1255
      {
        input: tubeReflPng,
        left: tubeReflRegion.left,
        top: 1255,
        blend: 'over'
      },
      // Soft glassy shadows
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

  // Save preview crop of the shadow & reflection area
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
