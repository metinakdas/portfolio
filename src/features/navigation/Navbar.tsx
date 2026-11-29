import { useEffect, useRef, useState } from 'react';
import { Animated, Platform, Pressable, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { IntroFade } from '@/components/ui/IntroFade';
import { Logo } from '@/components/ui/Logo';
import { type SectionId } from '@/constants/sections';
import { colors, DESKTOP_NAV_HEIGHT_REM, NAVBAR_HEIGHT_REM } from '@/constants/theme';
import { isCompactNav, PhoneLayout, useBreakpoint } from '@/hooks/useBreakpoint';
import { usePopup } from '@/providers/PopupProvider';
import { useScroll } from '@/providers/ScrollProvider';
import { UNSELECTABLE } from '@/utils/layout';

import { EyesNavLinks, GooglyEyes, refreshEyesLayout, useEyesTrackingArea } from './EyesNav';
import { LanguageSwitcher } from './LanguageSwitcher';
import { NavActions } from './NavActions';
import { MenuSheet } from './MenuSheet';

/** Distance (px) that must be scrolled before the navbar reacts. */
const SCROLL_DISTANCE = 100;
/** Delay (ms) before the navbar follows the scroll direction. */
const REACTION_DELAY = 200;
/** Resting gaze of the eyes: the logo's eyes look towards the menu, the button's back at it. */
const LOGO_EYES_REST = { x: 1.5, y: 0.6 };
const CTA_EYES_REST = { x: -1.6, y: 0.6 };
/** How far down (rem) the pointer counts as being on the bar for the eyes to follow it. */
const EYES_TRACK_DEPTH_REM = 7;
/** Id of the bar's element, to tell whether keyboard focus is inside it. */
const NAV_ID = 'site-nav';

/**
 * After every 100px of scrolling, hide when the
 * last movement was downwards, show when it was upwards, 200ms later.
 */
const useAutoHide = () => {
  const { scrollY } = useScroll();
  const [isHidden, setIsHidden] = useState(false);
  const previousOffset = useRef(0);
  const distance = useRef(0);

  useEffect(() => {
    const timers: ReturnType<typeof setTimeout>[] = [];
    const id = scrollY.addListener(({ value }) => {
      distance.current += Math.abs(value - previousOffset.current);
      if (distance.current > SCROLL_DISTANCE) {
        const isScrollingDown = value > previousOffset.current;
        timers.push(setTimeout(() => setIsHidden(isScrollingDown), REACTION_DELAY));
        distance.current = 0;
      }
      previousOffset.current = value;
    });
    return () => {
      scrollY.removeListener(id);
      timers.forEach(clearTimeout);
    };
  }, [scrollY]);

  return isHidden;
};

/**
 * The top bar. Desktop: the logo and the contact button carry doodle eyes that
 * follow the pointer over the menu, the current section circled in lime
 * ("5 · Göz takibi" design). Phones and tablets (below 992px): the logo, language switch and a menu button that opens a bottom sheet.
 */
export function Navbar() {
  const { width, isMobile } = useBreakpoint();
  // Tablets get the phone menu (the desktop links don't fit below 992px), at its phone size.
  if (!isMobile && isCompactNav(width)) {
    return (
      <PhoneLayout>
        <NavbarBar />
      </PhoneLayout>
    );
  }
  return <NavbarBar />;
}

function NavbarBar() {
  const { t, i18n } = useTranslation();
  const { rem, isMobile } = useBreakpoint();
  const { scrollToSection, scrollToTop } = useScroll();
  const { openPopup } = usePopup();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  // The menu only exists on mobile: left open while the window grows to desktop, it would keep the bar from hiding.
  if (!isMobile && isMenuOpen) {
    setIsMenuOpen(false);
  }
  // Keyboard users keep the bar while focus is inside it (a menu jump scrolls down, which would hide it under their focus).
  // Only keyboard focus counts (:focus-visible): a mouse click or tap also focuses the link, and the bar must still hide then.
  const [hasFocus, setHasFocus] = useState(false);
  useEffect(() => {
    if (Platform.OS !== 'web' || typeof document === 'undefined') {
      return;
    }
    const onFocusChange = () => {
      const bar = document.getElementById(NAV_ID);
      const focused = document.activeElement;
      setHasFocus(Boolean(bar && focused && bar.contains(focused) && focused.matches(':focus-visible')));
    };
    // A focused node that is removed (menu closing, phone ↔ desktop layout) fires no focusout: check again after those changes.
    const frame = requestAnimationFrame(onFocusChange);
    document.addEventListener('focusin', onFocusChange);
    document.addEventListener('focusout', onFocusChange);
    return () => {
      cancelAnimationFrame(frame);
      document.removeEventListener('focusin', onFocusChange);
      document.removeEventListener('focusout', onFocusChange);
    };
  }, [isMobile, isMenuOpen]);
  const isHidden = useAutoHide() && !isMenuOpen && !hasFocus;
  const [offset] = useState(() => new Animated.Value(0));
  // The pointer over the bar, for the eyes that follow it (desktop only).
  useEyesTrackingArea(isMobile ? 0 : EYES_TRACK_DEPTH_REM * rem);
  const height = (isMobile ? NAVBAR_HEIGHT_REM : DESKTOP_NAV_HEIGHT_REM) * rem;

  useEffect(() => {
    Animated.timing(offset, {
      toValue: isHidden ? -height : 0,
      duration: 300,
      useNativeDriver: false,
    }).start(() => refreshEyesLayout());
  }, [height, isHidden, offset]);

  // The links change width with the language, which moves the CTA's eyes.
  useEffect(() => {
    const frame = requestAnimationFrame(() => refreshEyesLayout());
    return () => cancelAnimationFrame(frame);
  }, [i18n.language]);

  // Escape closes the mobile menu.
  useEffect(() => {
    if (!isMenuOpen || Platform.OS !== 'web') {
      return;
    }
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsMenuOpen(false);
      }
    };
    document.addEventListener('keydown', closeOnEscape);
    return () => document.removeEventListener('keydown', closeOnEscape);
  }, [isMenuOpen]);

  const handleNavigate = (id: SectionId) => {
    setIsMenuOpen(false);
    scrollToSection(id);
  };

  const handleTemplates = () => {
    setIsMenuOpen(false);
    openPopup('soon');
  };

  return (
    <>
      <Animated.View
        role="navigation"
        aria-label={t('nav.main')}
        nativeID={NAV_ID}
        style={{
          ...UNSELECTABLE,
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          zIndex: 50,
          backgroundColor: colors.white,
          transform: [{ translateY: offset }],
        }}
      >
        <View
          style={{
            width: '100%',
            maxWidth: 90 * rem,
            alignSelf: 'center',
            height: isMobile ? 4.55 * rem : height,
            flexDirection: 'row',
            alignItems: 'center',
            paddingHorizontal: (isMobile ? 1.22 : 4) * rem,
          }}
        >
          <IntroFade instant delay={0} duration={1000}>
            {/* Named after the visible wordmark plus where it leads, so the spoken name contains what is on screen. */}
            <Pressable accessibilityRole="button" accessibilityLabel={`Metin Akdaş, ${t('nav.home')}`} onPress={scrollToTop}>
              <Logo
                scale={isMobile ? 0.9 : 1}
                eyes={isMobile ? undefined : (width) => <GooglyEyes width={width} rest={LOGO_EYES_REST} />}
                style={isMobile ? undefined : { marginRight: 2 * rem }}
              />
            </Pressable>
          </IntroFade>

          {!isMobile ? (
            <>
              <View style={{ marginLeft: 'auto', marginRight: 'auto' }}>
                <EyesNavLinks onNavigate={handleNavigate} onBlog={handleTemplates} />
              </View>
              <NavActions onContact={() => handleNavigate('contact')} ctaEyes={<GooglyEyes width={30} rest={CTA_EYES_REST} blinkDelay={0.6} />} />
            </>
          ) : (
            <View
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                gap: 0.75 * rem,
                marginLeft: 'auto',
              }}
            >
              <LanguageSwitcher />
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={t('nav.menu')}
                aria-expanded={isMenuOpen}
                onPress={() => setIsMenuOpen((open) => !open)}
                style={{
                  width: 3 * rem,
                  height: 3 * rem,
                  borderRadius: 3.25 * rem,
                  borderWidth: 1,
                  borderColor: colors.black,
                  backgroundColor: colors.white,
                  boxShadow: `1px 3px 0px 0px ${colors.black}`,
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 0.37 * rem,
                }}
              >
                {[0, 1, 2].map((line) => (
                  <View
                    key={line}
                    style={{
                      width: 1.5 * rem,
                      height: 0.13 * rem,
                      backgroundColor: '#0A0A2E',
                      opacity: isMenuOpen && line === 1 ? 0 : 1,
                      transform: isMenuOpen && line !== 1 ? [{ translateY: (line === 0 ? 0.5 : -0.5) * rem }, { rotate: line === 0 ? '45deg' : '-45deg' }] : [],
                    }}
                  />
                ))}
              </Pressable>
            </View>
          )}
        </View>
      </Animated.View>
      {isMobile && <MenuSheet isOpen={isMenuOpen} onClose={() => setIsMenuOpen(false)} onNavigate={handleNavigate} onBlog={handleTemplates} />}
    </>
  );
}
