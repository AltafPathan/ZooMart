import { firebaseFirestore } from './firebase';
import { Product } from '../store/slices/productSlice';
import { User } from '../store/slices/authSlice';

/**
 * Standard Firebase Error Handler.
 * Maps technical error codes to user-friendly alert messages.
 */
export const parseFirebaseError = (error: any): string => {
  if (!error || !error.code) {
    return error?.message || 'An unexpected error occurred. Please try again.';
  }

  switch (error.code) {
    // Auth Errors
    case 'auth/invalid-email':
      return 'The email address is not formatted correctly.';
    case 'auth/user-disabled':
      return 'This account has been disabled. Please contact support.';
    case 'auth/user-not-found':
      return 'No account matches this mobile number or email.';
    case 'auth/wrong-password':
      return 'Incorrect password. Please try again.';
    case 'auth/email-already-in-use':
      return 'An account with this mobile number or email already exists.';
    case 'auth/weak-password':
      return 'Password must be at least 6 characters.';
    case 'auth/network-request-failed':
      return 'Network connection lost. Please check your internet settings.';
    case 'auth/too-many-requests':
      return 'Too many login attempts. Please try again later.';

    // Firestore & Storage Errors
    case 'firestore/permission-denied':
    case 'permission-denied':
      return 'Access denied. You do not have permission to modify this data.';
    case 'firestore/unavailable':
      return 'Database service is currently offline. Your actions will be synced later.';
    case 'storage/unauthorized':
      return 'Upload unauthorized. Please ensure you are logged in.';
    case 'storage/canceled':
      return 'File upload was cancelled.';
    case 'storage/unknown':
      return 'An unknown error occurred during media upload.';

    default:
      return error.message || 'An error occurred during database synchronization.';
  }
};

/**
 * Fetches all active livestock listings from the Firestore 'listings' collection.
 */
export const fetchListingsFromFirestore = async (): Promise<Product[]> => {
  try {
    const snapshot = await firebaseFirestore()
      .collection('listings')
      .orderBy('createdAt', 'desc')
      .get();

    const listings: Product[] = [];
    snapshot.forEach((doc) => {
      listings.push({
        id: doc.id,
        ...doc.data(),
      } as Product);
    });
    return listings;
  } catch (error) {
    console.warn('Error fetching listings from firestore, using fallback:', error);
    throw error;
  }
};

/**
 * Saves/merges a user profile document in the 'users' Firestore collection.
 */
export const saveUserToFirestore = async (uid: string, profile: Partial<User>): Promise<void> => {
  try {
    await firebaseFirestore()
      .collection('users')
      .doc(uid)
      .set(
        {
          ...profile,
          updatedAt: new Date().toISOString(),
        },
        { merge: true }
      );
  } catch (error) {
    console.error('Error saving user to firestore:', error);
    throw error;
  }
};

/**
 * Retrieves a user profile document from the 'users' Firestore collection.
 */
export const getUserFromFirestore = async (uid: string): Promise<User | null> => {
  try {
    const doc = await firebaseFirestore().collection('users').doc(uid).get();
    if (doc.exists()) {
      return {
        uid,
        ...doc.data(),
      } as User;
    }
    return null;
  } catch (error) {
    console.error('Error retrieving user from firestore:', error);
    return null;
  }
};

/**
 * Syncs user favorite product IDs to the 'favorites' Firestore collection.
 */
export const syncFavoritesToFirestore = async (userId: string, productIds: string[]): Promise<void> => {
  try {
    await firebaseFirestore()
      .collection('favorites')
      .doc(userId)
      .set({
        productIds,
        updatedAt: new Date().toISOString(),
      });
  } catch (error) {
    console.error('Error syncing favorites to firestore:', error);
    throw error;
  }
};
