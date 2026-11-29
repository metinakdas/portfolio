import { Image, type ImageSource } from 'expo-image';
import { useEffect, useRef, useState, type ComponentRef, type PropsWithChildren } from 'react';
import { Modal, Platform, Pressable, ScrollView, Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import Svg, { Path } from 'react-native-svg';

import { images } from '@/assets/images';
import { AppText } from '@/components/ui/AppText';
import { PillButton } from '@/components/ui/PillButton';
import { colors } from '@/constants/theme';
import { ContactForm } from '@/features/contact/ContactForm';
import { ContactHeading } from '@/features/contact/ContactHeading';
import { useBreakpoint } from '@/hooks/useBreakpoint';
import { usePopup } from '@/providers/PopupProvider';
import { LoadableImage } from '@/components/ui/Skeleton';

interface PopupFrameProps {
  background: ImageSource | number;
  /** Width in rem on desktop. */
  width: number;
  onClose: () => void;
}

function CloseButton({ onPress }: { onPress: () => void }) {
  const { t } = useTranslation();
  const { rem } = useBreakpoint();
  const [isHovered, setIsHovered] = useState(false);
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={t('popup.close')}
      onPress={onPress}
      onHoverIn={() => setIsHovered(true)}
      onHoverOut={() => setIsHovered(false)}
      hitSlop={12}
      style={{ position: 'absolute', top: 2.4 * rem, right: 2.6 * rem, zIndex: 5 }}
    >
      <Svg width={1.5 * rem} height={1.5 * rem} viewBox="0 0 24 24">
        <Path d="M5 5l14 14M19 5L5 19" stroke={isHovered ? colors.orange : colors.black} strokeWidth={2} strokeLinecap="round" />
      </Svg>
    </Pressable>
  );
}

/** White veil, hand-drawn frame image and close button shared by every popup. */
function PopupFrame({ background, width, onClose, children }: PropsWithChildren<PopupFrameProps>) {
  const { rem, width: windowWidth } = useBreakpoint();
  const frameWidth = Math.min(width * rem, windowWidth - 2 * rem);

  return (
    <View style={{ flex: 1, backgroundColor: 'rgba(255, 255, 255, 0.8)' }}>
      <ScrollView contentContainerStyle={{ flexGrow: 1, alignItems: 'center', justifyContent: 'center', padding: rem }}>
        {/* Clicking the veil around the frame closes the popup. */}
        {Platform.OS === 'web' ? (
          // A plain element with a click handler: not focusable at all, so the popup's focus trap
          // starts at the close button instead of putting a ring around the whole screen.
          <View {...({ onClick: onClose } as object)} aria-hidden style={{ position: 'absolute', top: 0, right: 0, bottom: 0, left: 0 }} />
        ) : (
          <Pressable accessible={false} onPress={onClose} style={{ position: 'absolute', top: 0, right: 0, bottom: 0, left: 0 }} />
        )}
        <View style={{ width: frameWidth }} accessibilityViewIsModal>
          <Image accessibilityLabel="" source={background} contentFit="fill" style={{ position: 'absolute', inset: 0 } as object} />
          <CloseButton onPress={onClose} />
          {children}
        </View>
      </ScrollView>
    </View>
  );
}

function OrderPopup({ onClose }: { onClose: () => void }) {
  const { rem, isMobile } = useBreakpoint();
  const { popupOptions } = usePopup();
  return (
    <PopupFrame background={images.popup.bgForm} width={49.4} onClose={onClose}>
      <View style={{ paddingTop: 2.6 * rem, paddingBottom: 3 * rem, paddingHorizontal: (isMobile ? 1.75 : 2.6) * rem, gap: 1.6 * rem }}>
        <View style={{ paddingRight: 2.5 * rem }}>
          <ContactHeading isInline={!isMobile} />
        </View>
        <ContactForm withTopic initialTopic={popupOptions.topic} isTwoColumn={!isMobile} />
      </View>
    </PopupFrame>
  );
}

interface MessagePopupProps {
  message: string;
  mascot: ImageSource | number;
  background: ImageSource | number;
  onClose: () => void;
}

function MessagePopup({ message, mascot, background, onClose }: MessagePopupProps) {
  const { t } = useTranslation();
  const { rem, isMobile } = useBreakpoint();
  const messageRef = useRef<ComponentRef<typeof Text>>(null);

  // The thanks popup replaces the form inside the open popup, so focus would drop to the page:
  // move it to the message, which screen readers then read out.
  useEffect(() => {
    if (Platform.OS !== 'web') {
      return;
    }
    const frame = requestAnimationFrame(() => (messageRef.current as unknown as HTMLElement | null)?.focus({ preventScroll: true }));
    return () => cancelAnimationFrame(frame);
  }, [message]);

  return (
    <PopupFrame background={background} width={49.4} onClose={onClose}>
      <View
        style={{
          flexDirection: isMobile ? 'column' : 'row',
          alignItems: isMobile ? 'center' : 'stretch',
          minHeight: 21 * rem,
          paddingHorizontal: 2.2 * rem,
          paddingBottom: 2.4 * rem,
          gap: 1.5 * rem,
        }}
      >
        <LoadableImage
          accessibilityLabel=""
          source={mascot}
          contentFit="contain"
          style={{ width: 13 * rem, height: (isMobile ? 13 : 18) * rem, marginTop: (isMobile ? 1 : -1.5) * rem }}
        />
        <View style={{ flex: isMobile ? undefined : 1, paddingTop: (isMobile ? 0 : 3) * rem, justifyContent: 'space-between', gap: 2 * rem }}>
          <AppText
            ref={messageRef}
            variant="h3"
            {...(Platform.OS === 'web' ? ({ tabIndex: -1 } as object) : {})}
            style={{ color: colors.black, paddingRight: 2 * rem, outlineStyle: 'none' } as object}
          >
            {message}
          </AppText>
          <PillButton label={t('popup.dismiss').toUpperCase()} variant="light" onPress={onClose} style={{ alignSelf: 'stretch' }} />
        </View>
      </View>
    </PopupFrame>
  );
}

/** Renders whichever popup is active. */
export function Popups() {
  const { t } = useTranslation();
  const { activePopup, closePopup } = usePopup();

  return (
    <Modal visible={activePopup !== null} transparent animationType="fade" onRequestClose={closePopup}>
      {activePopup === 'order' && <OrderPopup onClose={closePopup} />}
      {activePopup === 'soon' && <MessagePopup message={t('popup.soon')} mascot={images.popup.mascotSoon} background={images.popup.bgSoon} onClose={closePopup} />}
      {activePopup === 'thanks' && <MessagePopup message={t('popup.thanks')} mascot={images.popup.mascotThanks} background={images.popup.bgThanks} onClose={closePopup} />}
    </Modal>
  );
}
