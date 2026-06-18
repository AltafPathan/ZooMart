import React, { useState } from 'react';
import {
  StyleSheet,
  View,
  Text,
  TextInput,
  TextInputProps,
  ViewStyle,
  TextStyle,
} from 'react-native';
import { THEME } from '../constants/theme';
import Icon from 'react-native-vector-icons/Feather';

interface InputProps extends TextInputProps {
  label?: string;
  iconName?: string;
  error?: string;
  containerStyle?: ViewStyle;
  inputStyle?: TextStyle;
  rightIconName?: string;
  onRightIconPress?: () => void;
}

export const Input: React.FC<InputProps> = ({
  label,
  iconName,
  error,
  containerStyle,
  inputStyle,
  rightIconName,
  onRightIconPress,
  onFocus,
  onBlur,
  secureTextEntry,
  multiline,
  ...props
}) => {
  const [isFocused, setIsFocused] = useState(false);
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);

  const handleFocus = (e: any) => {
    setIsFocused(true);
    onFocus?.(e);
  };

  const handleBlur = (e: any) => {
    setIsFocused(false);
    onBlur?.(e);
  };

  const isPassword = secureTextEntry;
  const showRightIcon = isPassword || rightIconName;

  return (
    <View style={[styles.container, containerStyle]}>
      {label && <Text style={styles.label}>{label}</Text>}
      <View
        style={[
          styles.inputContainer,
          multiline && styles.multilineContainer,
          isFocused && styles.focusedBorder,
          !!error && styles.errorBorder,
        ]}
      >
        {iconName && (
          <Icon
            name={iconName}
            size={20}
            color={
              error
                ? THEME.colors.error
                : isFocused
                ? THEME.colors.primary
                : THEME.colors.textLight
            }
            style={[styles.leftIcon, multiline && styles.multilineLeftIcon]}
          />
        )}
        <TextInput
          placeholderTextColor={THEME.colors.textMuted}
          style={[
            styles.input,
            multiline && styles.multilineInput,
            inputStyle
          ]}
          onFocus={handleFocus}
          onBlur={handleBlur}
          secureTextEntry={isPassword && !isPasswordVisible}
          autoCapitalize="none"
          multiline={multiline}
          {...props}
        />
        {showRightIcon && (
          <Icon
            name={
              isPassword
                ? isPasswordVisible
                  ? 'eye'
                  : 'eye-off'
                : rightIconName || ''
            }
            size={20}
            color={THEME.colors.textLight}
            onPress={
              isPassword
                ? () => setIsPasswordVisible(!isPasswordVisible)
                : onRightIconPress
            }
            style={styles.rightIcon}
          />
        )}
      </View>
      {error && <Text style={styles.errorText}>{error}</Text>}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: THEME.spacing.md,
    width: '100%',
  },
  label: {
    fontSize: THEME.fontSizes.sm,
    fontWeight: THEME.fontWeights.medium,
    color: THEME.colors.text,
    marginBottom: THEME.spacing.xs,
    marginLeft: THEME.spacing.xs,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 56, // Premium touch target height
    borderWidth: 1.5,
    borderColor: THEME.colors.border,
    borderRadius: 16, // Modern rounded corners
    backgroundColor: THEME.colors.surface,
    paddingHorizontal: THEME.spacing.md,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 1.5,
  },
  focusedBorder: {
    borderColor: THEME.colors.primary,
  },
  errorBorder: {
    borderColor: THEME.colors.error,
  },
  leftIcon: {
    marginRight: THEME.spacing.sm,
  },
  input: {
    flex: 1,
    height: '100%',
    color: THEME.colors.text,
    fontSize: THEME.fontSizes.md,
  },
  rightIcon: {
    marginLeft: THEME.spacing.sm,
    padding: THEME.spacing.xs,
  },
  errorText: {
    fontSize: THEME.fontSizes.xs,
    color: THEME.colors.error,
    marginTop: THEME.spacing.xs,
    marginLeft: THEME.spacing.xs,
  },
  multilineContainer: {
    height: 120,
    alignItems: 'flex-start',
    paddingVertical: THEME.spacing.sm,
  },
  multilineInput: {
    textAlignVertical: 'top',
    height: '100%',
  },
  multilineLeftIcon: {
    marginTop: 2,
  },
});
