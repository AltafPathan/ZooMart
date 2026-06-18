import AsyncStorage from '@react-native-async-storage/async-storage';
import storageFirebase from '@react-native-firebase/storage';
import { isFirebaseConnected } from './firebase';
import { Platform } from 'react-native';

/**
 * AsyncStorage Wrapper Helper used across the application.
 */
export const storage = {
  getItem: async <T>(key: string): Promise<T | null> => {
    try {
      const val = await AsyncStorage.getItem(key);
      if (!val) return null;
      try {
        return JSON.parse(val) as T;
      } catch {
        return val as unknown as T;
      }
    } catch (e) {
      console.error('storage getItem error:', e);
      return null;
    }
  },
  setItem: async (key: string, value: any): Promise<void> => {
    try {
      const stringValue = typeof value === 'string' ? value : JSON.stringify(value);
      await AsyncStorage.setItem(key, stringValue);
    } catch (e) {
      console.error('storage setItem error:', e);
    }
  },
  removeItem: async (key: string): Promise<void> => {
    try {
      await AsyncStorage.removeItem(key);
    } catch (e) {
      console.error('storage removeItem error:', e);
    }
  },
};

/**
 * Simulates a file upload with progress tracking.
 * Useful for offline mode or when Firebase is not fully configured.
 */
const simulateUpload = (
  fileUri: string,
  onProgress?: (progress: number) => void
): Promise<string> => {
  return new Promise((resolve) => {
    let progress = 0;
    const interval = setInterval(() => {
      progress += 20;
      if (onProgress) {
        onProgress(progress);
      }
      if (progress >= 100) {
        clearInterval(interval);
        // In simulation, we return the local file URI so it can still be displayed locally
        resolve(fileUri);
      }
    }, 200); // Total 1 second upload time
  });
};

/**
 * Uploads a local file to Firebase Storage.
 * Falls back to simulation if Firebase is not connected or fails.
 * 
 * @param fileUri Local file URI (e.g. file://...)
 * @param destinationPath Path in Firebase Storage (e.g. listings/123/image1.jpg)
 * @param onProgress Optional progress callback (0 - 100)
 */
export const uploadFileToStorage = async (
  fileUri: string,
  destinationPath: string,
  onProgress?: (progress: number) => void
): Promise<string> => {
  if (!isFirebaseConnected()) {
    console.log('Firebase not connected. Simulating media upload...');
    return simulateUpload(fileUri, onProgress);
  }

  try {
    const reference = storageFirebase().ref(destinationPath);
    // On iOS, we may need to replace file:// prefix
    const uploadUri = Platform.OS === 'ios' ? fileUri.replace('file://', '') : fileUri;
    const task = reference.putFile(uploadUri);

    if (onProgress) {
      task.on('state_changed', (taskSnapshot) => {
        const progress = Math.round(
          (taskSnapshot.bytesTransferred / taskSnapshot.totalBytes) * 100
        );
        onProgress(progress);
      });
    }

    await task;
    const downloadUrl = await reference.getDownloadURL();
    return downloadUrl;
  } catch (error) {
    console.warn('Firebase Storage upload failed, falling back to simulation:', error);
    return simulateUpload(fileUri, onProgress);
  }
};
