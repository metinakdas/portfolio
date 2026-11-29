import { Image } from 'expo-image';
import { createContext, useContext, useId, useState, type PropsWithChildren } from 'react';
import { Pressable, TextInput, View, type TextInputProps, type ViewStyle } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import { images } from '@/assets/images';
import { AppText } from '@/components/ui/AppText';
import { colors, fonts } from '@/constants/theme';
import { useBreakpoint } from '@/hooks/useBreakpoint';
import { isTouchDevice } from '@/utils/motion';

interface FieldProps {
  label: string;
  isRequired?: boolean;
  error?: string;
  /** The field already has a value: the "must be filled in" asterisk is no longer shown. */
  isFilled?: boolean;
  style?: ViewStyle;
}

/** Id of the field's error message, so the control can point at it (aria-describedby). */
const ErrorIdContext = createContext<string | undefined>(undefined);

/** Label row (required marker, label, error) above a form control. */
export function FormField({ label, isRequired, isFilled = false, error, style, children }: PropsWithChildren<FieldProps>) {
  const { rem } = useBreakpoint();
  const errorId = useId();

  return (
    <View style={[{ gap: 0.7 * rem }, style]}>
      <View style={{ flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: 0.63 * rem }}>
        {isRequired && <Image accessibilityLabel="" source={images.contact.labelIcon} style={{ width: 0.75 * rem, height: 0.81 * rem }} />}
        <AppText variant="label">
          {label}
          {/* The usual sign for "must be filled in"; screen readers hear it from the field itself (aria-required). */}
          {isRequired && !isFilled && (
            <AppText variant="label" aria-hidden style={{ color: colors.error }}>
              {' *'}
            </AppText>
          )}
        </AppText>
        {error && (
          <AppText variant="label" nativeID={errorId} style={{ color: colors.error }} accessibilityLiveRegion="polite">
            {error}
          </AppText>
        )}
      </View>
      <ErrorIdContext.Provider value={error ? errorId : undefined}>{children}</ErrorIdContext.Provider>
    </View>
  );
}

const useControlStyle = (hasError: boolean) => {
  const { rem } = useBreakpoint();
  return {
    borderWidth: 3,
    borderColor: hasError ? colors.error : colors.black,
    borderRadius: 1.13 * rem,
    backgroundColor: colors.white,
    paddingHorizontal: 1.25 * rem,
    fontFamily: fonts.bold,
    // iOS zooms the page into inputs with smaller text; on touch devices they never go below 16px.
    fontSize: isTouchDevice() ? Math.max(rem, 16) : rem,
    color: colors.black,
  };
};

interface TextFieldProps extends TextInputProps {
  hasError?: boolean;
  /** Announced to screen readers as a field that must be filled in. */
  isRequired?: boolean;
  isMultiline?: boolean;
}

export function TextField({ hasError = false, isMultiline = false, isRequired = false, style, ...rest }: TextFieldProps) {
  const { rem, isMobile } = useBreakpoint();
  const controlStyle = useControlStyle(hasError);
  const errorId = useContext(ErrorIdContext);

  return (
    <TextInput
      placeholderTextColor={colors.grayText}
      multiline={isMultiline}
      aria-required={isRequired || undefined}
      aria-invalid={hasError || undefined}
      aria-describedby={errorId}
      textAlignVertical={isMultiline ? 'top' : 'center'}
      style={[controlStyle, isMultiline ? { height: (isMobile ? 9.38 : 10.5) * rem, paddingTop: 0.75 * rem, paddingBottom: 0.5 * rem } : { height: 3.25 * rem }, style]}
      {...rest}
    />
  );
}

interface SelectFieldProps<T extends string> {
  value: T | null;
  options: readonly T[];
  getLabel: (option: T) => string;
  placeholder: string;
  onChange: (value: T) => void;
  hasError?: boolean;
  accessibilityLabel: string;
}

/** Dropdown styled like the text fields (React Native has no native select). */
export function SelectField<T extends string>({ value, options, getLabel, placeholder, onChange, hasError = false, accessibilityLabel }: SelectFieldProps<T>) {
  const { rem } = useBreakpoint();
  const controlStyle = useControlStyle(hasError);
  const [isOpen, setIsOpen] = useState(false);
  const errorId = useContext(ErrorIdContext);

  return (
    <View style={{ zIndex: isOpen ? 20 : 1 }}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel}
        aria-expanded={isOpen}
        aria-required
        aria-invalid={hasError || undefined}
        aria-describedby={errorId}
        onPress={() => setIsOpen((open) => !open)}
        style={[controlStyle, { height: 3.25 * rem, flexDirection: 'row', alignItems: 'center', gap: 0.5 * rem }]}
      >
        <AppText numberOfLines={1} style={{ flex: 1, fontFamily: fonts.bold, fontSize: rem, color: value ? colors.black : colors.grayText }}>
          {value ? getLabel(value) : placeholder}
        </AppText>
        <Svg width={rem} height={rem} viewBox="0 0 24 24" style={{ transform: [{ rotate: isOpen ? '180deg' : '0deg' }] }}>
          <Path d="M6 9l6 6 6-6" stroke={colors.black} strokeWidth={2.5} fill="none" strokeLinecap="round" />
        </Svg>
      </Pressable>

      {isOpen && (
        <View
          accessibilityRole="menu"
          style={{
            position: 'absolute',
            top: 3.6 * rem,
            left: 0,
            right: 0,
            borderWidth: 3,
            borderColor: colors.black,
            borderRadius: 1.13 * rem,
            backgroundColor: colors.white,
            overflow: 'hidden',
          }}
        >
          {options.map((option) => (
            <Pressable
              key={option}
              accessibilityRole="menuitem"
              onPress={() => {
                onChange(option);
                setIsOpen(false);
              }}
              style={(state) => [
                { paddingVertical: 0.75 * rem, paddingHorizontal: 1.25 * rem },
                ((state as { hovered?: boolean }).hovered || option === value) && { backgroundColor: colors.surface },
              ]}
            >
              <AppText style={{ fontFamily: fonts.bold, fontSize: rem, color: colors.black }}>{getLabel(option)}</AppText>
            </Pressable>
          ))}
        </View>
      )}
    </View>
  );
}
