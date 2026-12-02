import { Image } from 'expo-image';
import { useVideoPlayer, VideoView } from 'expo-video';
import { useEffect, type ComponentRef } from 'react';
import { Platform, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { useTranslation } from 'react-i18next';

import { images, videos } from '@/assets/images';
import { colors } from '@/constants/theme';
import { useOnScreen } from '@/hooks/useOnScreen';
import { usePageReady } from '@/hooks/usePageReady';

/**
 * Strips (px) laid over the video's edges, reaching a little outside and inside it.
 * Not the bottom one: the drawing's own ground line runs along that edge.
 */
const EDGE = { outside: -3, size: 7 } as const;
const EDGE_COVERS = [
  { top: 0, bottom: 0, right: EDGE.outside, width: EDGE.size },
  { top: 0, bottom: 0, left: EDGE.outside, width: EDGE.size },
  { left: 0, right: 0, top: EDGE.outside, height: EDGE.size },
] as const;

/**
 * On web the poster comes from a fixed address that public/index.html preloads
 * (scripts/copy-rive-wasm.mjs copies it there), so it is on its way before the
 * JavaScript has even started. The HTML lets the browser pick a smaller copy on
 * phones; the app reuses the one it picked, so the picture isn't downloaded twice.
 */
function webPoster() {
  const picked = typeof document === 'undefined' ? null : document.querySelector<HTMLImageElement>('#app-loader .sk-scene img');
  return { uri: picked?.currentSrc || '/hero/scene-poster.webp' };
}

const POSTER = Platform.OS === 'web' ? webPoster() : images.hero.scenePoster;

/**
 * The looping video itself. Playback starts once the view is mounted (on web,
 * calling play() while the player is being created runs before any <video>
 * element exists) and only runs while the scene is on screen: decoding a large
 * video is the page's biggest steady cost. Muted playback may autoplay everywhere.
 */
function SceneVideo({ isOnScreen }: { isOnScreen: boolean }) {
  const player = useVideoPlayer(videos.heroScene, (instance) => {
    instance.loop = true;
    instance.muted = true;
  });

  useEffect(() => {
    if (isOnScreen) {
      player.play();
    } else {
      player.pause();
    }
  }, [isOnScreen, player]);

  // Sized with width/height on purpose: on web an absolute-fill style doesn't reach the <video> element.
  // playsInline: without it iPhone Safari opens the video in its own full-screen player as soon as
  // a tap lets it start. It is a backdrop, never a player: no full screen, no picture in picture.
  return (
    <View style={StyleSheet.absoluteFill}>
      <VideoView
        player={player}
        style={{ width: '100%', height: '100%' }}
        contentFit="cover"
        nativeControls={false}
        playsInline
        fullscreenOptions={{ enable: false }}
        allowsPictureInPicture={false}
        pointerEvents="none"
      />
    </View>
  );
}

/**
 * Silent looping rooftop scene behind the hero. The video's first frame shows
 * right away; the 1.3 MB video only loads once the page has finished loading,
 * so it never slows down the first view. An animated SVG layer with the same
 * size and "cover" crop sits on top: it types "Hello, World!" on the desktop
 * computer and adds the laptop, the diploma and the other dev props.
 */
export function HeroVideo({ style }: { style?: StyleProp<ViewStyle> }) {
  // The props carry words (signs, book spines), so the layer exists once per language.
  const { i18n } = useTranslation();
  const overlay = i18n.language.startsWith('tr') ? images.hero.sceneOverlay : images.hero.sceneOverlayEn;
  const { ref, isOnScreen } = useOnScreen<ComponentRef<typeof View>>();
  const isPageReady = usePageReady();

  return (
    <View ref={ref} style={style} pointerEvents="none">
      {/* The first view's largest images: fetched right away, not lazily. */}
      <Image accessibilityLabel="" source={POSTER} contentFit="cover" loading="eager" priority="high" style={StyleSheet.absoluteFill} />
      {isPageReady && <SceneVideo isOnScreen={isOnScreen} />}
      <Image accessibilityLabel="" source={overlay} contentFit="cover" loading="eager" priority="high" style={StyleSheet.absoluteFill} />
      {/*
        Browsers that hand the video to a hardware overlay can show a thin line
        along its edge (it is not in the frame, so screenshots never catch it).
        White strips over the top and side edges hide it.
      */}
      {EDGE_COVERS.map((edge, index) => (
        <View key={index} style={[{ position: 'absolute', backgroundColor: colors.white }, edge]} />
      ))}
    </View>
  );
}
