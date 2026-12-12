import * as THREE from 'three';

const VEST_TEXTURE_PATH = '/mascot-model/vest_recolored_v3.jpg';
const SHOE_TEXTURE_PATH = '/mascot-model/shoe_recolored_v3.jpg';

function computeSymmetricalPupilBounds(mesh) {
  const geom = mesh?.geometry;
  if (!geom) return null;
  if (geom.userData?.__eyePupilBounds !== undefined) {
    return geom.userData.__eyePupilBounds;
  }

  const posAttr = geom.attributes?.position;
  const colAttr = geom.attributes?.color;
  if (!posAttr || !colAttr) {
    geom.userData = { ...geom.userData, __eyePupilBounds: null };
    return null;
  }

  // 1. Collect white sclera bounds on left (x < 0) and right (x > 0)
  let lMinX = Infinity, lMaxX = -Infinity, lMinY = Infinity, lMaxY = -Infinity, lCount = 0;
  let rMinX = Infinity, rMaxX = -Infinity, rMinY = Infinity, rMaxY = -Infinity, rCount = 0;

  for (let i = 0; i < posAttr.count; i++) {
    const r = colAttr.getX(i);
    const g = colAttr.getY(i);
    const b = colAttr.getZ(i);
    const maxC = Math.max(r, g, b);
    const minC = Math.min(r, g, b);
    if (minC > 0.65 && maxC - minC < 0.22) {
      const x = posAttr.getX(i);
      const y = posAttr.getY(i);
      if (x < 0) {
        lMinX = Math.min(lMinX, x); lMaxX = Math.max(lMaxX, x);
        lMinY = Math.min(lMinY, y); lMaxY = Math.max(lMaxY, y);
        lCount++;
      } else {
        rMinX = Math.min(rMinX, x); rMaxX = Math.max(rMaxX, x);
        rMinY = Math.min(rMinY, y); rMaxY = Math.max(rMaxY, y);
        rCount++;
      }
    }
  }

  if (lCount < 10 || rCount < 10) {
    geom.userData = { ...geom.userData, __eyePupilBounds: null };
    return null;
  }

  const scleraW = Math.max(lMaxX - lMinX, rMaxX - rMinX);
  const scleraH = Math.max(lMaxY - lMinY, rMaxY - rMinY);
  const scleraCxL = (lMinX + lMaxX) * 0.5;
  const scleraCxR = (rMinX + rMaxX) * 0.5;
  const scleraCy = ((lMinY + lMaxY) * 0.5 + (rMinY + rMaxY) * 0.5) * 0.5;

  // 2. Find dark pupil vertices strictly inside the sclera boxes (excludes brows & mouth)
  let pSumAbsX = 0, pSumY = 0, pCount = 0;
  let pMinY = Infinity, pMaxY = -Infinity, pMinAbsX = Infinity, pMaxAbsX = -Infinity;

  for (let i = 0; i < posAttr.count; i++) {
    const r = colAttr.getX(i);
    const g = colAttr.getY(i);
    const b = colAttr.getZ(i);
    if (Math.max(r, g, b) < 0.25) {
      const x = posAttr.getX(i);
      const y = posAttr.getY(i);
      const nearScleraX = x < 0 ? Math.abs(x - scleraCxL) < scleraW * 0.42 : Math.abs(x - scleraCxR) < scleraW * 0.42;
      const nearScleraY = Math.abs(y - scleraCy) < scleraH * 0.42;
      if (nearScleraX && nearScleraY) {
        const ax = Math.abs(x);
        pSumAbsX += ax;
        pSumY += y;
        pMinAbsX = Math.min(pMinAbsX, ax);
        pMaxAbsX = Math.max(pMaxAbsX, ax);
        pMinY = Math.min(pMinY, y);
        pMaxY = Math.max(pMaxY, y);
        pCount++;
      }
    }
  }

  if (pCount < 4) {
    geom.userData = { ...geom.userData, __eyePupilBounds: null };
    return null;
  }

  const cx = pSumAbsX / pCount;
  const cy = pSumY / pCount;
  // Clean symmetrical vertical oval matching Ask Tabby reference (slightly smaller)
  const rx = Math.max((pMaxAbsX - pMinAbsX) * 0.44, scleraW * 0.17) * 0.82;
  const ry = Math.max((pMaxY - pMinY) * 0.48 * 0.82, rx * 1.48);

  const bounds = { cx, cy, rx, ry, scleraW, scleraH };
  geom.userData = { ...geom.userData, __eyePupilBounds: bounds };
  return bounds;
}

/**
 * Forces vertex-colored eye whites to pure white and pupils/brows/mouth to crisp black
 * without altering Tabby's pink skin color. When mesh is provided, renders symmetrical
 * smooth vertical-oval pupils matching Ask Tabby.
 */
export function applyCleanEyeShader(material, mesh = null) {
  if (!material || material.userData?.__cleanEyeShaderApplied) return;
  const pupilBounds = mesh ? computeSymmetricalPupilBounds(mesh) : null;
  material.userData = { ...material.userData, __cleanEyeShaderApplied: true };
  material.customProgramCacheKey = () => (pupilBounds ? 'tabby-clean-eyes-oval-v4' : 'tabby-clean-eyes-v3');
  material.onBeforeCompile = (shader) => {
    if (pupilBounds) {
      shader.uniforms.uPupilCenter = { value: new THREE.Vector2(pupilBounds.cx, pupilBounds.cy) };
      shader.uniforms.uPupilRadius = { value: new THREE.Vector2(pupilBounds.rx, pupilBounds.ry) };
      shader.uniforms.uEyeHalfBox = { value: new THREE.Vector2(pupilBounds.scleraW * 0.56, pupilBounds.scleraH * 0.52) };

      shader.vertexShader = `varying vec3 vEyeRestPos;\n` + shader.vertexShader.replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
        vEyeRestPos = position;`
      );

      shader.fragmentShader =
        `varying vec3 vEyeRestPos;\nuniform vec2 uPupilCenter;\nuniform vec2 uPupilRadius;\nuniform vec2 uEyeHalfBox;\n` +
        shader.fragmentShader.replace(
          '#include <color_fragment>',
          `#include <color_fragment>
          #if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
            float vcMax = max(vColor.r, max(vColor.g, vColor.b));
            float vcMin = min(vColor.r, min(vColor.g, vColor.b));
            float vcSat = vcMax - vcMin;
            if (vcSat < 0.22) {
              float dxBox = abs(abs(vEyeRestPos.x) - uPupilCenter.x);
              float dyBox = abs(vEyeRestPos.y - uPupilCenter.y);
              if (dxBox < uEyeHalfBox.x && dyBox < uEyeHalfBox.y) {
                vec2 ovalDelta = vec2(
                  (abs(vEyeRestPos.x) - uPupilCenter.x) / uPupilRadius.x,
                  (vEyeRestPos.y - uPupilCenter.y) / uPupilRadius.y
                );
                float ovalDist = length(ovalDelta);
                float pupilMask = smoothstep(0.94, 1.06, ovalDist);
                diffuseColor.rgb = mix(vec3(0.015, 0.015, 0.015), vec3(1.0, 1.0, 1.0), pupilMask);
              } else {
                float vcLum = (vcMin + vcMax) * 0.5;
                float eyeMask = smoothstep(0.12, 0.85, vcLum);
                diffuseColor.rgb = mix(vec3(0.015, 0.015, 0.015), vec3(1.0, 1.0, 1.0), eyeMask);
              }
            }
          #endif`
        );
      return;
    }

    shader.fragmentShader = shader.fragmentShader.replace(
      '#include <color_fragment>',
      `#include <color_fragment>
      #if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
        float vcMax = max(vColor.r, max(vColor.g, vColor.b));
        float vcMin = min(vColor.r, min(vColor.g, vColor.b));
        float vcSat = vcMax - vcMin;
        if (vcSat < 0.22) {
          float vcLum = (vcMin + vcMax) * 0.5;
          float eyeMask = smoothstep(0.12, 0.85, vcLum);
          diffuseColor.rgb = mix(vec3(0.015, 0.015, 0.015), vec3(1.0, 1.0, 1.0), eyeMask);
        }
      #endif`
    );
  };
  material.needsUpdate = true;
}

/**
 * Loads the Hero mascot vest and shoe textures and applies the exact
 * Section 1 (HeroMascot3D) material colors, roughness, and textures
 * across all section mascot GLBs.
 */
export function createMascotTextureLoader() {
  const textureLoader = new THREE.TextureLoader();
  let vestLoaded = false;
  let shoeLoaded = false;
  const pendingVestMaterials = new Set();
  const pendingShoeMaterials = new Set();

  const vestTexture = textureLoader.load(VEST_TEXTURE_PATH, () => {
    vestLoaded = true;
    vestTexture.needsUpdate = true;
    for (const mat of pendingVestMaterials) {
      mat.map = vestTexture;
      mat.needsUpdate = true;
    }
    pendingVestMaterials.clear();
  });
  vestTexture.colorSpace = THREE.SRGBColorSpace;
  vestTexture.flipY = false;

  const shoeTexture = textureLoader.load(SHOE_TEXTURE_PATH, () => {
    shoeLoaded = true;
    shoeTexture.needsUpdate = true;
    for (const mat of pendingShoeMaterials) {
      mat.map = shoeTexture;
      mat.needsUpdate = true;
    }
    pendingShoeMaterials.clear();
  });
  shoeTexture.colorSpace = THREE.SRGBColorSpace;
  shoeTexture.flipY = false;

  return {
    vestTexture,
    shoeTexture,
    applyToModel(model) {
      if (!model) return;
      model.traverse((object) => {
        if (!object.isMesh || !object.material) return;
        const materials = Array.isArray(object.material) ? object.material : [object.material];

        for (const material of materials) {
          if (
            material.name.startsWith('Milky_Pink_Outer_Coating') ||
            material.name.includes('Outer_Coating') ||
            object.name.includes('Outer_Shell') ||
            object.name.includes('Pink_Resin') ||
            object.name.includes('Tabby_Coating')
          ) {
            material.color.setRGB(0.9568627450980393, 0.49411764705882355, 0.6823529411764706);
            material.depthWrite = false;
            material.transparent = true;
            material.opacity = Math.min(material.opacity ?? 1, 0.25);
            material.side = THREE.FrontSide;
            object.renderOrder = 1;
          } else if (
            material.name === 'Original_Character_Colours' ||
            material.name === 'Soft_Pink_Inner_Core'
          ) {
            material.color.setRGB(0.9568627450980393, 0.49411764705882355, 0.6823529411764706);
            if (material.name === 'Original_Character_Colours') {
              applyCleanEyeShader(material, object);
            }
          } else if (material.name === 'tripo_mat_21a432b4') {
            material.color.setRGB(0.596078431372549, 0.38823529411764707, 0.7725490196078432);
          } else if (
            material.name === 'tripo_mat_932834f6' ||
            object.name === 'Vest' ||
            object.name.includes('932834f6')
          ) {
            if (vestLoaded) {
              material.map = vestTexture;
            } else {
              pendingVestMaterials.add(material);
            }
            material.roughness = 0.18;
            material.metalness = 0.0;
          } else if (
            material.name === 'tripo_mat_b4fdfe0f' ||
            object.name === 'Shorts' ||
            object.name.includes('b4fdfe0f')
          ) {
            material.color.set('#FDCB02');
            material.roughness = 0.20;
            material.metalness = 0.0;
          } else if (
            material.name === 'tripo_mat_3fc78d8b' ||
            object.name.includes('Shoe') ||
            object.name.includes('3fc78d8b')
          ) {
            if (shoeLoaded) {
              material.map = shoeTexture;
            } else {
              pendingShoeMaterials.add(material);
            }
            material.roughness = 0.12;
            material.metalness = 0.0;
          }
          material.needsUpdate = true;
        }
      });
    },
    dispose() {
      pendingVestMaterials.clear();
      pendingShoeMaterials.clear();
      vestTexture.dispose();
      shoeTexture.dispose();
    },
  };
}
