import React, { useEffect, useRef } from 'react';
import { StyleSheet, View, Text, ActivityIndicator, StatusBar, Animated, Dimensions } from 'react-native';
import { useAppDispatch } from '../../hooks/useRedux';
import { setUser } from '../../store/slices/authSlice';
import { setPreferredCategory } from '../../store/slices/productSlice';
import { THEME } from '../../constants/theme';
import { storage } from '../../services/storage';
import { isFirebaseConnected, firebaseAuth } from '../../services/firebase';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../navigation/types';

type Props = NativeStackScreenProps<RootStackParamList, 'Splash'>;

const { height } = Dimensions.get('window');

export const SplashScreen: React.FC<Props> = ({ navigation }) => {
  const dispatch = useAppDispatch();

  // Animation Refs
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0.92)).current;
  const slideAnim = useRef(new Animated.Value(15)).current;

  useEffect(() => {
    // Start entry animations
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 1000,
        useNativeDriver: true,
      }),
      Animated.spring(scaleAnim, {
        toValue: 1,
        tension: 20,
        friction: 6,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 800,
        useNativeDriver: true,
      }),
    ]).start();

    const checkUserSession = async () => {
      const connected = isFirebaseConnected();
      let authenticatedUser = null;

      if (connected) {
        const fbUser = firebaseAuth().currentUser;
        if (fbUser) {
          authenticatedUser = {
            uid: fbUser.uid,
            email: fbUser.email || '',
            displayName: fbUser.displayName || 'Farmer Guest',
            phone: fbUser.phoneNumber || '',
          };
        }
      }

      if (!authenticatedUser) {
        const cachedUser = await storage.getItem<any>('zoomart_user_session');
        if (cachedUser) {
          authenticatedUser = cachedUser;
        }
      }

      const preferredCategory = await storage.getItem<string>('zoomart_preferred_category');

      // 2.2s delay for branding splash visualization
      setTimeout(() => {
        if (authenticatedUser) {
          dispatch(setUser(authenticatedUser));
          if (preferredCategory) {
            dispatch(setPreferredCategory(preferredCategory));
          }
        } else {
          dispatch(setUser(null));
        }
      }, 2200);
    };

    checkUserSession();
  }, [dispatch, fadeAnim, scaleAnim, slideAnim]);

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />
      
      {/* Premium Gradient-like Glow Circular Backgrounds */}
      <View style={styles.glowCircle1} />
      <View style={styles.glowCircle2} />

      <Animated.View 
        style={[
          styles.content,
          {
            opacity: fadeAnim,
            transform: [
              { scale: scaleAnim },
              { translateY: slideAnim }
            ]
          }
        ]}
      >
        {/* Modern Nested Green Gradient Circular Logo */}
        <View style={styles.logoWrapper}>
          <View style={styles.outerGlowCircle}>
            <View style={styles.middleGlowCircle}>
              <View style={styles.innerLogoCircle}>
                <Text style={styles.logoSymbol}>ZM</Text>
              </View>
            </View>
          </View>
        </View>

        {/* Branding Typography */}
        <Text style={styles.title}>ZooMart</Text>
        <View style={styles.badge}>
          <Text style={styles.badgeText}>LIVESTOCK MARKETPLACE</Text>
        </View>
        <Text style={styles.subtitle}>India's Trusted Livestock Marketplace</Text>
      </Animated.View>

      {/* Modern Loading & Startup Status Indicator */}
      <Animated.View style={[styles.footer, { opacity: fadeAnim }]}>
        <ActivityIndicator size="small" color="#2E7D32" style={styles.loader} />
        <Text style={styles.loadingText}>Connecting to marketplace...</Text>
        <Text style={styles.versionText}>Version 1.2.0</Text>
      </Animated.View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF', // Clean White Background
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: THEME.spacing.huge * 1.5,
  },
  glowCircle1: {
    position: 'absolute',
    top: -100,
    right: -100,
    width: 320,
    height: 320,
    borderRadius: 160,
    backgroundColor: '#E8F5E9', // Soft light green glow
    opacity: 0.6,
  },
  glowCircle2: {
    position: 'absolute',
    bottom: -150,
    left: -150,
    width: 420,
    height: 420,
    borderRadius: 210,
    backgroundColor: '#F1F8E9', // Soft olive green glow
    opacity: 0.7,
  },
  content: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    width: '100%',
    marginTop: height * 0.05,
  },
  logoWrapper: {
    marginBottom: THEME.spacing.lg,
  },
  outerGlowCircle: {
    width: 146,
    height: 146,
    borderRadius: 73,
    backgroundColor: 'rgba(76, 175, 80, 0.12)', // Outer glow
    alignItems: 'center',
    justifyContent: 'center',
  },
  middleGlowCircle: {
    width: 116,
    height: 116,
    borderRadius: 58,
    backgroundColor: 'rgba(76, 175, 80, 0.24)', // Middle glow
    alignItems: 'center',
    justifyContent: 'center',
  },
  innerLogoCircle: {
    width: 86,
    height: 86,
    borderRadius: 43,
    backgroundColor: '#2E7D32', // Primary green core
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#2E7D32',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.35,
    shadowRadius: 10,
    elevation: 8,
  },
  logoSymbol: {
    color: '#FFFFFF',
    fontSize: 28,
    fontWeight: '800',
    letterSpacing: 1.5,
  },
  title: {
    fontSize: 42,
    fontWeight: '900',
    color: '#1A1A1A', // Clean premium typography color
    letterSpacing: 0.5,
  },
  badge: {
    backgroundColor: '#E8F5E9',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
    marginTop: THEME.spacing.sm,
    marginBottom: THEME.spacing.md,
  },
  badgeText: {
    fontSize: 10,
    fontWeight: '800',
    color: '#2E7D32',
    letterSpacing: 1.5,
  },
  subtitle: {
    fontSize: 14,
    color: '#757575',
    fontWeight: '600',
    textAlign: 'center',
    paddingHorizontal: 40,
    lineHeight: 20,
  },
  footer: {
    alignItems: 'center',
    width: '100%',
  },
  loader: {
    marginBottom: THEME.spacing.sm,
  },
  loadingText: {
    fontSize: 12,
    color: '#9E9E9E',
    fontWeight: '600',
    letterSpacing: 0.2,
  },
  versionText: {
    fontSize: 10,
    color: '#BDBDBD',
    fontWeight: '500',
    marginTop: THEME.spacing.md,
  },
});

export default SplashScreen;
