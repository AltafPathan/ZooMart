import React, { useState } from 'react';
import {
  StyleSheet,
  View,
  Text,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  SafeAreaView,
  Alert,
  StatusBar,
} from 'react-native';
import { useForm, Controller } from 'react-hook-form';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { AuthStackParamList } from '../../navigation/types';
import { THEME } from '../../constants/theme';
import { Input } from '../../components/Input';
import { Button } from '../../components/Button';
import { useAppDispatch } from '../../hooks/useRedux';
import { setUser, setError, setLoading } from '../../store/slices/authSlice';
import { isFirebaseConnected, firebaseAuth } from '../../services/firebase';
import { storage } from '../../services/storage';
import { saveUserToFirestore, parseFirebaseError } from '../../services/firebaseService';
import Icon from 'react-native-vector-icons/Feather';

type Props = NativeStackScreenProps<AuthStackParamList, 'Register'>;

export const RegisterScreen: React.FC<Props> = ({ navigation }) => {
  const dispatch = useAppDispatch();
  const [loadingLocal, setLoadingLocal] = useState(false);

  const {
    control,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm({
    defaultValues: {
      name: '',
      phone: '',
      password: '',
      confirmPassword: '',
    },
  });

  const password = watch('password');

  const onRegister = async (data: any) => {
    setLoadingLocal(true);
    dispatch(setLoading(true));

    const mappedEmail = `${data.phone.replace(/[^0-9]/g, '')}@zoomart.com`;

    const connected = isFirebaseConnected();
    if (connected) {
      try {
        const userCredential = await firebaseAuth().createUserWithEmailAndPassword(
          mappedEmail,
          data.password
        );
        const fbUser = userCredential.user;
        if (fbUser) {
          await fbUser.updateProfile({
            displayName: data.name,
          });

          const userSession = {
            uid: fbUser.uid,
            email: mappedEmail,
            displayName: data.name,
            phone: data.phone,
          };

          await saveUserToFirestore(fbUser.uid, {
            email: mappedEmail,
            displayName: data.name,
            phone: data.phone,
          });

          await storage.setItem('zoomart_user_session', userSession);
          dispatch(setUser(userSession));
        }
      } catch (e: any) {
        console.error(e);
        const errorMsg = parseFirebaseError(e);
        dispatch(setError(e.message));
        Alert.alert('Registration Failed', errorMsg);
      }
    } else {
      setTimeout(async () => {
        const demoUser = {
          uid: 'demo_' + Date.now(),
          email: `${data.phone}@zoomart.com`,
          displayName: data.name,
          phone: data.phone,
          farmName: 'My Family Farm',
          location: 'Austin, TX',
        };

        await storage.setItem('zoomart_user_session', demoUser);
        dispatch(setUser(demoUser));
        Alert.alert('Success (Demo Mode)', 'Signed up successfully in offline mode!');
        setLoadingLocal(false);
        dispatch(setLoading(false));
      }, 1000);
      return;
    }

    setLoadingLocal(false);
    dispatch(setLoading(false));
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />
      
      {/* Premium Minimal Header with Back Button */}
      <View style={styles.headerRow}>
        <TouchableOpacity 
          activeOpacity={0.7} 
          onPress={() => navigation.goBack()} 
          style={styles.backBtn}
          accessibilityLabel="Go Back"
        >
          <Icon name="arrow-left" size={24} color="#1A1A1A" />
        </TouchableOpacity>
      </View>

      <KeyboardAvoidingView
        style={styles.keyboardContainer}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView 
          contentContainerStyle={styles.scrollContent} 
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.content}>
            {/* Title & Subtitle Section */}
            <View style={styles.titleSection}>
              <Text style={styles.title}>Create Account</Text>
              <Text style={styles.subtitle}>Join India's Livestock Marketplace</Text>
            </View>

            {/* Form Section without huge card containers */}
            <View style={styles.formSection}>
              <Controller
                control={control}
                name="name"
                rules={{ required: 'Full name is required' }}
                render={({ field: { onChange, onBlur, value } }) => (
                  <Input
                    placeholder="Full Name"
                    iconName="user"
                    value={value}
                    onBlur={onBlur}
                    onChangeText={onChange}
                    error={errors.name?.message}
                  />
                )}
              />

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
                    placeholder="Mobile Number"
                    keyboardType="phone-pad"
                    iconName="phone"
                    value={value}
                    onBlur={onBlur}
                    onChangeText={onChange}
                    error={errors.phone?.message}
                  />
                )}
              />

              <Controller
                control={control}
                name="password"
                rules={{
                  required: 'Password is required',
                  minLength: {
                    value: 6,
                    message: 'Password must be at least 6 characters',
                  },
                }}
                render={({ field: { onChange, onBlur, value } }) => (
                  <Input
                    placeholder="Password"
                    secureTextEntry
                    iconName="lock"
                    value={value}
                    onBlur={onBlur}
                    onChangeText={onChange}
                    error={errors.password?.message}
                  />
                )}
              />

              <Controller
                control={control}
                name="confirmPassword"
                rules={{
                  required: 'Confirm password is required',
                  validate: (value) => value === password || 'Passwords do not match',
                }}
                render={({ field: { onChange, onBlur, value } }) => (
                  <Input
                    placeholder="Confirm Password"
                    secureTextEntry
                    iconName="lock"
                    value={value}
                    onBlur={onBlur}
                    onChangeText={onChange}
                    error={errors.confirmPassword?.message}
                  />
                )}
              />

              <Button
                title="Create Account"
                onPress={handleSubmit(onRegister)}
                loading={loadingLocal}
                style={styles.registerBtn}
                textStyle={styles.buttonText}
              />
            </View>
          </View>

          {/* Bottom Navigation Link */}
          <View style={styles.loginLinkContainer}>
            <Text style={styles.hasAccountText}>Already have an account?</Text>
            <TouchableOpacity activeOpacity={0.7} onPress={() => navigation.navigate('Login')}>
              <Text style={styles.loginText}>Sign In</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF', // Clean White Background
  },
  headerRow: {
    paddingHorizontal: THEME.spacing.lg,
    paddingTop: Platform.OS === 'ios' ? 12 : 20,
    paddingBottom: 10,
    backgroundColor: '#FFFFFF',
  },
  backBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F7F7F7', // Soft background for back button
    ...THEME.shadows.light,
  },
  keyboardContainer: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: THEME.spacing.xl,
    paddingBottom: 24,
    justifyContent: 'space-between',
  },
  content: {
    flex: 1,
  },
  titleSection: {
    marginTop: 20,
    marginBottom: 36,
  },
  title: {
    fontSize: 32,
    fontWeight: '800',
    color: '#1A1A1A',
    letterSpacing: -0.5,
  },
  subtitle: {
    fontSize: 16,
    color: '#757575',
    fontWeight: '600',
    marginTop: 8,
  },
  formSection: {
    width: '100%',
  },
  registerBtn: {
    height: 56, // Input height 56
    borderRadius: 16, // Border Radius 16
    backgroundColor: '#2E7D32', // Primary Green
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#2E7D32',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.24,
    shadowRadius: 8,
    elevation: 4,
    marginTop: 24,
  },
  buttonText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  loginLinkContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 40,
    marginBottom: 10,
  },
  hasAccountText: {
    color: '#757575',
    fontSize: 14,
    fontWeight: '500',
    marginRight: 6,
  },
  loginText: {
    color: '#2E7D32',
    fontSize: 14,
    fontWeight: '800',
  },
});

export default RegisterScreen;
