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
import { getUserFromFirestore, parseFirebaseError } from '../../services/firebaseService';

type Props = NativeStackScreenProps<AuthStackParamList, 'Login'>;

export const LoginScreen: React.FC<Props> = ({ navigation }) => {
  const dispatch = useAppDispatch();
  const [loadingLocal, setLoadingLocal] = useState(false);

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm({
    defaultValues: {
      phone: '',
      password: '',
    },
  });

  const onLogin = async (data: any) => {
    setLoadingLocal(true);
    dispatch(setLoading(true));

    const mappedEmail = `${data.phone.replace(/[^0-9]/g, '')}@zoomart.com`;

    const connected = isFirebaseConnected();
    if (connected) {
      try {
        const userCredential = await firebaseAuth().signInWithEmailAndPassword(
          mappedEmail,
          data.password
        );
        const fbUser = userCredential.user;
        if (fbUser) {
          const firestoreUser = await getUserFromFirestore(fbUser.uid);
          
          const userSession = {
            uid: fbUser.uid,
            email: fbUser.email || '',
            displayName: firestoreUser?.displayName || fbUser.displayName || 'Farmer Guest',
            phone: firestoreUser?.phone || data.phone,
            farmName: firestoreUser?.farmName || '',
            location: firestoreUser?.location || '',
            photoURL: firestoreUser?.photoURL || fbUser.photoURL || '',
          };
          
          await storage.setItem('zoomart_user_session', userSession);
          dispatch(setUser(userSession));
        }
      } catch (e: any) {
        console.error(e);
        const errorMsg = parseFirebaseError(e);
        dispatch(setError(e.message));
        Alert.alert('Login Failed', errorMsg);
      }
    } else {
      setTimeout(async () => {
        const sanitizedPhone = data.phone.replace(/[^0-9]/g, '');
        if (sanitizedPhone === '1234567890' && data.password === 'password') {
          const demoUser = {
            uid: 'demo_123',
            email: 'farmer@zoomart.com',
            displayName: 'John Doe Farms',
            farmName: 'Sunset Organic Farm',
            location: 'Austin, TX',
            phone: data.phone,
          };
          
          await storage.setItem('zoomart_user_session', demoUser);
          dispatch(setUser(demoUser));
        } else {
          Alert.alert(
            'Demo Mode Info',
            'For demo mode, please use:\nMobile: 1234567890\nPassword: password\n\n(Firebase is offline or unconfigured)'
          );
          dispatch(setError('Incorrect credentials'));
        }
        setLoadingLocal(false);
        dispatch(setLoading(false));
      }, 1000);
      return;
    }

    setLoadingLocal(false);
    dispatch(setLoading(false));
  };

  const onQuickDemo = async () => {
    const demoUser = {
      uid: 'demo_123',
      email: 'farmer@zoomart.com',
      displayName: 'John Doe Farms',
      farmName: 'Sunset Organic Farm',
      location: 'Austin, TX',
      phone: '1234567890',
    };
    await storage.setItem('zoomart_user_session', demoUser);
    dispatch(setUser(demoUser));
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />
      <KeyboardAvoidingView
        style={styles.keyboardContainer}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView 
          contentContainerStyle={styles.scrollContent} 
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* Top Section - Small Premium Logo & Greetings */}
          <View style={styles.topSection}>
            <View style={styles.logoCircle}>
              <Text style={styles.logoText}>ZM</Text>
            </View>
            <Text style={styles.welcomeHeading}>Welcome Back</Text>
            <Text style={styles.subtitle}>Buy & Sell Livestock Easily</Text>
          </View>

          {/* Form Section - Clean Full Screen, No Card Container */}
          <View style={styles.formSection}>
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

            {/* Forgot Password aligned Right */}
            <TouchableOpacity
              activeOpacity={0.7}
              onPress={() => navigation.navigate('ForgotPassword')}
              style={styles.forgotBtn}
            >
              <Text style={styles.forgotText}>Forgot Password?</Text>
            </TouchableOpacity>

            {/* Primary Button */}
            <Button
              title="Login"
              onPress={handleSubmit(onLogin)}
              loading={loadingLocal}
              style={styles.loginBtn}
              textStyle={styles.buttonText}
            />

            {/* Divider OR */}
            <View style={styles.dividerRow}>
              <View style={styles.dividerLine} />
              <Text style={styles.dividerText}>OR</Text>
              <View style={styles.dividerLine} />
            </View>

            {/* Secondary Button */}
            <Button
              title="Create New Account"
              variant="outline"
              onPress={() => navigation.navigate('Register')}
              style={styles.registerBtn}
              textStyle={styles.registerBtnText}
            />
          </View>
          
          {/* Quick Demo Access - Subtle/Elegant */}
          <View style={styles.demoSection}>
            <TouchableOpacity activeOpacity={0.7} onPress={onQuickDemo} style={styles.demoBtn}>
              <Text style={styles.demoText}>Quick Demo Access</Text>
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
  keyboardContainer: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: THEME.spacing.xl,
    paddingTop: 50,
    paddingBottom: 24,
  },
  topSection: {
    alignItems: 'center',
    marginTop: 20,
    marginBottom: 40,
  },
  logoCircle: {
    width: 60,
    height: 60,
    borderRadius: 16, // Matching 16 border radius
    backgroundColor: '#2E7D32', // Primary green logo background
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
    shadowColor: '#2E7D32',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 6,
    elevation: 4,
  },
  logoText: {
    color: '#FFFFFF',
    fontSize: 20,
    fontWeight: '800',
    letterSpacing: 1,
  },
  welcomeHeading: {
    fontSize: 30,
    fontWeight: '800',
    color: '#1A1A1A',
    letterSpacing: -0.5,
  },
  subtitle: {
    fontSize: 15,
    color: '#757575',
    fontWeight: '600',
    marginTop: 8,
  },
  formSection: {
    flex: 1,
    width: '100%',
  },
  forgotBtn: {
    alignSelf: 'flex-end',
    marginBottom: 24,
    marginTop: 4,
  },
  forgotText: {
    color: '#2E7D32',
    fontWeight: '700',
    fontSize: 14,
  },
  loginBtn: {
    height: 56, // Input height 56
    borderRadius: 16, // Border Radius 16
    backgroundColor: '#2E7D32',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#2E7D32',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
    marginBottom: 16,
  },
  buttonText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  dividerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 24,
    paddingHorizontal: THEME.spacing.sm,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: '#EAEAEA',
  },
  dividerText: {
    color: '#9E9E9E',
    fontSize: 13,
    fontWeight: '700',
    marginHorizontal: 16,
    letterSpacing: 1.5,
  },
  registerBtn: {
    height: 56, // Input height 56
    borderRadius: 16, // Border Radius 16
    borderWidth: 1.5,
    borderColor: '#2E7D32',
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  registerBtnText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#2E7D32',
  },
  demoSection: {
    alignItems: 'center',
    marginTop: 32,
    marginBottom: 10,
  },
  demoBtn: {
    paddingVertical: 10,
    paddingHorizontal: 20,
  },
  demoText: {
    color: '#757575',
    fontSize: 13,
    fontWeight: '700',
    textDecorationLine: 'underline',
  },
});

export default LoginScreen;
