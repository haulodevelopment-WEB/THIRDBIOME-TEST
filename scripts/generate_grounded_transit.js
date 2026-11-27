import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import sharp from 'sharp';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function createGroundedTransit() {
  const originalPath = path.join(__dirname, '..', 'src', 'assets', 'images', 'intestinal-transit.original.webp');
  const targetPath = path.join(__dirname, '..', 'src', 'assets', 'images', 'intestinal-transit.webp');

  const origMeta = await sharp(originalPath).metadata();
  const W = origMeta.width;       // 1536
  const origH = origMeta.height;  // 1024
  const newH = 1152;              // Perfect 4:3 aspect ratio (1536 / 1152 = 1.3333) with 128px ground space

  console.log(`Processing transit original: ${W}x${origH} -> Grounded Canvas: ${W}x${newH}`);

  // 1. Soft Glass Contact Shadow & Specular Gloss SVG Layer
  // Matches the sleek white-glass grounding aesthetic from microbiome-molecule-grounded.webp
  const groundY = 1023; // ground contact line where bottom loops touch the glass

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

    <!-- Broad soft ambient ground haze under the intestinal tract -->
    <ellipse cx="780" cy="${groundY + 12}" rx="560" ry="24" fill="rgba(125, 80, 115, 0.03)" filter="url(#blurHaze)" />

    <!-- LOOP 1: Left bottom intestinal bend (cx=450, ground line y=1023) -->
    <!-- Soft outer haze -->
    <ellipse cx="450" cy="${groundY + 6}" rx="230" ry="18" fill="rgba(125, 80, 115, 0.035)" filter="url(#blurHaze)" />
    <!-- Wide ambient diffusion -->
    <ellipse cx="450" cy="${groundY + 4}" rx="170" ry="12" fill="rgba(105, 65, 95, 0.07)" filter="url(#blurWide)" />
    <!-- Mid penumbra -->
    <ellipse cx="450" cy="${groundY + 2}" rx="125" ry="7" fill="rgba(90, 50, 80, 0.12)" filter="url(#blurMid)" />
    <!-- Delicate contact core -->
    <ellipse cx="450" cy="${groundY}" rx="90" ry="3.5" fill="rgba(75, 40, 70, 0.18)" filter="url(#blurCore)" />
    <!-- Specular highlight on glass surface -->
    <ellipse cx="450" cy="${groundY}" rx="100" ry="2" fill="rgba(255, 255, 255, 0.22)" filter="url(#blurCore)" />

    <!-- LOOP 2: Middle bottom intestinal bend (cx=655, ground line y=1023) -->
    <!-- Soft outer haze -->
    <ellipse cx="655" cy="${groundY + 6}" rx="150" ry="16" fill="rgba(125, 80, 115, 0.035)" filter="url(#blurHaze)" />
    <!-- Wide ambient diffusion -->
    <ellipse cx="655" cy="${groundY + 4}" rx="110" ry="11" fill="rgba(105, 65, 95, 0.07)" filter="url(#blurWide)" />
    <!-- Mid penumbra -->
    <ellipse cx="655" cy="${groundY + 2}" rx="75" ry="6" fill="rgba(90, 50, 80, 0.12)" filter="url(#blurMid)" />
    <!-- Delicate contact core -->
    <ellipse cx="655" cy="${groundY}" rx="50" ry="3.0" fill="rgba(75, 40, 70, 0.18)" filter="url(#blurCore)" />
    <!-- Specular highlight on glass surface -->
    <ellipse cx="655" cy="${groundY}" rx="60" ry="1.8" fill="rgba(255, 255, 255, 0.22)" filter="url(#blurCore)" />

    <!-- LOOP 3: Right-center loop (cx=1060, hovers ~34px above ground) -->
    <!-- Soft outer haze -->
    <ellipse cx="1060" cy="${groundY + 8}" rx="170" ry="20" fill="rgba(125, 80, 115, 0.03)" filter="url(#blurHaze)" />
    <!-- Wide diffusion -->
    <ellipse cx="1060" cy="${groundY + 5}" rx="120" ry="14" fill="rgba(105, 65, 95, 0.06)" filter="url(#blurWide)" />
    <!-- Mid penumbra -->
    <ellipse cx="1060" cy="${groundY + 3}" rx="80" ry="8" fill="rgba(90, 50, 80, 0.10)" filter="url(#blurMid)" />

    <!-- LOOP 4: Right loop (cx=1200, hovers ~51px above ground) -->
    <!-- Soft outer haze -->
    <ellipse cx="1200" cy="${groundY + 8}" rx="130" ry="18" fill="rgba(125, 80, 115, 0.025)" filter="url(#blurHaze)" />
    <!-- Wide diffusion -->
    <ellipse cx="1200" cy="${groundY + 5}" rx="90" ry="12" fill="rgba(105, 65, 95, 0.05)" filter="url(#blurWide)" />
    <!-- Mid penumbra -->
    <ellipse cx="1200" cy="${groundY + 3}" rx="55" ry="7" fill="rgba(90, 50, 80, 0.08)" filter="url(#blurMid)" />
  </svg>
  `;

  const shadowBuffer = await sharp(Buffer.from(shadowSvg)).png().toBuffer();

  // 2. Inverted Reflection for Loop 1 (x=330..570, y=924..1024)
  const l1Region = { left: 330, top: 924, width: 240, height: 100 };
  const l1Raw = await sharp(originalPath)
    .extract(l1Region)
    .flip()
    .blur(1.8)
    .raw()
    .toBuffer({ resolveWithObject: true });

  const l1Data = l1Raw.data;
  const l1W = l1Raw.info.width;
  const l1H = l1Raw.info.height;
  for (let y = 0; y < l1H; y++) {
    const factor = Math.pow(Math.max(0, 1 - (y / l1H)), 1.35) * 0.38;
    for (let x = 0; x < l1W; x++) {
      const idx = (y * l1W + x) * 4;
      l1Data[idx + 3] = Math.round(l1Data[idx + 3] * factor);
    }
  }
  const l1Png = await sharp(l1Data, { raw: { width: l1W, height: l1H, channels: 4 } }).png().toBuffer();

  // 3. Inverted Reflection for Loop 2 (x=600..730, y=924..1024)
  const l2Region = { left: 600, top: 924, width: 130, height: 100 };
  const l2Raw = await sharp(originalPath)
    .extract(l2Region)
    .flip()
    .blur(1.8)
    .raw()
    .toBuffer({ resolveWithObject: true });

  const l2Data = l2Raw.data;
  const l2W = l2Raw.info.width;
  const l2H = l2Raw.info.height;
  for (let y = 0; y < l2H; y++) {
    const factor = Math.pow(Math.max(0, 1 - (y / l2H)), 1.35) * 0.36;
    for (let x = 0; x < l2W; x++) {
      const idx = (y * l2W + x) * 4;
      l2Data[idx + 3] = Math.round(l2Data[idx + 3] * factor);
    }
  }
  const l2Png = await sharp(l2Data, { raw: { width: l2W, height: l2H, channels: 4 } }).png().toBuffer();

  // 4. Inverted Reflection for Loop 3 (x=980..1140, y=900..989)
  const l3Region = { left: 980, top: 900, width: 160, height: 89 };
  const l3Raw = await sharp(originalPath)
    .extract(l3Region)
    .flip()
    .blur(3.5)
    .raw()
    .toBuffer({ resolveWithObject: true });

  const l3Data = l3Raw.data;
  const l3W = l3Raw.info.width;
  const l3H = l3Raw.info.height;
  for (let y = 0; y < l3H; y++) {
    const factor = Math.pow(Math.max(0, 1 - (y / l3H)), 1.35) * 0.22;
    for (let x = 0; x < l3W; x++) {
      const idx = (y * l3W + x) * 4;
      l3Data[idx + 3] = Math.round(l3Data[idx + 3] * factor);
    }
  }
  const l3Png = await sharp(l3Data, { raw: { width: l3W, height: l3H, channels: 4 } }).png().toBuffer();

  // 5. Inverted Reflection for Loop 4 (x=1140..1260, y=900..972)
  const l4Region = { left: 1140, top: 900, width: 120, height: 72 };
  const l4Raw = await sharp(originalPath)
    .extract(l4Region)
    .flip()
    .blur(4.0)
    .raw()
    .toBuffer({ resolveWithObject: true });

  const l4Data = l4Raw.data;
  const l4W = l4Raw.info.width;
  const l4H = l4Raw.info.height;
  for (let y = 0; y < l4H; y++) {
    const factor = Math.pow(Math.max(0, 1 - (y / l4H)), 1.35) * 0.18;
    for (let x = 0; x < l4W; x++) {
      const idx = (y * l4W + x) * 4;
      l4Data[idx + 3] = Math.round(l4Data[idx + 3] * factor);
    }
  }
  const l4Png = await sharp(l4Data, { raw: { width: l4W, height: l4H, channels: 4 } }).png().toBuffer();

  // 6. Composite onto transparent 1536x1152 canvas
  const finalImage = await sharp({
    create: {
      width: W,
      height: newH,
      channels: 4,
      background: { r: 0, g: 0, b: 0, alpha: 0 }
    }
  })
    .composite([
      // Reflections
      { input: l1Png, left: l1Region.left, top: groundY, blend: 'over' },
      { input: l2Png, left: l2Region.left, top: groundY, blend: 'over' },
      { input: l3Png, left: l3Region.left, top: groundY + (groundY - 989), blend: 'over' },
      { input: l4Png, left: l4Region.left, top: groundY + (groundY - 972), blend: 'over' },
      // Soft Glass Contact Shadows
      { input: shadowBuffer, left: 0, top: 0, blend: 'over' },
      // Original Illustration at top: 0, left: 0
      { input: originalPath, left: 0, top: 0, blend: 'over' }
    ])
    .webp({ quality: 95, effort: 6 })
    .toFile(targetPath);

  console.log('Successfully created grounded intestinal-transit webp:', finalImage);

  // Preview crop of ground area
  const previewCrop = path.join(__dirname, '..', 'scratch_preview_transit.png');
  await sharp(targetPath)
    .extract({ left: 300, top: 900, width: 950, height: 250 })
    .png()
    .toFile(previewCrop);
  console.log('Saved preview crop to:', previewCrop);
}

createGroundedTransit().catch(err => {
  console.error('Error generating grounded transit image:', err);
  process.exit(1);
});
