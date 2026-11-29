import { decodeImage, type AssetLoadCallback, type ImageAsset } from '@rive-app/canvas';

/**
 * Images embedded in the Rive files that the site swaps for its own artwork
 * (the coins the pigeons drop become code-symbol coins).
 */
const IMAGE_OVERRIDES: Record<string, string> = {
  Coin1: '/animations/coins/coin-1.png',
  Coin2: '/animations/coins/coin-2.png',
  Coin3: '/animations/coins/coin-3.png',
};

const decoded = new Map<string, Promise<Awaited<ReturnType<typeof decodeImage>>>>();

const loadImage = (url: string) => {
  let image = decoded.get(url);
  if (!image) {
    image = fetch(url)
      .then((response) => response.arrayBuffer())
      .then((buffer) => decodeImage(new Uint8Array(buffer)));
    decoded.set(url, image);
  }
  return image;
};

/** Rive asset loader: replaces the listed images, lets the runtime handle everything else. */
export const riveAssetLoader: AssetLoadCallback = (asset) => {
  const url = asset.isImage ? IMAGE_OVERRIDES[asset.name] : undefined;
  if (!url) {
    return false;
  }
  void loadImage(url).then((image) => (asset as ImageAsset).setRenderImage(image));
  return true;
};
