import { View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { colors } from '@/constants/theme';
import { useBreakpoint } from '@/hooks/useBreakpoint';

type NoticeTone = 'error' | 'info';

/** Hand-drawn style banner for errors and hints inside the booking flow. */
export function BookingNotice({ message, tone = 'error' }: { message: string; tone?: NoticeTone }) {
  const { rem } = useBreakpoint();

  return (
    <View
      accessibilityRole={tone === 'error' ? 'alert' : undefined}
      accessibilityLiveRegion="polite"
      style={{
        borderWidth: 2,
        borderColor: colors.black,
        borderRadius: rem,
        paddingVertical: 0.7 * rem,
        paddingHorizontal: rem,
        backgroundColor: tone === 'error' ? colors.peachSoft : colors.butterSoft,
      }}
    >
      <AppText variant="small" style={{ color: colors.black }}>
        {message}
      </AppText>
    </View>
  );
}
