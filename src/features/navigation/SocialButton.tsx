import { Image } from 'expo-image';
import { Pressable, type ViewStyle } from 'react-native';
import { useTranslation } from 'react-i18next';

import { images } from '@/assets/images';
import { SOCIAL_LINKS, type SocialLinkId } from '@/constants/links';
import { useBreakpoint } from '@/hooks/useBreakpoint';
import { linkProps } from '@/utils/openLink';

interface SocialButtonProps {
  id: SocialLinkId;
  /** Diameter in rem. */
  size?: number;
}

/** Round social network icon linking to the profile. */
export function SocialButton({ id, size = 2.88 }: SocialButtonProps) {
  const { t } = useTranslation();
  const { rem } = useBreakpoint();

  return (
    <Pressable
      accessibilityRole="link"
      accessibilityLabel={t(`social.${id}`)}
      {...linkProps(SOCIAL_LINKS[id])}
      style={(state) =>
        ({
          width: size * rem,
          height: size * rem,
          transform: [{ scale: (state as { hovered?: boolean }).hovered ? 1.1 : 1 }],
          transitionProperty: 'transform',
          transitionDuration: '300ms',
        }) as ViewStyle
      }
    >
      <Image accessibilityLabel="" source={images.social[id]} contentFit="contain" style={{ width: '100%', height: '100%' }} />
    </Pressable>
  );
}
