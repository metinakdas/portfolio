import { Platform } from 'react-native';

let hasWebGL2: boolean | undefined;

/**
 * Whether the browser can give out a WebGL2 context right now. Rive's canvas
 * runtime draws images and meshes through one; without it those drawings come
 * out empty (hardware acceleration off, an old GPU, or Chrome having disabled
 * WebGL after a GPU crash). Always false off the web.
 */
export const canUseWebGL2 = (): boolean => {
  if (Platform.OS !== 'web') {
    return false;
  }
  if (hasWebGL2 === undefined) {
    try {
      hasWebGL2 = Boolean(document.createElement('canvas').getContext('webgl2'));
    } catch {
      hasWebGL2 = false;
    }
  }
  return hasWebGL2;
};
