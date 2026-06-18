import React, { useState } from 'react';
import {
  StyleSheet,
  View,
  Text,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  SafeAreaView,
  Alert,
} from 'react-native';
import { useForm, Controller } from 'react-hook-form';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { AuthStackParamList } from '../../navigation/types';
import { THEME } from '../../constants/theme';
import { Input } from '../../components/Input';
import { Button } from '../../components/Button';
import { Header } from '../../components/Header';
import { isFirebaseConnected, firebaseAuth } from '../../services/firebase';

type Props = NativeStackScreenProps<AuthStackParamList, 'ForgotPassword'>;

export const ForgotPasswordScreen: React.FC<Props> = ({ navigation }) => {
  const [loading, setLoading] = useState(false);

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm({
    defaultValues: {
      phone: '',
    },
  });

  const onReset = async (data: any) => {
    setLoading(true);
    const sanitizedPhone = data.phone.replace(/[^0-9]/g, '');
    const mappedEmail = `${sanitizedPhone}@zoomart.com`;

    const connected = isFirebaseConnected();
    if (connected) {
      try {
        await firebaseAuth().sendPasswordResetEmail(mappedEmail);
        Alert.alert(
          'Reset Instructions Sent',
          `Under-the-hood password reset email has been sent for account ${data.phone} (${mappedEmail}). In a live production system, this mapping would trigger an SMS OTP or a direct mobile recovery link.`,
          [{ text: 'OK', onPress: () => navigation.goBack() }]
        );
      } catch (e: any) {
        console.error(e);
        let errorMsg = e.message || 'Unable to send reset instructions.';
        if (e.code === 'auth/user-not-found') {
          errorMsg = 'No account associated with this mobile number.';
        }
        Alert.alert('Reset Failed', errorMsg);
      }
    } else {
      // Offline fallback
      setTimeout(() => {
        Alert.alert(
          'Demo Reset Completed',
          `Password reset simulation completed for mobile: ${data.phone}.\n\nUnder-the-hood mapped email: ${mappedEmail}`,
          [{ text: 'OK', onPress: () => navigation.goBack() }]
        );
        setLoading(false);
      }, 1000);
      return;
    }

    setLoading(false);
  };

  return (
    <SafeAreaView style={styles.safeContainer}>
      <Header title="Reset Password" showBackButton onBackPress={() => navigation.goBack()} />
      <KeyboardAvoidingView
        style={styles.keyboardContainer}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled">
          <View style={styles.formCard}>
            <Text style={styles.description}>
              Enter the mobile number associated with your account. We will send you instructions to reset your password.
            </Text>

            <Controller
              control={control}
              name="phone"
              rules={{
                required: 'Mobile number is required',
                pattern: {
                  value: /^[0-9]{10,15}$/,
                  message: 'Please enter a valid 10-15 digit mobile number',
                },
              }}
              render={({ field: { onChange, onBlur, value } }) => (
                <Input
                  label="Mobile Number"
                  placeholder="e.g. 1234567890"
                  keyboardType="phone-pad"
                  iconName="phone"
                  value={value}
                  onBlur={onBlur}
                  onChangeText={onChange}
                  error={errors.phone?.message}
                />
              )}
            />

            <Button
              title="Send Reset Instructions"
              onPress={handleSubmit(onReset)}
              loading={loading}
              style={styles.resetBtn}
            />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeContainer: {
    flex: 1,
    backgroundColor: THEME.colors.background,
  },
  keyboardContainer: {
    flex: 1,
  },
  scrollContent: {
    padding: THEME.spacing.lg,
    justifyContent: 'center',
    flexGrow: 1,
  },
  formCard: {
    backgroundColor: THEME.colors.surface,
    borderRadius: THEME.borderRadius.lg,
    padding: THEME.spacing.lg,
    ...THEME.shadows.medium,
  },
  description: {
    fontSize: THEME.fontSizes.sm,
    color: THEME.colors.textLight,
    lineHeight: 20,
    marginBottom: THEME.spacing.xl,
    textAlign: 'center',
  },
  resetBtn: {
    marginTop: THEME.spacing.md,
  },
});

export default ForgotPasswordScreen;

