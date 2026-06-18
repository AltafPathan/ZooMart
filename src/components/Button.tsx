import React from 'react';
import {
  TouchableOpacity,
  Text,
  StyleSheet,
  ActivityIndicator,
  ViewStyle,
  TextStyle,
  TouchableOpacityProps,
} from 'react-native';
import { THEME } from '../constants/theme';

interface ButtonProps extends TouchableOpacityProps {
  title: string;
  variant?: 'primary' | 'secondary' | 'outline' | 'text';
  size?: 'small' | 'medium' | 'large';
  loading?: boolean;
  style?: ViewStyle;
  textStyle?: TextStyle;
}

export const Button: React.FC<ButtonProps> = ({
  title,
  variant = 'primary',
  size = 'large',
  loading = false,
  disabled = false,
  style,
  textStyle,
  ...props
}) => {
  const isDark = false; // Add dark theme support if needed, but defaults to primary theme colors
  const activeOpacity = 0.8;

  const buttonStyles = [
    styles.base,
    styles[variant],
    styles[size],
    disabled && styles.disabled,
    style,
  ];

  const titleStyles = [
    styles.textBase,
    styles[`${variant}Text` as const],
    styles[`${size}Text` as const],
    disabled && styles.disabledText,
    textStyle,
  ];

  return (
    <TouchableOpacity
      activeOpacity={activeOpacity}
      disabled={disabled || loading}
      style={buttonStyles}
      accessibilityRole="button"
      {...props}
    >
      {loading ? (
        <ActivityIndicator
          color={
            variant === 'outline' || variant === 'text'
              ? THEME.colors.primary
              : THEME.colors.white
          }
          size="small"
        />
      ) : (
        <Text style={titleStyles}>{title}</Text>
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  base: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: THEME.borderRadius.lg,
  },
  textBase: {
    fontWeight: THEME.fontWeights.semibold,
    textAlign: 'center',
  },
  // Variants
  primary: {
    backgroundColor: THEME.colors.primary,
  },
  secondary: {
    backgroundColor: THEME.colors.accent,
  },
  outline: {
    backgroundColor: THEME.colors.transparent,
    borderWidth: 2,
    borderColor: THEME.colors.primary,
  },
  text: {
    backgroundColor: THEME.colors.transparent,
    paddingHorizontal: 0,
  },
  // Sizes (Touch target optimized for farmers)
  small: {
    height: 36,
    paddingHorizontal: THEME.spacing.md,
  },
  medium: {
    height: THEME.touchTargets.minimum, // 48dp minimum
    paddingHorizontal: THEME.spacing.lg,
  },
  large: {
    height: THEME.touchTargets.preferred, // 56dp preferred for main actions
    paddingHorizontal: THEME.spacing.xl,
    width: '100%',
  },
  // Text sizes
  smallText: {
    fontSize: THEME.fontSizes.xs,
  },
  mediumText: {
    fontSize: THEME.fontSizes.sm,
  },
  largeText: {
    fontSize: THEME.fontSizes.md,
  },
  // Variant Texts
  primaryText: {
    color: THEME.colors.white,
  },
  secondaryText: {
    color: THEME.colors.white,
  },
  outlineText: {
    color: THEME.colors.primary,
  },
  textText: {
    color: THEME.colors.primary,
  },
  // Disabled
  disabled: {
    backgroundColor: THEME.colors.border,
    borderColor: THEME.colors.border,
  },
  disabledText: {
    color: THEME.colors.textMuted,
  },
});
