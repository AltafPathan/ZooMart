import React, { useState, useEffect } from 'react';
import {
  StyleSheet,
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Image,
  TextInput,
  SafeAreaView,
  StatusBar,
  RefreshControl,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../navigation/types';
import { THEME } from '../../constants/theme';
import { Card } from '../../components/Card';
import { useAppDispatch, useAppSelector } from '../../hooks/useRedux';
import { setSelectedCategory, setSearchQuery, setProducts, setLoading, setError } from '../../store/slices/productSlice';
import Icon from 'react-native-vector-icons/Feather';
import { fetchListingsFromFirestore } from '../../services/firebaseService';
import { getImageSource } from '../../constants/images';

type Props = any;

const CATEGORY_EMOJIS: Record<string, string> = {
  All: '🌐 All',
  Goats: '🐐 Goats',
  Sheep: '🐑 Sheep',
  Cows: '🐄 Cows',
  Buffalo: '🐃 Buffalo',
  Camel: '🐫 Camel',
};

export const HomeScreen: React.FC<Props> = ({ navigation }) => {
  const dispatch = useAppDispatch();
  const { products, categories, selectedCategory, preferredCategory, searchQuery } = useAppSelector(
    (state) => state.products
  );
  const user = useAppSelector((state) => state.auth.user);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    const loadListings = async () => {
      dispatch(setLoading(true));
      try {
        const dbListings = await fetchListingsFromFirestore();
        dispatch(setProducts(dbListings));
      } catch (err: any) {
        dispatch(setError(err.message || 'Failed to fetch listings'));
      }
    };
    loadListings();
  }, [dispatch]);

  const onRefresh = async () => {
    setRefreshing(true);
    try {
      const dbListings = await fetchListingsFromFirestore();
      dispatch(setProducts(dbListings));
    } catch (err: any) {
      console.warn('Refresh fetch failed:', err);
    } finally {
      setRefreshing(false);
    }
  };

  // 1. Filter products based on selected category chip & search input
  const filteredProducts = products.filter((product) => {
    const matchesCategory =
      selectedCategory === 'All' || product.category === selectedCategory;
    const matchesSearch =
      product.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      product.breed.toLowerCase().includes(searchQuery.toLowerCase()) ||
      product.sellerLocation.toLowerCase().includes(searchQuery.toLowerCase()) ||
      product.description.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  // 2. Separate into Featured, Latest, and Nearby listings
  const featuredListings = filteredProducts.filter((p) => p.isFeatured);
  
  const latestListings = [...filteredProducts].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );

  const nearbyListings = [...filteredProducts].sort(
    (a, b) => (a.distance ?? 999) - (b.distance ?? 999)
  );

  const renderFeaturedItem = (item: any) => (
    <Card
      key={`featured-${item.id}`}
      onPress={() => navigation.navigate('ProductDetail', { productId: item.id })}
      style={styles.featuredCard}
    >
      <View style={styles.imageWrapper}>
        <Image source={getImageSource(item.image, item.category)} style={styles.featuredImage} />
        <View style={styles.featuredTag}>
          <Text style={styles.featuredTagText}>FEATURED</Text>
        </View>
      </View>
      <View style={styles.featuredInfo}>
        <Text style={styles.featuredPrice}>${item.price}</Text>
        <Text style={styles.featuredTitle} numberOfLines={1}>
          {item.title}
        </Text>
        <Text style={styles.featuredBreed} numberOfLines={1}>
          {item.breed} • {item.weight} kg
        </Text>
        <View style={styles.cardLocationRow}>
          <Icon name="map-pin" size={11} color={THEME.colors.textLight} />
          <Text style={styles.cardLocationText} numberOfLines={1}>
            {item.sellerLocation}
          </Text>
        </View>
      </View>
    </Card>
  );

  const renderLatestItem = (item: any) => (
    <View key={`latest-${item.id}`} style={styles.gridCardWrapper}>
      <Card
        onPress={() => navigation.navigate('ProductDetail', { productId: item.id })}
        style={styles.latestCard}
      >
        <Image source={getImageSource(item.image, item.category)} style={styles.latestImage} />
        <View style={styles.latestInfo}>
          <Text style={styles.latestPrice}>${item.price}</Text>
          <Text style={styles.latestTitle} numberOfLines={1}>
            {item.title}
          </Text>
          <Text style={styles.latestSpecs} numberOfLines={1}>
            {item.breed} • {item.weight}kg
          </Text>
          <View style={styles.sellerRow}>
            <Icon name="user" size={10} color={THEME.colors.textMuted} />
            <Text style={styles.sellerName} numberOfLines={1}>
              {item.sellerName}
            </Text>
          </View>
          <View style={styles.cardLocationRow}>
            <Icon name="map-pin" size={10} color={THEME.colors.textLight} />
            <Text style={styles.cardLocationText} numberOfLines={1}>
              {item.sellerLocation}
            </Text>
          </View>
        </View>
      </Card>
    </View>
  );

  const renderNearbyItem = (item: any) => (
    <Card
      key={`nearby-${item.id}`}
      onPress={() => navigation.navigate('ProductDetail', { productId: item.id })}
      style={styles.nearbyCard}
      variant="outlined"
    >
      <Image source={getImageSource(item.image, item.category)} style={styles.nearbyImage} />
      <View style={styles.nearbyInfo}>
        <View style={styles.nearbyHeaderRow}>
          <Text style={styles.nearbyPrice}>${item.price}</Text>
          <View style={styles.distanceBadge}>
            <Text style={styles.distanceBadgeText}>{item.distance} km away</Text>
          </View>
        </View>
        <Text style={styles.nearbyTitle} numberOfLines={1}>
          {item.title}
        </Text>
        <Text style={styles.nearbySpecs} numberOfLines={1}>
          Breed: {item.breed} • Weight: {item.weight} kg
        </Text>
        <View style={styles.nearbyFooter}>
          <Text style={styles.nearbySeller}>Seller: {item.sellerName}</Text>
          <View style={styles.cardLocationRow}>
            <Icon name="map-pin" size={10} color={THEME.colors.textLight} />
            <Text style={styles.cardLocationText} numberOfLines={1}>
              {item.sellerLocation}
            </Text>
          </View>
        </View>
      </View>
    </Card>
  );

  return (
    <SafeAreaView style={styles.safeContainer}>
      <StatusBar barStyle="dark-content" backgroundColor="#FCFCFC" />
      
      {/* 1. Header with Location and Title */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <View style={styles.locationHeaderRow}>
            <Icon name="map-pin" size={15} color={THEME.colors.primary} />
            <Text style={styles.locationText}>{user?.location || 'Austin, TX'}</Text>
            <Icon name="chevron-down" size={12} color={THEME.colors.textLight} style={styles.dropdownIcon} />
          </View>
          <Text style={styles.welcomeSubtitle}>Marketplace for Livestock</Text>
        </View>
        
        <TouchableOpacity
          activeOpacity={0.7}
          onPress={() => navigation.navigate('Main', { screen: 'Profile' })}
          style={styles.profileBtn}
        >
          <Icon name="user" size={18} color={THEME.colors.primary} />
        </TouchableOpacity>
      </View>

      {/* 2. OLX-Style Search Bar */}
      <View style={styles.searchSection}>
        <View style={styles.searchContainer}>
          <Icon name="search" size={18} color={THEME.colors.textLight} style={styles.searchIcon} />
          <TextInput
            placeholder="Search Goats, Sheep, Cows, Buffalo..."
            placeholderTextColor={THEME.colors.textMuted}
            style={styles.searchInput}
            value={searchQuery}
            onChangeText={(val) => dispatch(setSearchQuery(val))}
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity onPress={() => dispatch(setSearchQuery(''))}>
              <Icon name="x" size={18} color={THEME.colors.textLight} style={styles.clearIcon} />
            </TouchableOpacity>
          )}
        </View>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContainer}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[THEME.colors.primary]} />
        }
      >
        {/* 3. Category Chips Row */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.categoriesWrapper}
          contentContainerStyle={styles.categoriesContainer}
        >
          {categories.map((item) => {
            const isSelected = selectedCategory === item;
            return (
              <TouchableOpacity
                key={`cat-${item}`}
                activeOpacity={0.8}
                onPress={() => dispatch(setSelectedCategory(item))}
                style={[
                  styles.categoryBtn,
                  isSelected && styles.categoryBtnSelected,
                ]}
              >
                <Text
                  style={[
                    styles.categoryText,
                    isSelected && styles.categoryTextSelected,
                  ]}
                >
                  {CATEGORY_EMOJIS[item] || item}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        {/* Empty State Check */}
        {filteredProducts.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Icon name="inbox" size={48} color={THEME.colors.textMuted} />
            <Text style={styles.emptyTitle}>No Livestock Found</Text>
            <Text style={styles.emptySubtitle}>Try searching for another breed or adjust your search.</Text>
          </View>
        ) : (
          <>
            {/* 4. Section 1: Featured Listings (Horizontal Scroll) */}
            {featuredListings.length > 0 && (
              <View style={styles.sectionContainer}>
                <View style={styles.sectionHeader}>
                  <Text style={styles.sectionTitle}>Featured Listings</Text>
                  <Icon name="star" size={16} color="#FFB300" style={styles.sectionIcon} />
                </View>
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={styles.featuredScrollContainer}
                >
                  {featuredListings.map(renderFeaturedItem)}
                </ScrollView>
              </View>
            )}

            {/* 5. Section 2: Latest Listings (Two-Column Grid) */}
            {latestListings.length > 0 && (
              <View style={styles.sectionContainer}>
                <View style={styles.sectionHeader}>
                  <Text style={styles.sectionTitle}>Latest Listings</Text>
                  <Text style={styles.sectionBadge}>Freshly Posted</Text>
                </View>
                <View style={styles.gridContainer}>
                  {latestListings.map(renderLatestItem)}
                </View>
              </View>
            )}

            {/* 6. Section 3: Nearby Listings (Vertical List) */}
            {nearbyListings.length > 0 && (
              <View style={styles.sectionContainer}>
                <View style={styles.sectionHeader}>
                  <Text style={styles.sectionTitle}>Nearby Listings</Text>
                  <Icon name="navigation" size={14} color={THEME.colors.primary} style={styles.sectionIcon} />
                </View>
                <View style={styles.nearbyListContainer}>
                  {nearbyListings.map(renderNearbyItem)}
                </View>
              </View>
            )}
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeContainer: {
    flex: 1,
    backgroundColor: '#FCFCFC',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: THEME.spacing.lg,
    paddingTop: THEME.spacing.md,
    paddingBottom: THEME.spacing.xs,
  },
  headerLeft: {
    flex: 1,
  },
  locationHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  locationText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1A1A1A',
    marginLeft: 4,
  },
  dropdownIcon: {
    marginLeft: 4,
    marginTop: 2,
  },
  welcomeSubtitle: {
    fontSize: 12,
    color: '#757575',
    marginTop: 2,
    fontWeight: '500',
  },
  profileBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: THEME.colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    ...THEME.shadows.light,
  },
  searchSection: {
    paddingHorizontal: THEME.spacing.lg,
    marginVertical: THEME.spacing.sm,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    paddingHorizontal: THEME.spacing.md,
    height: 52,
    borderWidth: 1.5,
    borderColor: '#EFEFEF',
    ...THEME.shadows.light,
  },
  searchIcon: {
    marginRight: THEME.spacing.sm,
  },
  searchInput: {
    flex: 1,
    height: '100%',
    color: '#1A1A1A',
    fontSize: THEME.fontSizes.md,
    fontWeight: '500',
  },
  clearIcon: {
    marginLeft: THEME.spacing.sm,
  },
  scrollContainer: {
    paddingBottom: 120, // Tab navigator spacer
  },
  categoriesWrapper: {
    marginVertical: THEME.spacing.sm,
    maxHeight: 45,
  },
  categoriesContainer: {
    paddingHorizontal: THEME.spacing.lg,
    alignItems: 'center',
  },
  categoryBtn: {
    paddingHorizontal: THEME.spacing.lg,
    paddingVertical: THEME.spacing.xs + 2,
    borderRadius: 20,
    backgroundColor: '#FFFFFF',
    marginRight: THEME.spacing.sm,
    borderWidth: 1.5,
    borderColor: '#EFEFEF',
  },
  categoryBtnSelected: {
    backgroundColor: THEME.colors.primary,
    borderColor: THEME.colors.primary,
  },
  categoryText: {
    fontSize: 13,
    color: '#616161',
    fontWeight: '600',
  },
  categoryTextSelected: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: THEME.spacing.huge,
    paddingHorizontal: THEME.spacing.xl,
  },
  emptyTitle: {
    fontSize: THEME.fontSizes.lg,
    fontWeight: THEME.fontWeights.bold,
    color: '#1A1A1A',
    marginTop: THEME.spacing.md,
  },
  emptySubtitle: {
    fontSize: THEME.fontSizes.sm,
    color: '#757575',
    textAlign: 'center',
    marginTop: THEME.spacing.xs,
  },
  sectionContainer: {
    marginTop: THEME.spacing.lg,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: THEME.spacing.lg,
    marginBottom: THEME.spacing.md,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#1A1A1A',
  },
  sectionIcon: {
    marginLeft: 6,
  },
  sectionBadge: {
    fontSize: 11,
    fontWeight: '700',
    color: THEME.colors.primary,
    backgroundColor: THEME.colors.primaryLight,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    overflow: 'hidden',
  },
  featuredScrollContainer: {
    paddingHorizontal: THEME.spacing.lg,
  },
  featuredCard: {
    width: 190,
    marginRight: THEME.spacing.md,
    borderRadius: 18,
    borderWidth: 1.5,
    borderColor: '#EFEFEF',
    backgroundColor: '#FFFFFF',
  },
  imageWrapper: {
    width: '100%',
    height: 115,
    overflow: 'hidden',
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
  },
  featuredImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  featuredTag: {
    position: 'absolute',
    top: 8,
    left: 8,
    backgroundColor: '#FFB300',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  featuredTagText: {
    color: '#FFFFFF',
    fontSize: 8,
    fontWeight: '800',
  },
  featuredInfo: {
    padding: THEME.spacing.sm,
  },
  featuredPrice: {
    fontSize: 16,
    fontWeight: '800',
    color: '#2E7D32',
  },
  featuredTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: '#1A1A1A',
    marginTop: 2,
  },
  featuredBreed: {
    fontSize: 11,
    color: '#757575',
    marginTop: 2,
    fontWeight: '500',
  },
  cardLocationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 6,
  },
  cardLocationText: {
    fontSize: 10,
    color: '#9E9E9E',
    marginLeft: 3,
    flex: 1,
  },
  gridContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: THEME.spacing.md,
  },
  gridCardWrapper: {
    width: '50%',
    paddingHorizontal: 6,
    marginBottom: THEME.spacing.md,
  },
  latestCard: {
    width: '100%',
    borderRadius: 18,
    borderWidth: 1.5,
    borderColor: '#EFEFEF',
    backgroundColor: '#FFFFFF',
  },
  latestImage: {
    width: '100%',
    height: 115,
    resizeMode: 'cover',
  },
  latestInfo: {
    padding: THEME.spacing.sm,
  },
  latestPrice: {
    fontSize: 16,
    fontWeight: '800',
    color: '#2E7D32',
  },
  latestTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: '#1A1A1A',
    marginTop: 2,
  },
  latestSpecs: {
    fontSize: 11,
    color: '#757575',
    marginTop: 2,
    fontWeight: '500',
  },
  sellerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 6,
  },
  sellerName: {
    fontSize: 10,
    color: '#616161',
    marginLeft: 3,
    fontWeight: '600',
    flex: 1,
  },
  nearbyListContainer: {
    paddingHorizontal: THEME.spacing.lg,
  },
  nearbyCard: {
    flexDirection: 'row',
    padding: THEME.spacing.sm,
    borderRadius: 18,
    borderWidth: 1.5,
    borderColor: '#EFEFEF',
    backgroundColor: '#FFFFFF',
    marginBottom: THEME.spacing.sm,
    height: 110,
    alignItems: 'center',
  },
  nearbyImage: {
    width: 90,
    height: '100%',
    borderRadius: 12,
    resizeMode: 'cover',
  },
  nearbyInfo: {
    flex: 1,
    paddingLeft: 12,
    justifyContent: 'space-between',
    height: '100%',
  },
  nearbyHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  nearbyPrice: {
    fontSize: 16,
    fontWeight: '800',
    color: '#2E7D32',
  },
  distanceBadge: {
    backgroundColor: THEME.colors.primaryLight,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  distanceBadgeText: {
    color: THEME.colors.primary,
    fontSize: 9,
    fontWeight: '700',
  },
  nearbyTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: '#1A1A1A',
  },
  nearbySpecs: {
    fontSize: 11,
    color: '#757575',
    fontWeight: '500',
  },
  nearbyFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: '#F5F5F5',
    paddingTop: 4,
  },
  nearbySeller: {
    fontSize: 10,
    color: '#616161',
    fontWeight: '600',
    flex: 1,
    marginRight: 6,
  },
});

export default HomeScreen;
