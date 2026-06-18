import React, { useState } from 'react';
import {
  StyleSheet,
  View,
  Text,
  Image,
  ScrollView,
  SafeAreaView,
  Linking,
  Alert,
  Share,
  TouchableOpacity,
  Dimensions,
  StatusBar,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../navigation/types';
import { THEME } from '../../constants/theme';
import { Header } from '../../components/Header';
import { useAppSelector, useAppDispatch } from '../../hooks/useRedux';
import Icon from 'react-native-vector-icons/Feather';
import { toggleFavorite } from '../../store/slices/productSlice';
import { isFirebaseConnected } from '../../services/firebase';
import { storage } from '../../services/storage';
import { syncFavoritesToFirestore } from '../../services/firebaseService';
import { getImageSource } from '../../constants/images';

type Props = NativeStackScreenProps<RootStackParamList, 'ProductDetail'>;

const { width } = Dimensions.get('window');

export const ProductDetailScreen: React.FC<Props> = ({ route, navigation }) => {
  const { productId } = route.params;
  const product = useAppSelector((state) =>
    state.products.products.find((p) => p.id === productId)
  );

  const dispatch = useAppDispatch();
  const user = useAppSelector((state) => state.auth.user);
  const favorites = useAppSelector((state) => state.products.favorites);
  const isSaved = favorites.includes(productId);
  const [activeIndex, setActiveIndex] = useState(0);

  if (!product) {
    return (
      <SafeAreaView style={styles.safeContainer}>
        <Header title="Product Not Found" showBackButton onBackPress={() => navigation.goBack()} />
        <View style={styles.errorContainer}>
          <Icon name="alert-circle" size={48} color={THEME.colors.error} />
          <Text style={styles.errorText}>We couldn't find the requested product listing.</Text>
        </View>
      </SafeAreaView>
    );
  }

  // Use custom uploaded images if present; otherwise, compile mock images
  const carouselImages = product.images && product.images.length > 0
    ? product.images
    : [
        product.image,
        product.category === 'Goats'
          ? 'https://images.unsplash.com/photo-1524024973431-2ad916746881?auto=format&fit=crop&q=80&w=600'
          : product.category === 'Sheep'
          ? 'https://images.unsplash.com/photo-1516467508483-a7212febe31a?auto=format&fit=crop&q=80&w=600'
          : product.category === 'Cows'
          ? 'https://images.unsplash.com/photo-1589923188900-85dae440047b?auto=format&fit=crop&q=80&w=600'
          : product.category === 'Buffalo'
          ? 'https://images.unsplash.com/photo-1551884831-b590d509fa65?auto=format&fit=crop&q=80&w=600'
          : 'https://images.unsplash.com/photo-1542385151-efd9000785a0?auto=format&fit=crop&q=80&w=600', // Camel
        
        product.category === 'Goats'
          ? 'https://images.unsplash.com/photo-1533048347194-2b31a89c8941?auto=format&fit=crop&q=80&w=600'
          : product.category === 'Sheep'
          ? 'https://images.unsplash.com/photo-1456534231849-7d5fcd82d77b?auto=format&fit=crop&q=80&w=600'
          : product.category === 'Cows'
          ? 'https://images.unsplash.com/photo-1545464197-c81b22e1b12b?auto=format&fit=crop&q=80&w=600'
          : product.category === 'Buffalo'
          ? 'https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&q=80&w=600'
          : 'https://images.unsplash.com/photo-1507608869274-d3177c8bb4c7?auto=format&fit=crop&q=80&w=600', // Camel
      ];

  const handleScroll = (event: any) => {
    const slideSize = event.nativeEvent.layoutMeasurement.width;
    const offset = event.nativeEvent.contentOffset.x;
    const index = Math.round(offset / slideSize);
    if (index !== activeIndex) {
      setActiveIndex(index);
    }
  };

  const handleCallSeller = () => {
    const phoneUrl = `tel:${product.sellerPhone}`;
    Linking.canOpenURL(phoneUrl)
      .then((supported) => {
        if (supported) {
          Linking.openURL(phoneUrl);
        } else {
          Alert.alert('Unable to Call', 'Direct calling is not supported on this device.');
        }
      })
      .catch((err) => console.error('Error opening dialer:', err));
  };

  const handleWhatsApp = () => {
    const sanitizedNumber = product.sellerPhone.replace(/[^0-9]/g, '');
    const message = `Hello ${product.sellerName}, I am interested in your listing "${product.title}" (${product.breed}, ${product.weight}kg) on ZooMart. Is it still available?`;
    const encodedMsg = encodeURIComponent(message);
    const waUrl = `whatsapp://send?phone=${sanitizedNumber}&text=${encodedMsg}`;
    
    Linking.canOpenURL(waUrl)
      .then((supported) => {
        if (supported) {
          Linking.openURL(waUrl);
        } else {
          // Fallback to WhatsApp Web link in browser
          Linking.openURL(`https://wa.me/${sanitizedNumber}?text=${encodedMsg}`);
        }
      })
      .catch((err) => console.error('Error opening WhatsApp:', err));
  };

  const handleShare = async () => {
    try {
      const shareMessage = `ZooMart Livestock Listing:\n\n${product.title}\nBreed: ${product.breed}\nWeight: ${product.weight} kg\nPrice: $${product.price}\nLocation: ${product.sellerLocation}\n\nContact Seller: ${product.sellerPhone}`;
      await Share.share({
        message: shareMessage,
      });
    } catch (error: any) {
      console.error('Error sharing listing:', error);
    }
  };

  const handleToggleSave = async () => {
    const nextSavedState = !isSaved;
    dispatch(toggleFavorite(product.id));

    const updatedFavorites = nextSavedState
      ? [...favorites, product.id]
      : favorites.filter((id) => id !== product.id);

    await storage.setItem('zoomart_favorites', updatedFavorites);

    if (user && isFirebaseConnected()) {
      try {
        await syncFavoritesToFirestore(user.uid, updatedFavorites);
      } catch (e) {
        console.error('Error syncing favorite toggle:', e);
      }
    }

    Alert.alert(
      nextSavedState ? 'Listing Saved' : 'Listing Removed',
      nextSavedState 
        ? 'This listing has been added to your favorites.' 
        : 'This listing has been removed from your favorites.'
    );
  };

  return (
    <SafeAreaView style={styles.safeContainer}>
      <StatusBar barStyle="dark-content" backgroundColor="#FCFCFC" />
      <Header title="Listing Details" showBackButton onBackPress={() => navigation.goBack()} />

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        
        {/* 1. Image Carousel Slider */}
        <View style={styles.carouselContainer}>
          <ScrollView
            horizontal
            pagingEnabled
            showsHorizontalScrollIndicator={false}
            onScroll={handleScroll}
            scrollEventThrottle={16}
            style={styles.carouselScrollView}
          >
            {carouselImages.map((uri, index) => (
              <Image key={`slide-${index}`} source={getImageSource(uri, product.category)} style={styles.carouselImage} />
            ))}
          </ScrollView>

          {/* Dots Indicator Overlay */}
          <View style={styles.indicatorContainer}>
            {carouselImages.map((_, index) => (
              <View
                key={`dot-${index}`}
                style={[
                  styles.indicatorDot,
                  activeIndex === index && styles.indicatorDotActive,
                ]}
              />
            ))}
          </View>

          {/* Optional Video Play Button Overlay */}
          {!!product.video && (
            <TouchableOpacity
              activeOpacity={0.85}
              onPress={() => {
                if (product.video) {
                  Linking.openURL(product.video).catch(() =>
                    Alert.alert('Error', 'Unable to play video on this device.')
                  );
                }
              }}
              style={styles.playVideoOverlayBtn}
            >
              <Icon name="play" size={14} color="#FFFFFF" />
              <Text style={styles.playVideoText}>Play Video</Text>
            </TouchableOpacity>
          )}
        </View>

        {/* 2. Primary Details Section */}
        <View style={styles.mainInfoSection}>
          <View style={styles.titlePriceRow}>
            <Text style={styles.titleText}>{product.title}</Text>
            <Text style={styles.priceText}>${product.price}</Text>
          </View>

          <View style={styles.metaRow}>
            <View style={styles.categoryBadge}>
              <Text style={styles.categoryBadgeText}>{product.category.toUpperCase()}</Text>
            </View>
            <View style={styles.locationBadge}>
              <Icon name="map-pin" size={12} color={THEME.colors.textLight} />
              <Text style={styles.locationBadgeText}>{product.sellerLocation}</Text>
            </View>
          </View>
        </View>

        {/* 3. Specifications Card Grid */}
        <View style={styles.sectionContainer}>
          <Text style={styles.sectionTitle}>Animal Information</Text>
          <View style={styles.specsGrid}>
            <View style={styles.specBox}>
              <Icon name="tag" size={16} color={THEME.colors.primary} style={styles.specIcon} />
              <Text style={styles.specLabel}>Breed</Text>
              <Text style={styles.specValue} numberOfLines={1}>{product.breed}</Text>
            </View>

            <View style={styles.specBox}>
              <Icon name="activity" size={16} color={THEME.colors.primary} style={styles.specIcon} />
              <Text style={styles.specLabel}>Weight</Text>
              <Text style={styles.specValue}>{product.weight} kg</Text>
            </View>

            <View style={styles.specBox}>
              <Icon name="calendar" size={16} color={THEME.colors.primary} style={styles.specIcon} />
              <Text style={styles.specLabel}>Age</Text>
              <Text style={styles.specValue}>{product.age}</Text>
            </View>

            <View style={styles.specBox}>
              <Icon name="eye" size={16} color={THEME.colors.primary} style={styles.specIcon} />
              <Text style={styles.specLabel}>Color</Text>
              <Text style={styles.specValue} numberOfLines={1}>{product.color}</Text>
            </View>
          </View>
        </View>

        {/* 4. Description Box */}
        <View style={styles.sectionContainer}>
          <Text style={styles.sectionTitle}>Description</Text>
          <View style={styles.descriptionCard}>
            <Text style={styles.descriptionText}>{product.description}</Text>
          </View>
        </View>

        {/* 5. Seller Profile Card */}
        <View style={styles.sectionContainer}>
          <Text style={styles.sectionTitle}>Seller Details</Text>
          <View style={styles.sellerCard}>
            <View style={styles.sellerAvatarCircle}>
              <Text style={styles.sellerInitial}>
                {product.sellerName.charAt(0).toUpperCase()}
              </Text>
            </View>
            <View style={styles.sellerInfoCol}>
              <View style={styles.sellerNameRow}>
                <Text style={styles.sellerName}>{product.sellerName}</Text>
                <View style={styles.verifiedBadge}>
                  <Icon name="check" size={10} color="#FFFFFF" />
                </View>
              </View>
              <Text style={styles.sellerSubtitle}>Active ZooMart Farmer</Text>
              <View style={styles.sellerLocationRow}>
                <Icon name="map-pin" size={12} color={THEME.colors.textLight} />
                <Text style={styles.sellerLocationText}>{product.sellerLocation}</Text>
              </View>
            </View>
          </View>
        </View>

      </ScrollView>

      {/* 6. Sticky Bottom Action Bar */}
      <View style={styles.bottomActionBar}>
        <View style={styles.utilityButtonsRow}>
          <TouchableOpacity 
            activeOpacity={0.7} 
            onPress={handleToggleSave} 
            style={[styles.circleActionBtn, isSaved && styles.circleActionBtnActive]}
          >
            <Icon 
              name="heart" 
              size={20} 
              color={isSaved ? THEME.colors.error : THEME.colors.text} 
              style={isSaved && styles.heartFilled}
            />
          </TouchableOpacity>

          <TouchableOpacity 
            activeOpacity={0.7} 
            onPress={handleShare} 
            style={styles.circleActionBtn}
          >
            <Icon name="share-2" size={20} color={THEME.colors.text} />
          </TouchableOpacity>
        </View>

        <View style={styles.contactButtonsRow}>
          <TouchableOpacity 
            activeOpacity={0.8} 
            onPress={handleCallSeller} 
            style={styles.callActionButton}
          >
            <Icon name="phone" size={16} color={THEME.colors.primary} />
            <Text style={styles.callActionText}>Call</Text>
          </TouchableOpacity>

          <TouchableOpacity 
            activeOpacity={0.8} 
            onPress={handleWhatsApp} 
            style={styles.whatsappActionButton}
          >
            <Icon name="message-circle" size={16} color="#FFFFFF" />
            <Text style={styles.whatsappActionText}>WhatsApp</Text>
          </TouchableOpacity>
        </View>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeContainer: {
    flex: 1,
    backgroundColor: '#FCFCFC',
  },
  scrollContent: {
    paddingBottom: 130, // Spacer for bottom navigation action bar
  },
  errorContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: THEME.spacing.xl,
  },
  errorText: {
    fontSize: THEME.fontSizes.md,
    color: THEME.colors.textLight,
    textAlign: 'center',
    marginTop: THEME.spacing.md,
  },
  carouselContainer: {
    width: width,
    height: 290,
    position: 'relative',
    backgroundColor: '#E0E0E0',
  },
  carouselScrollView: {
    flex: 1,
  },
  carouselImage: {
    width: width,
    height: '100%',
    resizeMode: 'cover',
  },
  indicatorContainer: {
    position: 'absolute',
    bottom: 16,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  indicatorDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: 'rgba(255, 255, 255, 0.5)',
    marginHorizontal: 4,
  },
  indicatorDotActive: {
    backgroundColor: '#FFFFFF',
    width: 14,
    height: 6,
    borderRadius: 3,
  },
  mainInfoSection: {
    paddingHorizontal: THEME.spacing.lg,
    paddingTop: THEME.spacing.lg,
    paddingBottom: THEME.spacing.sm,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1.5,
    borderBottomColor: '#F5F5F5',
  },
  titlePriceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  titleText: {
    flex: 1,
    fontSize: 20,
    fontWeight: '800',
    color: '#1A1A1A',
    marginRight: THEME.spacing.md,
  },
  priceText: {
    fontSize: 24,
    fontWeight: '900',
    color: '#2E7D32',
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: THEME.spacing.md,
  },
  categoryBadge: {
    backgroundColor: THEME.colors.primaryLight,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
    marginRight: THEME.spacing.md,
  },
  categoryBadgeText: {
    color: THEME.colors.primary,
    fontSize: 10,
    fontWeight: '800',
  },
  locationBadge: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  locationBadgeText: {
    fontSize: 12,
    color: '#757575',
    marginLeft: 4,
    fontWeight: '500',
  },
  sectionContainer: {
    marginTop: THEME.spacing.lg,
    paddingHorizontal: THEME.spacing.lg,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: '#1A1A1A',
    marginBottom: THEME.spacing.sm,
  },
  specsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  specBox: {
    width: '48%',
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: '#EFEFEF',
    padding: THEME.spacing.md,
    marginBottom: THEME.spacing.md,
    ...THEME.shadows.light,
  },
  specIcon: {
    marginBottom: 8,
  },
  specLabel: {
    fontSize: 11,
    color: '#9E9E9E',
    fontWeight: '600',
  },
  specValue: {
    fontSize: 14,
    fontWeight: '700',
    color: '#1A1A1A',
    marginTop: 2,
  },
  descriptionCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: '#EFEFEF',
    padding: THEME.spacing.md,
    ...THEME.shadows.light,
  },
  descriptionText: {
    fontSize: 14,
    color: '#424242',
    lineHeight: 22,
    fontWeight: '500',
  },
  sellerCard: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    borderWidth: 1.5,
    borderColor: '#EFEFEF',
    padding: THEME.spacing.md,
    alignItems: 'center',
    ...THEME.shadows.light,
  },
  sellerAvatarCircle: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: THEME.colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: THEME.spacing.md,
  },
  sellerInitial: {
    color: '#FFFFFF',
    fontSize: 20,
    fontWeight: '800',
  },
  sellerInfoCol: {
    flex: 1,
  },
  sellerNameRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  sellerName: {
    fontSize: 15,
    fontWeight: '800',
    color: '#1A1A1A',
  },
  verifiedBadge: {
    width: 14,
    height: 14,
    borderRadius: 7,
    backgroundColor: THEME.colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 6,
  },
  sellerSubtitle: {
    fontSize: 11,
    color: '#757575',
    fontWeight: '500',
    marginTop: 2,
  },
  sellerLocationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
  },
  sellerLocationText: {
    fontSize: 11,
    color: '#9E9E9E',
    marginLeft: 3,
    fontWeight: '500',
  },
  bottomActionBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1.5,
    borderTopColor: '#F5F5F5',
    paddingHorizontal: THEME.spacing.lg,
    paddingVertical: THEME.spacing.md,
    alignItems: 'center',
    justifyContent: 'space-between',
    ...THEME.shadows.heavy,
  },
  utilityButtonsRow: {
    flexDirection: 'row',
    width: '30%',
    justifyContent: 'space-between',
  },
  circleActionBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#F5F5F5',
    alignItems: 'center',
    justifyContent: 'center',
  },
  circleActionBtnActive: {
    backgroundColor: '#FFEBEE',
  },
  heartFilled: {
    // Styling placeholder for filled state
  },
  contactButtonsRow: {
    flexDirection: 'row',
    width: '66%',
    justifyContent: 'space-between',
  },
  callActionButton: {
    flexDirection: 'row',
    flex: 1.1,
    height: 46,
    borderRadius: 23,
    borderWidth: 1.5,
    borderColor: THEME.colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 8,
  },
  callActionText: {
    color: THEME.colors.primary,
    fontSize: 14,
    fontWeight: '700',
    marginLeft: 6,
  },
  whatsappActionButton: {
    flexDirection: 'row',
    flex: 1.3,
    height: 46,
    borderRadius: 23,
    backgroundColor: '#25D366', // WhatsApp Brand Color
    alignItems: 'center',
    justifyContent: 'center',
  },
  whatsappActionText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
    marginLeft: 6,
  },
  playVideoOverlayBtn: {
    position: 'absolute',
    top: 16,
    right: 16,
    backgroundColor: 'rgba(0, 0, 0, 0.75)',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.3)',
    ...THEME.shadows.light,
  },
  playVideoText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '800',
    marginLeft: 6,
  },
});

export default ProductDetailScreen;
