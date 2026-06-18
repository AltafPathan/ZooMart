import React from 'react';
import {
  StyleSheet,
  View,
  ViewStyle,
  TouchableOpacity,
  TouchableOpacityProps,
} from 'react-native';
import { THEME } from '../constants/theme';

interface CardProps extends Omit<TouchableOpacityProps, 'style'> {
  onPress?: () => void;
  style?: ViewStyle;
  children: React.ReactNode;
  variant?: 'elevated' | 'outlined' | 'flat';
}

export const Card: React.FC<CardProps> = ({
  onPress,
  style,
  children,
  variant = 'elevated',
  ...props
}) => {
  const cardStyles = [
    styles.base,
    styles[variant],
    style,
  ];

  if (onPress) {
    return (
      <TouchableOpacity
        activeOpacity={0.9}
        onPress={onPress}
        style={cardStyles}
        {...props}
      >
        {children}
      </TouchableOpacity>
    );
  }

  return (
    <View style={cardStyles}>
      {children}
    </View>
  );
};

const styles = StyleSheet.create({
  base: {
    borderRadius: THEME.borderRadius.lg, // Modern, rounded card corners (16px)
    backgroundColor: THEME.colors.surface,
    overflow: 'hidden',
  },
  elevated: {
    ...THEME.shadows.light,
  },
  outlined: {
    borderWidth: 1,
    borderColor: THEME.colors.border,
  },
  flat: {
    backgroundColor: THEME.colors.background,
  },
});
