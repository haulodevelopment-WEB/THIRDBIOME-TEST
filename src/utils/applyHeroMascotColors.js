import * as THREE from 'three';
import { isMobileViewport } from './perfConfig.js';

const VEST_TEXTURE_PATH = '/mascot-model/vest_recolored_v3.jpg';
const SHOE_TEXTURE_PATH = '/mascot-model/shoe_recolored_v3.jpg';

/**
 * Loads the Hero mascot vest and shoe textures and applies the exact
 * Section 1 (HeroMascot3D) material colors, roughness, and textures
 * across all section mascot GLBs.
 */
export function createMascotTextureLoader() {
  const textureLoader = new THREE.TextureLoader();

  const vestTexture = textureLoader.load(VEST_TEXTURE_PATH);
  vestTexture.colorSpace = THREE.SRGBColorSpace;
  vestTexture.flipY = false;

  const shoeTexture = textureLoader.load(SHOE_TEXTURE_PATH);
  shoeTexture.colorSpace = THREE.SRGBColorSpace;
  shoeTexture.flipY = false;

  return {
    vestTexture,
    shoeTexture,
    applyToModel(model) {
      if (!model) return;
      const mobile = isMobileViewport();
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
            material.side = THREE.FrontSide;
            object.renderOrder = 1;
          } else if (
            material.name === 'Original_Character_Colours' ||
            material.name === 'Soft_Pink_Inner_Core'
          ) {
            material.color.setRGB(0.9568627450980393, 0.49411764705882355, 0.6823529411764706);
          } else if (material.name === 'tripo_mat_21a432b4') {
            material.color.setRGB(0.596078431372549, 0.38823529411764707, 0.7725490196078432);
          } else if (
            material.name === 'tripo_mat_932834f6' ||
            object.name === 'Vest' ||
            object.name.includes('932834f6')
          ) {
            material.map = vestTexture;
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
            material.map = shoeTexture;
            material.roughness = 0.12;
            material.metalness = 0.0;
          }
          if (mobile) {
            if ('clearcoat' in material) material.clearcoat = 0;
            if ('clearcoatNormalMap' in material && material.clearcoatNormalMap) material.clearcoatNormalMap = null;
            if ('normalMap' in material && material.normalMap) material.normalMap = null;
            if ('roughnessMap' in material && material.roughnessMap) material.roughnessMap = null;
          }
          material.needsUpdate = true;
        }
      });
    },
    dispose() {
      vestTexture.dispose();
      shoeTexture.dispose();
    },
  };
}
