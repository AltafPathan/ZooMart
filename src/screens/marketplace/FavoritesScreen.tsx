import React, { useState, useEffect } from 'react';
import {
  StyleSheet,
  View,
  Text,
  FlatList,
  Image,
  TouchableOpacity,
  SafeAreaView,
  ActivityIndicator,
  Alert,
  RefreshControl,
} from 'react-native';
import { useNavigation, useIsFocused } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../navigation/types';
import { useAppDispatch, useAppSelector } from '../../hooks/useRedux';
import { toggleFavorite, setFavorites } from '../../store/slices/productSlice';
import { THEME } from '../../constants/theme';
import { Header } from '../../components/Header';
import { Button } from '../../components/Button';
import { Card } from '../../components/Card';
import Icon from 'react-native-vector-icons/Feather';
import { isFirebaseConnected, firebaseFirestore } from '../../services/firebase';
import { storage } from '../../services/storage';
import { syncFavoritesToFirestore } from '../../services/firebaseService';
import { getImageSource } from '../../constants/images';

export const FavoritesScreen = () => {
  const dispatch = useAppDispatch();
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const isFocused = useIsFocused();
  const user = useAppSelector((state) => state.auth.user);
  const { products, favorites } = useAppSelector((state) => state.products);

  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  // Filter products that are marked as favorite in Redux state
  const favoriteProducts = products.filter((p) => favorites.includes(p.id));

  const loadFavorites = async (showLoader = false) => {
    if (!user) return;
    if (showLoader) setLoading(true);

    const connected = isFirebaseConnected();
    if (connected) {
      try {
        const doc = await firebaseFirestore().collection('favorites').doc(user.uid).get();
        if (doc.exists()) {
          const data = doc.data();
          const ids = data?.productIds || [];
          dispatch(setFavorites(ids));
          await storage.setItem('zoomart_favorites', ids);
        }
      } catch (e) {
        console.error('Error fetching favorites:', e);
      }
    } else {
      // Local AsyncStorage fallback
      const cachedIds = await storage.getItem<string[]>('zoomart_favorites');
      if (cachedIds) {
        dispatch(setFavorites(cachedIds));
      }
    }
    if (showLoader) setLoading(false);
  };

  useEffect(() => {
    if (isFocused) {
      loadFavorites(true);
    }
  }, [isFocused]);

  const onRefresh = async () => {
    setRefreshing(true);
    await loadFavorites(false);
    setRefreshing(false);
  };

  const handleRemoveFavorite = async (productId: string, title: string) => {
    Alert.alert(
      'Remove Favorite',
      `Are you sure you want to remove "${title}" from your saved listings?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Remove',
          style: 'destructive',
          onPress: async () => {
            dispatch(toggleFavorite(productId));
            const updatedFavorites = favorites.filter((id) => id !== productId);
            await storage.setItem('zoomart_favorites', updatedFavorites);

            if (user && isFirebaseConnected()) {
              try {
                await syncFavoritesToFirestore(user.uid, updatedFavorites);
              } catch (e) {
                console.error('Error syncing favorite removal:', e);
              }
            }
          },
        },
      ]
    );
  };

  const renderFavoriteItem = ({ item }: { item: typeof products[0] }) => (
    <Card
      key={`fav-${item.id}`}
      onPress={() => navigation.navigate('ProductDetail', { productId: item.id })}
      style={styles.favoriteCard}
      variant="outlined"
    >
      <View style={styles.cardContent}>
        <Image source={getImageSource(item.image, item.category)} style={styles.animalImage} />
        
        <View style={styles.infoCol}>
          <Text style={styles.priceText}>${item.price}</Text>
          <Text style={styles.titleText} numberOfLines={1}>
            {item.title}
          </Text>
          <Text style={styles.breedText} numberOfLines={1}>
            {item.breed} • {item.weight} kg
          </Text>
          <View style={styles.locationRow}>
            <Icon name="map-pin" size={12} color={THEME.colors.textLight} />
            <Text style={styles.locationText} numberOfLines={1}>
              {item.sellerLocation}
            </Text>
          </View>
        </View>

        <TouchableOpacity
          activeOpacity={0.7}
          onPress={() => handleRemoveFavorite(item.id, item.title)}
          style={styles.removeBtn}
          accessibilityLabel="Remove Favorite"
        >
          <Icon name="trash-2" size={18} color={THEME.colors.error} />
        </TouchableOpacity>
      </View>
    </Card>
  );

  return (
    <SafeAreaView style={styles.safeContainer}>
      <Header title="Saved Listings" />

      {loading && !refreshing ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={THEME.colors.primary} />
          <Text style={styles.loadingText}>Loading saved listings...</Text>
        </View>
      ) : favoriteProducts.length === 0 ? (
        <View style={styles.emptyContainer}>
          <View style={styles.heartCircle}>
            <Icon name="heart" size={42} color={THEME.colors.primary} />
          </View>
          <Text style={styles.emptyTitle}>No saved items yet</Text>
          <Text style={styles.emptySubtitle}>
            Save livestock listings that interest you by tapping the heart icon on their detail page.
          </Text>
          <Button
            title="Browse Marketplace"
            onPress={() => navigation.navigate('Main', { screen: 'Home' })}
            style={styles.browseBtn}
          />
        </View>
      ) : (
        <FlatList
          data={favoriteProducts}
          keyExtractor={(item) => item.id}
          renderItem={renderFavoriteItem}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              colors={[THEME.colors.primary]}
              tintColor={THEME.colors.primary}
            />
          }
        />
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeContainer: {
    flex: 1,
    backgroundColor: THEME.colors.background,
  },
  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  loadingText: {
    marginTop: THEME.spacing.md,
    fontSize: THEME.fontSizes.sm,
    color: THEME.colors.textLight,
    fontWeight: '500',
  },
  listContent: {
    padding: THEME.spacing.lg,
    paddingBottom: 100, // Bottom navigation padding spacing
  },
  favoriteCard: {
    backgroundColor: THEME.colors.surface,
    borderRadius: THEME.borderRadius.lg,
    marginBottom: THEME.spacing.md,
    padding: THEME.spacing.md,
  },
  cardContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  animalImage: {
    width: 80,
    height: 80,
    borderRadius: THEME.borderRadius.md,
    backgroundColor: '#EAEAEA',
    resizeMode: 'cover',
  },
  infoCol: {
    flex: 1,
    marginLeft: THEME.spacing.md,
    justifyContent: 'center',
  },
  priceText: {
    fontSize: 18,
    fontWeight: '900',
    color: '#2E7D32',
  },
  titleText: {
    fontSize: THEME.fontSizes.md,
    fontWeight: '800',
    color: '#1A1A1A',
    marginTop: 2,
  },
  breedText: {
    fontSize: THEME.fontSizes.xs,
    color: THEME.colors.textLight,
    fontWeight: '500',
    marginTop: 2,
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 6,
  },
  locationText: {
    fontSize: 11,
    color: '#757575',
    marginLeft: 4,
    fontWeight: '500',
  },
  removeBtn: {
    padding: THEME.spacing.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 40,
  },
  heartCircle: {
    width: 90,
    height: 90,
    borderRadius: 45,
    backgroundColor: THEME.colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: THEME.spacing.lg,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: '#1A1A1A',
    textAlign: 'center',
  },
  emptySubtitle: {
    fontSize: THEME.fontSizes.sm,
    color: THEME.colors.textLight,
    textAlign: 'center',
    lineHeight: 22,
    marginTop: THEME.spacing.sm,
    fontWeight: '500',
  },
  browseBtn: {
    marginTop: THEME.spacing.xl,
    width: '100%',
  },
});

export default FavoritesScreen;
