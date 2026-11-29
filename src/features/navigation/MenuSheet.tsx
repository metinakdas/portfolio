import { useMemo, useState } from 'react';
import { Animated, Modal, PanResponder, Platform, Pressable, ScrollView, StyleSheet, useWindowDimensions, View, type LayoutChangeEvent, type ViewStyle } from 'react-native';
import { useTranslation } from 'react-i18next';
import Svg, { Path } from 'react-native-svg';

import { AppText } from '@/components/ui/AppText';
import { SoonSticker } from '@/components/ui/Sticker';
import { SOCIAL_LINK_ORDER } from '@/constants/links';
import { SECTION_IDS, type SectionId } from '@/constants/sections';
import { colors } from '@/constants/theme';
import { useBreakpoint } from '@/hooks/useBreakpoint';

import { SocialButton } from './SocialButton';

/** Fully pulled up, the sheet covers this much of the screen. */
const FULL_FRACTION = 0.92;
/** Let go below this share of its opening height, or flicked down faster than CLOSE_SPEED, the sheet closes. */
const CLOSE_FRACTION = 0.6;
const CLOSE_SPEED = 1.2;
/** A flick faster than this (px/ms) snaps to the next size in its direction. */
const FLICK_SPEED = 0.5;

// Keyframes go through StyleSheet.create: inline animationKeyframes may produce no @keyframes on web.
const styles = StyleSheet.create({
  rise: {
    animationKeyframes: [{ '0%': { transform: [{ translateY: '100%' }] }, '100%': { transform: [{ translateY: '0%' }] } }],
    animationDuration: '260ms',
    animationTimingFunction: 'cubic-bezier(0.2, 0.8, 0.2, 1)',
  } as ViewStyle,
  fade: {
    animationKeyframes: [{ '0%': { opacity: 0 }, '100%': { opacity: 1 } }],
    animationDuration: '200ms',
  } as ViewStyle,
});

interface MenuSheetProps {
  isOpen: boolean;
  onClose: () => void;
  onNavigate: (id: SectionId) => void;
  onBlog: () => void;
}

/**
 * The phone menu as a bottom sheet: it rises from the bottom of the screen, in
 * reach of the thumb. As in phone apps, its top (grab handle and title) can be
 * dragged: up to make it taller, down to make it smaller or close it. Also
 * closes with the X, a tap on the veil, or Escape (the Modal traps focus while
 * it is open).
 */
export function MenuSheet(props: MenuSheetProps) {
  // The sheet is built afresh on every opening, so it always starts at its own height.
  return (
    <Modal visible={props.isOpen} transparent animationType="none" onRequestClose={props.onClose}>
      {props.isOpen && <Sheet {...props} />}
    </Modal>
  );
}

function Sheet({ onClose, onNavigate, onBlog }: MenuSheetProps) {
  const { t } = useTranslation();
  const { rem } = useBreakpoint();
  const { height: windowHeight } = useWindowDimensions();
  const fullHeight = windowHeight * FULL_FRACTION;
  // The height it opens at (its content, measured once); null until measured.
  const [openHeight, setOpenHeight] = useState<number | null>(null);
  const [height] = useState(() => new Animated.Value(0));

  const onLayout = ({ nativeEvent }: LayoutChangeEvent) => {
    if (openHeight === null) {
      const measured = Math.min(nativeEvent.layout.height, fullHeight);
      height.setValue(measured);
      setOpenHeight(measured);
    }
  };

  const drag = useMemo(() => {
    let start = 0;
    const low = openHeight ?? 0;
    const high = Math.max(low, fullHeight);
    const settle = (current: number, speed: number) => {
      if (speed > CLOSE_SPEED || current < low * CLOSE_FRACTION) {
        Animated.timing(height, { toValue: 0, duration: 180, useNativeDriver: false }).start(onClose);
        return;
      }
      const target = speed < -FLICK_SPEED ? high : speed > FLICK_SPEED ? low : Math.abs(current - low) <= Math.abs(current - high) ? low : high;
      Animated.spring(height, { toValue: target, speed: 20, bounciness: 0, useNativeDriver: false }).start();
    };
    return PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: (_event, gesture) => Math.abs(gesture.dy) > 4,
      onPanResponderGrant: () => {
        height.stopAnimation((value) => {
          start = value;
        });
      },
      onPanResponderMove: (_event, gesture) => {
        const next = start - gesture.dy;
        // Past full height it only gives a little, like a rubber band.
        height.setValue(Math.max(0, next > high ? high + (next - high) * 0.25 : next));
      },
      onPanResponderRelease: (_event, gesture) => settle(start - gesture.dy, gesture.vy),
      onPanResponderTerminate: (_event, gesture) => settle(start - gesture.dy, gesture.vy),
    });
  }, [fullHeight, height, onClose, openHeight]);

  const rowStyle: ViewStyle = { paddingTop: rem, paddingBottom: 0.9 * rem, borderBottomWidth: 3, borderColor: colors.black };

  return (
    <View style={{ flex: 1, justifyContent: 'flex-end' }}>
      {/* The veil: a tap on it closes the menu. Not focusable, so the focus trap starts inside the sheet. */}
      {Platform.OS === 'web' ? (
        <View
          {...({ onClick: onClose } as object)}
          aria-hidden
          style={[{ position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, backgroundColor: 'rgba(255, 255, 255, 0.8)' }, touchNone, styles.fade]}
        />
      ) : (
        <Pressable accessible={false} onPress={onClose} style={{ position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, backgroundColor: 'rgba(255, 255, 255, 0.8)' }} />
      )}

      <Animated.View
        role="dialog"
        aria-modal
        aria-label={t('nav.menu')}
        onLayout={onLayout}
        style={[
          {
            // Measured at its own height first (up to FULL_FRACTION of the screen), then the drag sets it.
            ...(openHeight === null ? { maxHeight: fullHeight } : { height }),
            backgroundColor: colors.white,
            borderWidth: 3,
            borderBottomWidth: 0,
            borderColor: colors.black,
            borderTopLeftRadius: 1.5 * rem,
            borderTopRightRadius: 1.5 * rem,
            boxShadow: `0px -4px 0px 0px ${colors.black}`,
            paddingBottom: Platform.OS === 'web' ? `calc(${1.5 * rem}px + env(safe-area-inset-bottom))` : 1.5 * rem,
          } as ViewStyle,
          styles.rise,
        ]}
      >
        {/* Grab handle and title: dragging here resizes the sheet (touchAction none: the browser must not scroll or reload instead). */}
        <View {...drag.panHandlers} style={{ paddingHorizontal: 1.22 * rem, paddingTop: 0.7 * rem, cursor: 'grab', touchAction: 'none' } as ViewStyle}>
          <View style={{ alignSelf: 'center', width: 2.6 * rem, height: 0.32 * rem, borderRadius: rem, backgroundColor: colors.black }} />
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 0.6 * rem }}>
            <AppText variant="label" style={{ color: colors.grayText }}>
              {t('nav.menu')}
            </AppText>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={t('popup.close')}
              onPress={onClose}
              hitSlop={10}
              style={{
                width: 2.5 * rem,
                height: 2.5 * rem,
                borderRadius: 1.25 * rem,
                borderWidth: 2,
                borderColor: colors.black,
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Svg width={rem} height={rem} viewBox="0 0 24 24">
                <Path d="M6 6l12 12M18 6L6 18" stroke={colors.black} strokeWidth={2.6} strokeLinecap="round" />
              </Svg>
            </Pressable>
          </View>
        </View>

        <ScrollView style={{ flexGrow: 0, flexShrink: 1 }} contentContainerStyle={{ paddingHorizontal: 1.22 * rem }}>
          {SECTION_IDS.map((id) => (
            // A button, not a link: it scrolls the page, and the keyboard only presses buttons.
            <Pressable key={id} accessibilityRole="button" onPress={() => onNavigate(id)} style={rowStyle}>
              <AppText variant="nav">{t(`nav.${id}`)}</AppText>
            </Pressable>
          ))}
          <Pressable accessibilityRole="button" onPress={onBlog} style={[rowStyle, { flexDirection: 'row', alignItems: 'center', gap: 0.5 * rem }]}>
            <AppText variant="nav">{t('nav.blog')}</AppText>
            <View style={{ width: 4.2 * rem, height: 2.3 * rem }}>
              <SoonSticker text={t('common.soon')} width={4.2} />
            </View>
          </Pressable>
          <View style={{ flexDirection: 'row', gap: 0.75 * rem, marginTop: 1.5 * rem }}>
            {SOCIAL_LINK_ORDER.map((id) => (
              <SocialButton key={id} id={id} size={3} />
            ))}
          </View>
        </ScrollView>
      </Animated.View>
    </View>
  );
}

/** The page behind must not scroll through the open sheet. */
const touchNone = { touchAction: 'none' } as ViewStyle;
