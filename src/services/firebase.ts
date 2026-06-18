import auth from '@react-native-firebase/auth';
import firestore from '@react-native-firebase/firestore';

/**
 * React Native Firebase helper accessors.
 * 
 * NOTE: Ensure that you place your own google-services.json (Android) and
 * GoogleService-Info.plist (iOS) inside their respective native folders
 * and run pod install before running the app.
 */

export const firebaseAuth = auth;
export const firebaseFirestore = firestore;

// Helper to check if Firebase is configured / connected
export const isFirebaseConnected = () => {
  try {
    const app = auth().app;
    return !!app;
  } catch (error) {
    console.warn('Firebase is not initialized or configured. Fallback to offline mode.');
    return false;
  }
};
