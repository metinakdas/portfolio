import { Image } from 'expo-image';
import { useState } from 'react';
import { View, type ViewStyle } from 'react-native';
import { useTranslation } from 'react-i18next';

import { images } from '@/assets/images';
import { RiveAnimation } from '@/components/animations/RiveAnimation';
import { AppText } from '@/components/ui/AppText';
import { Decor, GroupDecor } from '@/components/ui/Decor';
import { Section } from '@/components/ui/Section';
import { LoadGroup, LoadGroupReveal, Skeleton } from '@/components/ui/Skeleton';
import { RIVE } from '@/constants/animations';
import { colors, fonts } from '@/constants/theme';
import { IS_BOOKING_ENABLED } from '@/features/booking/config';
import { ContactBooking, ContactBookingHeading } from '@/features/contact/ContactBooking';
import { ContactForm } from '@/features/contact/ContactForm';
import { ContactHeading } from '@/features/contact/ContactHeading';
import { useBreakpoint } from '@/hooks/useBreakpoint';
import { placeAt, UNSELECTABLE } from '@/utils/layout';

import { BenchScene } from '../components/BenchScene';

/** Extra height (rem) the mobile contact box needs for the booking flow. */
const MOBILE_BOOKING_SPACE = 2.2;
/** Height (rem) of the phone's booking box before MOBILE_BOOKING_SPACE is added. */
const MOBILE_BOOKING_BOX = 34.9;
/** Height (rem) of the desktop booking box, inside the building's form frame. */
const DESKTOP_BOOKING_BOX = 35;

/** "Find me here" note: hand-drawn braces and arrow, with the words written in code. */
function FindMeNote({ x, y, w, h, fontSize }: { x: number; y: number; w: number; h: number; fontSize: number }) {
  const { t } = useTranslation();
  const { rem } = useBreakpoint();

  return (
    <View style={[placeAt(rem, { x, y, w, h }), { pointerEvents: 'none' }, UNSELECTABLE]}>
      <Image accessibilityLabel="" source={images.contact.findMeDoodle} contentFit="contain" style={{ width: '100%', height: '100%' }} />
      <View
        style={{
          position: 'absolute',
          left: '16%',
          top: '9%',
          width: '58%',
          height: '58%',
          alignItems: 'center',
          justifyContent: 'center',
          transform: [{ rotate: '-13deg' }],
        }}
      >
        <AppText
          style={{ fontFamily: fonts.hand, fontSize: fontSize * rem, lineHeight: fontSize * 0.92 * rem, color: colors.black, textAlign: 'center' }}
        >
          {t('contact.findMe')}
        </AppText>
      </View>
    </View>
  );
}

/** Booking (or, without a booking backend, the contact form), the bench scene (name letters and the people linking to LinkedIn, GitHub, email) and the footer. */
export function ContactSection() {
  const { t } = useTranslation();
  const { rem, isMobile } = useBreakpoint();
  const [bookingHeight, setBookingHeight] = useState(0);

  if (isMobile) {
    // The booking flow is taller than the message form: the frame grows and the scene below moves down.
    // It grows further while the form needs more room (error messages, the bot check's box).
    const overflow = Math.max(0, bookingHeight / rem - (MOBILE_BOOKING_BOX + MOBILE_BOOKING_SPACE));
    const shift = IS_BOOKING_ENABLED ? MOBILE_BOOKING_SPACE + Math.ceil(overflow * 4) / 4 : 0;
    return (
      <Section id="contact" height={66.81 + shift}>
        {/* The frame, the pillar, the bench and its people arrive as one scene, never piece by piece. */}
        <LoadGroup>
          <LoadGroupReveal
            placeholder={
              <>
                <Skeleton style={placeAt(rem, { x: -11.19, y: 0, w: 22.38, h: 44.38 + shift })} radius={1.5} />
                <Skeleton style={placeAt(rem, { x: -11.19, y: 46.5 + shift, w: 22.38, h: 16.5 })} radius={1.5} />
              </>
            }
          >
        <RiveAnimation {...RIVE.dove3} style={placeAt(rem, { x: -28.65, y: 45.31 + shift, w: 38, h: 19.29 })} />
        <GroupDecor source={images.contact.socialMobile} x={-11.19} y={0} w={22.38} h={44.38 + shift} contentFit="fill" />
        <Decor source={images.decor.bricksSmall} x={-13.2} y={0} w={2.13} h={1.52} />
        <Decor source={images.decor.dotMark} x={6.08} y={4.76} w={0.63} h={1.18} />
        <Decor source={images.decor.bricksSmall} x={10.62} y={40.31 + shift} w={2.13} h={1.52} />
        <Decor source={images.decor.bricksLarge} x={-11.41} y={43.56 + shift} w={4.69} h={3.68} />

        <View style={placeAt(rem, { x: -8.47, y: 3, w: 16.94 })}>
          {IS_BOOKING_ENABLED ? <ContactBookingHeading /> : <ContactHeading />}
        </View>
        {IS_BOOKING_ENABLED ? (
          <View style={[placeAt(rem, { x: -9.39, y: 7.49, w: 18.78, h: MOBILE_BOOKING_BOX + shift }), { zIndex: 4 }]}>
            <ContactBooking onContentHeight={setBookingHeight} />
          </View>
        ) : (
          <View style={[placeAt(rem, { x: -9.39, y: 7.49, w: 18.78 }), { zIndex: 4 }]}>
            <ContactForm />
          </View>
        )}

        <GroupDecor source={images.contact.pillarMobile} x={-10.96} y={47.31 + shift} w={9.94} h={12.5} />
        <FindMeNote x={1.09} y={45.56 + shift} w={7.19} h={5.86} fontSize={0.95} />
        {/* The scene reaches past the bench on both sides (front letters, the standing person): the bench moves left. */}
        <BenchScene x={-2} y={55.13 + shift} w={9.75} />
        <View style={placeAt(rem, { x: -11.19, y: 64.66 + shift, w: 22.38 })}>
          <AppText variant="caption">{t('contact.copyright', { year: new Date().getUTCFullYear() })}</AppText>
        </View>
          </LoadGroupReveal>
        </LoadGroup>
      </Section>
    );
  }

  return (
    <Section id="contact" height={77.5}>
      {/* The building, the form's frame, the doors, the bench and its people arrive as one scene, never piece by piece. */}
      <LoadGroup>
        <LoadGroupReveal
          placeholder={
            <>
              <Skeleton style={placeAt(rem, { x: -30.05, y: 13, w: 26, h: 46.42 })} radius={1.5} />
              <Skeleton style={placeAt(rem, { x: -1.5, y: 13, w: 46, h: 46.42 })} radius={1.5} />
            </>
          }
        >
      <GroupDecor source={images.contact.building} x={-44.29} y={0} w={90} h={67.64} />
      <Decor source={images.decor.linesLeft} x={-52.49} y={6.13} w={11.44} h={2.37} />
      <Decor source={images.decor.bricksA} x={-31.44} y={3.87} w={7.88} h={5.63} />
      <Decor source={images.decor.linesB} x={-5.1} y={18.6} w={18.38} h={7.56} />
      <Decor source={images.decor.bricksB} x={30.48} y={6.97} w={10.31} h={5.62} />
      <Decor source={images.decor.bricksB} x={-50.99} y={26.35} w={10.31} h={5.62} />

      {/* Pigeons perched on the resume window's ledge */}
      <RiveAnimation {...RIVE.dove3} style={placeAt(rem, { x: -70.9, y: -2.32, w: 80, h: 40.54 })} />
      <RiveAnimation {...RIVE.dove2} style={placeAt(rem, { x: -28.23, y: -2.47, w: 80, h: 40.54 })} />
      <RiveAnimation {...RIVE.dove1} style={placeAt(rem, { x: -4.09, y: -1.08, w: 80, h: 40.54 })} />

      <GroupDecor source={images.contact.formFrame} x={-30.05} y={13} w={26} h={46.42} contentFit="fill" />
      <View style={placeAt(rem, { x: -27.3, y: 15.94, w: 20.69 })}>
        {IS_BOOKING_ENABLED ? <ContactBookingHeading /> : <ContactHeading />}
      </View>
      {IS_BOOKING_ENABLED ? (
        // The frame is part of the building drawing and cannot grow: when the form needs more room than the
        // box (error messages, the bot check's box), its contents scroll inside the frame instead of spilling out.
        <View
          style={[
            placeAt(rem, { x: -27.3, y: 21.76, w: 20.69, h: DESKTOP_BOOKING_BOX }),
            { zIndex: 4 },
            bookingHeight > DESKTOP_BOOKING_BOX * rem + 1 ? ({ overflowY: 'auto', paddingRight: 0.5 * rem } as ViewStyle) : null,
          ]}
        >
          <ContactBooking onContentHeight={setBookingHeight} />
        </View>
      ) : (
        <View style={[placeAt(rem, { x: -27.3, y: 21.76, w: 20.69 }), { zIndex: 4 }]}>
          <ContactForm />
        </View>
      )}

      <GroupDecor source={images.contact.doors} x={-3.64} y={33.28} w={19.94} h={25} />
      <FindMeNote x={12.48} y={12.4} w={34.13} h={27.82} fontSize={4.4} />
      {/* Sized so that the whole scene (the M in front on the left, the N and the standing person on the right) stays inside the 90rem design width. */}
      <BenchScene x={12.5} y={52.06} w={22.5} />

      <View style={placeAt(rem, { x: -31.59, y: 63.53, w: 28.25 })}>
        <AppText variant="caption">{t('contact.copyright', { year: new Date().getUTCFullYear() })}</AppText>
      </View>
        </LoadGroupReveal>
      </LoadGroup>
    </Section>
  );
}
