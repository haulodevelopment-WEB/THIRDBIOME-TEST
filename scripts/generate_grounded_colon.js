import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import sharp from 'sharp';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function createGroundedColon() {
  const originalPath = path.join(__dirname, '..', 'src', 'assets', 'images', 'colon-section-art-clean.original.webp');
  const targetPath = path.join(__dirname, '..', 'src', 'assets', 'images', 'colon-section-art-clean.webp');

  const origMeta = await sharp(originalPath).metadata();
  const W = origMeta.width;       // 1568
  const origH = origMeta.height;  // 1003
  const newH = 1120;              // Exact 7:5 (1.40) ratio with 129px floor space below contact point

  console.log(`Processing colon original: ${W}x${origH} -> Grounded Canvas: ${W}x${newH}`);

  // Ground contact line where descending tube touches the glass floor:
  const groundY = 991;

  // 1. Build Soft Glass Contact Shadow & Specular Gloss SVG Layer
  const shadowSvg = `
  <svg width="${W}" height="${newH}" viewBox="0 0 ${W} ${newH}" xmlns="http://www.w3.org/2000/svg">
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

    <!-- Broad soft ambient floor haze across the whole base -->
    <ellipse cx="850" cy="${groundY + 10}" rx="520" ry="24" fill="rgba(125, 80, 115, 0.025)" filter="url(#blurHaze)" />

    <!-- Soft ambient occlusion under the large right colon loupe -->
    <ellipse cx="1120" cy="${groundY + 8}" rx="230" ry="18" fill="rgba(125, 80, 115, 0.035)" filter="url(#blurHaze)" />
    <ellipse cx="1120" cy="${groundY + 5}" rx="150" ry="11" fill="rgba(105, 65, 95, 0.05)" filter="url(#blurWide)" />

    <!-- Soft ambient occlusion under middle colon curve -->
    <ellipse cx="550" cy="${groundY + 8}" rx="150" ry="15" fill="rgba(125, 80, 115, 0.03)" filter="url(#blurHaze)" />

    <!-- PRIMARY GROUND CONTACT: Descending colon tube (cx=715, ground line y=991) -->
    <!-- Soft outer haze -->
    <ellipse cx="715" cy="${groundY + 6}" rx="180" ry="16" fill="rgba(125, 80, 115, 0.035)" filter="url(#blurHaze)" />
    <!-- Wide ambient diffusion -->
    <ellipse cx="715" cy="${groundY + 4}" rx="125" ry="11" fill="rgba(105, 65, 95, 0.07)" filter="url(#blurWide)" />
    <!-- Mid penumbra -->
    <ellipse cx="715" cy="${groundY + 2}" rx="85" ry="6.5" fill="rgba(90, 50, 80, 0.12)" filter="url(#blurMid)" />
    <!-- Delicate contact core -->
    <ellipse cx="715" cy="${groundY}" rx="55" ry="3.0" fill="rgba(75, 40, 70, 0.19)" filter="url(#blurCore)" />
    <!-- Specular highlight on glass surface -->
    <ellipse cx="715" cy="${groundY}" rx="65" ry="1.8" fill="rgba(255, 255, 255, 0.22)" filter="url(#blurCore)" />
  </svg>
  `;

  const shadowBuffer = await sharp(Buffer.from(shadowSvg)).png().toBuffer();

  // 2. Build Inverted Mirror Reflection for Descending Colon Tube
  // Extract bottom 110px of the tube (x=650..780, y=880..991)
  const tubeRegion = { left: 650, top: 880, width: 130, height: 111 };
  const tubeRaw = await sharp(originalPath)
    .extract(tubeRegion)
    .flip() // vertical flip
    .blur(1.8) // smooth optical glass reflection
    .raw()
    .toBuffer({ resolveWithObject: true });

  const tubeData = tubeRaw.data;
  const tW = tubeRaw.info.width;
  const tH = tubeRaw.info.height;

  for (let y = 0; y < tH; y++) {
    const factor = Math.pow(Math.max(0, 1 - (y / tH)), 1.35) * 0.40;
    for (let x = 0; x < tW; x++) {
      const idx = (y * tW + x) * 4;
      tubeData[idx + 3] = Math.round(tubeData[idx + 3] * factor);
    }
  }

  const tubeReflPng = await sharp(tubeData, {
    raw: { width: tW, height: tH, channels: 4 }
  }).png().toBuffer();

  // 3. Composite onto a transparent 1568x1120 canvas
  const finalImage = await sharp({
    create: {
      width: W,
      height: newH,
      channels: 4,
      background: { r: 0, g: 0, b: 0, alpha: 0 }
    }
  })
    .composite([
      // Tube reflection directly below groundY
      {
        input: tubeReflPng,
        left: tubeRegion.left,
        top: groundY,
        blend: 'over'
      },
      // Soft Glass Contact Shadows
      {
        input: shadowBuffer,
        left: 0,
        top: 0,
        blend: 'over'
      },
      // Original Illustration at top: 0, left: 0
      {
        input: originalPath,
        left: 0,
        top: 0,
        blend: 'over'
      }
    ])
    .webp({ quality: 95, effort: 6 })
    .toFile(targetPath);

  console.log('Successfully created grounded colon-section-art-clean webp:', finalImage);

  // Preview crop of ground area
  const previewCrop = path.join(__dirname, '..', 'scratch_preview_colon.png');
  await sharp(targetPath)
    .extract({ left: 500, top: 880, width: 600, height: 240 })
    .png()
    .toFile(previewCrop);
  console.log('Saved preview crop to:', previewCrop);
}

createGroundedColon().catch(err => {
  console.error('Error generating grounded colon image:', err);
  process.exit(1);
});
