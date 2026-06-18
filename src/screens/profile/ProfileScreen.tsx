import React, { useState } from 'react';
import {
  StyleSheet,
  View,
  Text,
  ScrollView,
  SafeAreaView,
  TouchableOpacity,
  Alert,
  Image,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../navigation/types';
import { useAppDispatch, useAppSelector } from '../../hooks/useRedux';
import { logout } from '../../store/slices/authSlice';
import { deleteProduct } from '../../store/slices/productSlice';
import { THEME } from '../../constants/theme';
import { Header } from '../../components/Header';
import { Card } from '../../components/Card';
import Icon from 'react-native-vector-icons/Feather';
import { isFirebaseConnected, firebaseAuth, firebaseFirestore } from '../../services/firebase';
import { storage } from '../../services/storage';
import { getImageSource } from '../../constants/images';

export const ProfileScreen = () => {
  const dispatch = useAppDispatch();
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const user = useAppSelector((state) => state.auth.user);
  const { products } = useAppSelector((state) => state.products);

  // Collapsible My Listings State
  const [showListings, setShowListings] = useState(false);

  // Default premium avatar fallback
  const profilePhoto = user?.photoURL || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=300';

  // Filter user active listings
  const userListings = products.filter((p) => p.sellerId === user?.uid);

  const handleSignOut = () => {
    Alert.alert('Sign Out', 'Are you sure you want to sign out from ZooMart?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Sign Out',
        style: 'destructive',
        onPress: async () => {
          const connected = isFirebaseConnected();
          if (connected) {
            try {
              await firebaseAuth().signOut();
            } catch (e) {
              console.error(e);
            }
          }
          await storage.removeItem('zoomart_user_session');
          dispatch(logout());
        },
      },
    ]);
  };

  const handleDeleteListing = (id: string, title: string) => {
    Alert.alert(
      'Delete Listing',
      `Are you sure you want to delete your listing for "${title}"?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            dispatch(deleteProduct(id));
            
            const connected = isFirebaseConnected();
            if (connected) {
              try {
                await firebaseFirestore().collection('listings').doc(id).delete();
              } catch (e) {
                console.error('Error deleting from firestore:', e);
              }
            }
            Alert.alert('Deleted', 'Listing removed from marketplace.');
          },
        },
      ]
    );
  };

  return (
    <SafeAreaView style={styles.safeContainer}>
      <Header title="My Profile" />

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        
        {/* 1. Header Profile Banner */}
        <View style={styles.profileHeaderCard}>
          <Image source={{ uri: profilePhoto }} style={styles.profileAvatar} />
          <Text style={styles.profileName}>{user?.displayName || 'Farmer Seller'}</Text>
          <Text style={styles.profilePhone}>{user?.phone || 'No mobile added'}</Text>
          {!!user?.location && (
            <View style={styles.locationRow}>
              <Icon name="map-pin" size={13} color={THEME.colors.textLight} />
              <Text style={styles.locationText}>{user.location}</Text>
            </View>
          )}
        </View>

        {/* 2. Options List in Modern Card Layout */}
        <Card style={styles.optionsCard} variant="outlined">
          
          {/* My Listings Toggle */}
          <TouchableOpacity
            activeOpacity={0.7}
            onPress={() => setShowListings(!showListings)}
            style={styles.optionItem}
          >
            <View style={styles.optionLeft}>
              <View style={[styles.iconBox, { backgroundColor: '#E8F5E9' }]}>
                <Icon name="tag" size={18} color={THEME.colors.primary} />
              </View>
              <Text style={styles.optionTitle}>My Listings</Text>
            </View>
            <View style={styles.optionRight}>
              <View style={styles.badge}>
                <Text style={styles.badgeText}>{userListings.length}</Text>
              </View>
              <Icon name={showListings ? 'chevron-up' : 'chevron-down'} size={18} color={THEME.colors.textLight} />
            </View>
          </TouchableOpacity>

          <View style={styles.optionSeparator} />

          {/* Favorites Screen Navigation */}
          <TouchableOpacity
            activeOpacity={0.7}
            onPress={() => navigation.navigate('Main', { screen: 'Favorites' })}
            style={styles.optionItem}
          >
            <View style={styles.optionLeft}>
              <View style={[styles.iconBox, { backgroundColor: '#FFEBEE' }]}>
                <Icon name="heart" size={18} color="#E53935" />
              </View>
              <Text style={styles.optionTitle}>Favorites</Text>
            </View>
            <Icon name="chevron-right" size={18} color={THEME.colors.textLight} />
          </TouchableOpacity>

          <View style={styles.optionSeparator} />

          {/* Settings Screen Navigation */}
          <TouchableOpacity
            activeOpacity={0.7}
            onPress={() => navigation.navigate('Settings')}
            style={styles.optionItem}
          >
            <View style={styles.optionLeft}>
              <View style={[styles.iconBox, { backgroundColor: '#E3F2FD' }]}>
                <Icon name="settings" size={18} color="#1E88E5" />
              </View>
              <Text style={styles.optionTitle}>Settings</Text>
            </View>
            <Icon name="chevron-right" size={18} color={THEME.colors.textLight} />
          </TouchableOpacity>

          <View style={styles.optionSeparator} />

          {/* Logout Action */}
          <TouchableOpacity
            activeOpacity={0.7}
            onPress={handleSignOut}
            style={[styles.optionItem, { paddingBottom: 0 }]}
          >
            <View style={styles.optionLeft}>
              <View style={[styles.iconBox, { backgroundColor: '#F5F5F5' }]}>
                <Icon name="log-out" size={18} color="#616161" />
              </View>
              <Text style={[styles.optionTitle, { color: '#616161' }]}>Logout</Text>
            </View>
            <Icon name="chevron-right" size={18} color={THEME.colors.textLight} />
          </TouchableOpacity>

        </Card>

        {/* 3. Collapsible Listings Section */}
        {showListings && (
          <View style={styles.listingsSection}>
            <Text style={styles.listingsSectionTitle}>My Active Listings</Text>
            
            {userListings.length === 0 ? (
              <Card style={styles.emptyListingsCard} variant="outlined">
                <Icon name="tag" size={32} color={THEME.colors.textMuted} />
                <Text style={styles.emptyListingsText}>You don't have any active listings yet.</Text>
              </Card>
            ) : (
              userListings.map((item) => (
                <Card key={item.id} style={styles.listingCard} variant="outlined" onPress={() => navigation.navigate('ProductDetail', { productId: item.id })}>
                  <Image source={getImageSource(item.image, item.category)} style={styles.listingImage} />
                  <View style={styles.listingInfo}>
                    <Text style={styles.listingTitle} numberOfLines={1}>
                      {item.title}
                    </Text>
                    <Text style={styles.listingCategory}>{item.category} • {item.breed}</Text>
                    <Text style={styles.listingPrice}>${item.price}</Text>
                  </View>
                  <TouchableOpacity
                    activeOpacity={0.7}
                    onPress={() => handleDeleteListing(item.id, item.title)}
                    style={styles.deleteBtn}
                    accessibilityLabel="Delete Listing"
                  >
                    <Icon name="trash-2" size={18} color={THEME.colors.error} />
                  </TouchableOpacity>
                </Card>
              ))
            )}
          </View>
        )}

      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeContainer: {
    flex: 1,
    backgroundColor: THEME.colors.background,
  },
  scrollContent: {
    padding: THEME.spacing.lg,
    paddingBottom: 120,
  },
  profileHeaderCard: {
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: THEME.borderRadius.lg,
    paddingVertical: THEME.spacing.xl,
    paddingHorizontal: THEME.spacing.md,
    ...THEME.shadows.medium,
    marginBottom: THEME.spacing.lg,
    borderWidth: 1.5,
    borderColor: '#EFEFEF',
  },
  profileAvatar: {
    width: 90,
    height: 90,
    borderRadius: 45,
    backgroundColor: '#EAEAEA',
    borderWidth: 3,
    borderColor: THEME.colors.primary,
    marginBottom: THEME.spacing.md,
  },
  profileName: {
    fontSize: 20,
    fontWeight: '800',
    color: '#1A1A1A',
  },
  profilePhone: {
    fontSize: THEME.fontSizes.sm,
    color: THEME.colors.textLight,
    fontWeight: '500',
    marginTop: 4,
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
  },
  locationText: {
    fontSize: 12,
    color: '#757575',
    marginLeft: 4,
    fontWeight: '500',
  },
  optionsCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: THEME.borderRadius.lg,
    padding: THEME.spacing.md,
    ...THEME.shadows.light,
    borderWidth: 1.5,
    borderColor: '#EFEFEF',
    marginBottom: THEME.spacing.lg,
  },
  optionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: THEME.spacing.md,
  },
  optionLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconBox: {
    width: 38,
    height: 38,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: THEME.spacing.md,
  },
  optionTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#1A1A1A',
  },
  optionRight: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  badge: {
    backgroundColor: '#F0F0F0',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
    marginRight: 8,
  },
  badgeText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#424242',
  },
  optionSeparator: {
    height: 1.5,
    backgroundColor: '#F5F5F5',
  },
  listingsSection: {
    marginTop: THEME.spacing.sm,
  },
  listingsSectionTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: '#1A1A1A',
    marginBottom: THEME.spacing.sm,
  },
  emptyListingsCard: {
    padding: THEME.spacing.lg,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
    borderWidth: 1.5,
    borderColor: '#EFEFEF',
    borderRadius: THEME.borderRadius.lg,
  },
  emptyListingsText: {
    fontSize: THEME.fontSizes.sm,
    color: THEME.colors.textLight,
    textAlign: 'center',
    marginTop: THEME.spacing.sm,
  },
  listingCard: {
    flexDirection: 'row',
    padding: THEME.spacing.md,
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    marginBottom: THEME.spacing.sm,
    borderWidth: 1.5,
    borderColor: '#EFEFEF',
    borderRadius: THEME.borderRadius.lg,
  },
  listingImage: {
    width: 60,
    height: 60,
    borderRadius: THEME.borderRadius.md,
    backgroundColor: '#EAEAEA',
    resizeMode: 'cover',
  },
  listingInfo: {
    flex: 1,
    marginLeft: THEME.spacing.md,
    marginRight: THEME.spacing.md,
  },
  listingTitle: {
    fontSize: 13,
    fontWeight: '800',
    color: '#1A1A1A',
  },
  listingCategory: {
    fontSize: 10,
    color: THEME.colors.textLight,
    fontWeight: '500',
    marginTop: 2,
  },
  listingPrice: {
    fontSize: 14,
    fontWeight: '900',
    color: '#2E7D32',
    marginTop: 2,
  },
  deleteBtn: {
    padding: 8,
    borderRadius: 18,
    backgroundColor: '#FFEBEE',
  },
});

export default ProfileScreen;
