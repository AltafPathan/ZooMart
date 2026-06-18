import React, { useState } from 'react';
import {
  StyleSheet,
  View,
  Text,
  ScrollView,
  SafeAreaView,
  TouchableOpacity,
  Image,
  KeyboardAvoidingView,
  Platform,
  Alert,
  ActivityIndicator,
  Modal,
  FlatList,
} from 'react-native';
import { useForm, Controller } from 'react-hook-form';
import { useAppDispatch, useAppSelector } from '../../hooks/useRedux';
import { addProduct } from '../../store/slices/productSlice';
import { THEME } from '../../constants/theme';
import { Input } from '../../components/Input';
import { Button } from '../../components/Button';
import { Header } from '../../components/Header';
import { launchImageLibrary } from 'react-native-image-picker';
import Icon from 'react-native-vector-icons/Feather';
import { isFirebaseConnected, firebaseFirestore } from '../../services/firebase';
import { uploadFileToStorage } from '../../services/storage';
import { parseFirebaseError } from '../../services/firebaseService';

export const AddProductScreen = ({ navigation }: any) => {
  const dispatch = useAppDispatch();
  const user = useAppSelector((state) => state.auth.user);
  
  // Media State
  const [images, setImages] = useState<string[]>([]);
  const [video, setVideo] = useState<string | null>(null);
  const [videoName, setVideoName] = useState<string | null>(null);
  const [videoSize, setVideoSize] = useState<string | null>(null);
  
  // Upload Loading State
  const [loading, setLoading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadingItem, setUploadingItem] = useState('');

  const {
    control,
    handleSubmit,
    setValue,
    reset,
    formState: { errors },
  } = useForm({
    defaultValues: {
      title: '',
      breed: '',
      weight: '',
      age: '',
      color: '',
      description: '',
      price: '',
      category: 'Goats',
      sellerPhone: user?.phone || '',
      sellerLocation: user?.location || '',
    },
  });

  const selectPhotos = () => {
    const remainingSlots = 5 - images.length;
    if (remainingSlots <= 0) {
      Alert.alert('Limit Reached', 'You can upload up to 5 images.');
      return;
    }

    launchImageLibrary(
      {
        mediaType: 'photo',
        quality: 0.8,
        includeBase64: false,
        selectionLimit: remainingSlots,
      },
      (response) => {
        if (response.didCancel) {
          console.log('User cancelled image picker');
        } else if (response.errorCode) {
          console.log('ImagePicker Error: ', response.errorMessage);
          Alert.alert('Error', 'Unable to pick image. Please try again.');
        } else if (response.assets && response.assets.length > 0) {
          const uris = response.assets
            .map((asset) => asset.uri)
            .filter((uri): uri is string => !!uri);
          setImages((prev) => [...prev, ...uris].slice(0, 5));
        }
      }
    );
  };

  const removeImage = (indexToRemove: number) => {
    setImages((prev) => prev.filter((_, index) => index !== indexToRemove));
  };

  const selectVideo = () => {
    launchImageLibrary(
      {
        mediaType: 'video',
        quality: 0.8,
        includeBase64: false,
      },
      (response) => {
        if (response.didCancel) {
          console.log('User cancelled video picker');
        } else if (response.errorCode) {
          console.log('ImagePicker Error: ', response.errorMessage);
          Alert.alert('Error', 'Unable to pick video. Please try again.');
        } else if (response.assets && response.assets.length > 0) {
          const asset = response.assets[0];
          if (asset.uri) {
            setVideo(asset.uri);
            setVideoName(asset.fileName || 'video.mp4');
            const sizeInMB = asset.fileSize
              ? (asset.fileSize / (1024 * 1024)).toFixed(2) + ' MB'
              : 'Unknown size';
            setVideoSize(sizeInMB);
          }
        }
      }
    );
  };

  const removeVideo = () => {
    setVideo(null);
    setVideoName(null);
    setVideoSize(null);
  };

  const onSubmit = async (data: any) => {
    if (images.length === 0) {
      Alert.alert('Images Required', 'Please upload at least one photo of the animal.');
      return;
    }

    setLoading(true);
    setUploadProgress(0);

    const priceNum = parseFloat(data.price);
    const weightNum = parseFloat(data.weight) || 0;
    if (isNaN(priceNum) || priceNum <= 0) {
      Alert.alert('Invalid Price', 'Please enter a valid positive price.');
      setLoading(false);
      return;
    }

    const listingId = 'prod_' + Date.now();
    const uploadedImages: string[] = [];
    let uploadedVideo: string | undefined = undefined;

    const totalUploads = images.length + (video ? 1 : 0);
    const itemProgresses: Record<string, number> = {};

    // Initialize progress tracking map
    for (let i = 0; i < images.length; i++) {
      itemProgresses[`image_${i}`] = 0;
    }
    if (video) {
      itemProgresses['video'] = 0;
    }

    const updateOverallProgress = (itemId: string, itemProg: number) => {
      itemProgresses[itemId] = itemProg;
      let totalProgressSum = 0;
      Object.keys(itemProgresses).forEach((key) => {
        totalProgressSum += itemProgresses[key];
      });
      const overall = Math.round(totalProgressSum / totalUploads);
      setUploadProgress(overall);
    };

    try {
      // 1. Upload Images
      for (let i = 0; i < images.length; i++) {
        const localUri = images[i];
        setUploadingItem(`Uploading Photo ${i + 1} of ${images.length}...`);
        const itemId = `image_${i}`;
        
        const storagePath = `listings/${listingId}/image_${i}.jpg`;
        const downloadUrl = await uploadFileToStorage(localUri, storagePath, (prog) => {
          updateOverallProgress(itemId, prog);
        });
        uploadedImages.push(downloadUrl);
      }

      // 2. Upload Video
      if (video) {
        setUploadingItem('Uploading Video...');
        const itemId = 'video';
        const storagePath = `listings/${listingId}/video.mp4`;
        const downloadUrl = await uploadFileToStorage(video, storagePath, (prog) => {
          updateOverallProgress(itemId, prog);
        });
        uploadedVideo = downloadUrl;
      }

      setUploadingItem('Saving listing data...');
      
      const newProduct = {
        id: listingId,
        title: data.title,
        breed: data.breed || 'Unknown',
        weight: weightNum,
        price: priceNum,
        category: data.category,
        image: uploadedImages[0], // Main cover photo
        images: uploadedImages,    // Array of all photo URLs
        video: uploadedVideo,
        sellerId: user?.uid || 'anonymous',
        sellerName: user?.displayName || 'Farmer Seller',
        sellerPhone: data.sellerPhone,
        sellerLocation: data.sellerLocation,
        isFeatured: false,
        distance: Math.floor(Math.random() * 15) + 1, // Simulated distance 1-15 km
        age: data.age || 'Unknown Age',
        color: data.color || 'Unknown Color',
        description: data.description,
        createdAt: new Date().toISOString(),
      };

      const connected = isFirebaseConnected();
      if (connected) {
        await firebaseFirestore().collection('listings').doc(listingId).set(newProduct);
      }
      
      // Save locally to Redux
      dispatch(addProduct(newProduct));

      Alert.alert(
        'Success', 
        connected 
          ? 'Product listing published successfully to ZooMart!' 
          : 'Product listing published locally (Offline Mode)!', 
        [
          {
            text: 'OK',
            onPress: () => {
              reset();
              setImages([]);
              setVideo(null);
              setVideoName(null);
              setVideoSize(null);
              navigation.navigate('Home');
            },
          },
        ]
      );
    } catch (e: any) {
      console.error('Submission Error:', e);
      const errorMsg = parseFirebaseError(e);
      Alert.alert('Publish Error', errorMsg);
    } finally {
      setLoading(false);
      setUploadingItem('');
      setUploadProgress(0);
    }
  };

  const categories = ['Goats', 'Sheep', 'Cows', 'Buffalo', 'Camel'];

  return (
    <SafeAreaView style={styles.safeContainer}>
      <Header title="Sell an Item" />
      <KeyboardAvoidingView
        style={styles.keyboardContainer}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled">
          <View style={styles.formCard}>
            
            {/* 1. Multiple Images Upload */}
            <View style={styles.mediaSectionHeader}>
              <Text style={styles.label}>Photos ({images.length} / 5)</Text>
              <Text style={styles.subLabel}>First image will be the cover photo</Text>
            </View>

            <View style={styles.imagesContainer}>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.imagesScrollView}>
                {images.map((uri, index) => (
                  <View key={`img-${index}`} style={styles.thumbnailWrapper}>
                    <Image source={{ uri }} style={styles.thumbnailImage} />
                    {index === 0 && (
                      <View style={styles.coverBadge}>
                        <Text style={styles.coverBadgeText}>COVER</Text>
                      </View>
                    )}
                    <TouchableOpacity
                      activeOpacity={0.7}
                      onPress={() => removeImage(index)}
                      style={styles.deleteThumbnailBtn}
                    >
                      <Icon name="x" size={12} color="#FFFFFF" />
                    </TouchableOpacity>
                  </View>
                ))}
                {images.length < 5 && (
                  <TouchableOpacity
                    activeOpacity={0.8}
                    onPress={selectPhotos}
                    style={styles.addMoreImagesBox}
                  >
                    <Icon name="camera" size={24} color={THEME.colors.primary} />
                    <Text style={styles.addMoreText}>Add Photo</Text>
                  </TouchableOpacity>
                )}
              </ScrollView>
            </View>

            {/* 2. Optional Video Attachment */}
            <Text style={styles.label}>Optional Video (Max 1)</Text>
            {video ? (
              <View style={styles.videoCard}>
                <View style={styles.videoInfoRow}>
                  <View style={styles.videoIconBox}>
                    <Icon name="video" size={20} color={THEME.colors.primary} />
                  </View>
                  <View style={styles.videoDetailsCol}>
                    <Text style={styles.videoNameText} numberOfLines={1}>
                      {videoName}
                    </Text>
                    <Text style={styles.videoSizeText}>{videoSize}</Text>
                  </View>
                  <TouchableOpacity
                    activeOpacity={0.7}
                    onPress={removeVideo}
                    style={styles.deleteVideoBtn}
                  >
                    <Icon name="trash-2" size={18} color={THEME.colors.error} />
                  </TouchableOpacity>
                </View>
              </View>
            ) : (
              <TouchableOpacity
                activeOpacity={0.8}
                onPress={selectVideo}
                style={styles.videoPickerBox}
              >
                <Icon name="video" size={24} color={THEME.colors.textLight} />
                <View style={styles.videoPickerTextCol}>
                  <Text style={styles.videoPickerTitle}>Attach a video clip</Text>
                  <Text style={styles.videoPickerSubtitle}>Show health, posture & gait (MP4 format)</Text>
                </View>
              </TouchableOpacity>
            )}

            <View style={styles.divider} />

            {/* 3. Form Inputs */}
            <Controller
              control={control}
              name="title"
              rules={{ required: 'Animal title is required' }}
              render={({ field: { onChange, onBlur, value } }) => (
                <Input
                  label="Animal Listing Title"
                  placeholder="e.g. Healthy Boer Goat Buck"
                  value={value}
                  onBlur={onBlur}
                  onChangeText={onChange}
                  error={errors.title?.message}
                />
              )}
            />

            <Controller
              control={control}
              name="breed"
              rules={{ required: 'Breed is required' }}
              render={({ field: { onChange, onBlur, value } }) => (
                <Input
                  label="Breed"
                  placeholder="e.g. Boer, Kamori, Holstein"
                  value={value}
                  onBlur={onBlur}
                  onChangeText={onChange}
                  error={errors.breed?.message}
                />
              )}
            />

            <View style={styles.inputRow}>
              <View style={styles.inputCol}>
                <Controller
                  control={control}
                  name="weight"
                  rules={{ required: 'Weight is required' }}
                  render={({ field: { onChange, onBlur, value } }) => (
                    <Input
                      label="Weight (kg)"
                      placeholder="e.g. 78"
                      keyboardType="numeric"
                      value={value}
                      onBlur={onBlur}
                      onChangeText={onChange}
                      error={errors.weight?.message}
                    />
                  )}
                />
              </View>
              <View style={styles.inputCol}>
                <Controller
                  control={control}
                  name="age"
                  rules={{ required: 'Age is required' }}
                  render={({ field: { onChange, onBlur, value } }) => (
                    <Input
                      label="Age"
                      placeholder="e.g. 18 months"
                      value={value}
                      onBlur={onBlur}
                      onChangeText={onChange}
                      error={errors.age?.message}
                    />
                  )}
                />
              </View>
            </View>

            <Controller
              control={control}
              name="color"
              rules={{ required: 'Color is required' }}
              render={({ field: { onChange, onBlur, value } }) => (
                <Input
                  label="Color"
                  placeholder="e.g. Brown & White, Black"
                  value={value}
                  onBlur={onBlur}
                  onChangeText={onChange}
                  error={errors.color?.message}
                />
              )}
            />

            {/* Category Selector */}
            <Text style={styles.label}>Category</Text>
            <View style={styles.categoryRow}>
              {categories.map((cat) => (
                <Controller
                  key={cat}
                  control={control}
                  name="category"
                  render={({ field: { value, onChange } }) => {
                    const isSelected = value === cat;
                    return (
                      <TouchableOpacity
                        activeOpacity={0.8}
                        onPress={() => onChange(cat)}
                        style={[
                          styles.categorySelectorItem,
                          isSelected && styles.categorySelectorItemSelected,
                        ]}
                      >
                        <Text
                          style={[
                            styles.categorySelectorText,
                            isSelected && styles.categorySelectorTextSelected,
                          ]}
                        >
                          {cat}
                        </Text>
                      </TouchableOpacity>
                    );
                  }}
                />
              ))}
            </View>

            <Controller
              control={control}
              name="price"
              rules={{ required: 'Price is required' }}
              render={({ field: { onChange, onBlur, value } }) => (
                <Input
                  label="Price ($)"
                  placeholder="e.g. 350"
                  keyboardType="numeric"
                  iconName="dollar-sign"
                  value={value}
                  onBlur={onBlur}
                  onChangeText={onChange}
                  error={errors.price?.message}
                />
              )}
            />

            <Controller
              control={control}
              name="sellerPhone"
              rules={{ required: 'Contact phone number is required' }}
              render={({ field: { onChange, onBlur, value } }) => (
                <Input
                  label="Contact Phone"
                  placeholder="e.g. +1 555-123-4567"
                  keyboardType="phone-pad"
                  iconName="phone"
                  value={value}
                  onBlur={onBlur}
                  onChangeText={onChange}
                  error={errors.sellerPhone?.message}
                />
              )}
            />

            <Controller
              control={control}
              name="sellerLocation"
              rules={{ required: 'Location is required' }}
              render={({ field: { onChange, onBlur, value } }) => (
                <Input
                  label="Pickup Location"
                  placeholder="e.g. Austin, TX"
                  iconName="map-pin"
                  value={value}
                  onBlur={onBlur}
                  onChangeText={onChange}
                  error={errors.sellerLocation?.message}
                />
              )}
            />

            <Controller
              control={control}
              name="description"
              rules={{ required: 'Description is required' }}
              render={({ field: { onChange, onBlur, value } }) => (
                <Input
                  label="Description / Details"
                  placeholder="Tell buyers about the vaccine status, organic feeding, health conditions, breeding records, etc."
                  multiline
                  numberOfLines={4}
                  value={value}
                  onBlur={onBlur}
                  onChangeText={onChange}
                  error={errors.description?.message}
                  inputStyle={styles.multilineInput}
                />
              )}
            />

            <Button
              title="Publish Listing"
              onPress={handleSubmit(onSubmit)}
              loading={loading}
              style={styles.submitBtn}
            />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>

      {/* 4. Upload Progress Overlay Modal */}
      <Modal visible={loading} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.progressCard}>
            <ActivityIndicator size="large" color={THEME.colors.primary} />
            <Text style={styles.progressTitle}>Publishing Listing</Text>
            <Text style={styles.progressSubtitle}>{uploadingItem}</Text>
            
            {/* Custom Progress Bar */}
            <View style={styles.progressBarBg}>
              <View style={[styles.progressBarFill, { width: `${uploadProgress}%` }]} />
            </View>
            <Text style={styles.progressPercent}>{uploadProgress}% Completed</Text>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeContainer: {
    flex: 1,
    backgroundColor: THEME.colors.background,
  },
  keyboardContainer: {
    flex: 1,
  },
  scrollContent: {
    padding: THEME.spacing.lg,
    paddingBottom: 120, // Space for tab navigator
  },
  formCard: {
    backgroundColor: THEME.colors.surface,
    borderRadius: THEME.borderRadius.lg,
    padding: THEME.spacing.lg,
    ...THEME.shadows.medium,
  },
  mediaSectionHeader: {
    marginBottom: THEME.spacing.sm,
  },
  label: {
    fontSize: THEME.fontSizes.sm,
    fontWeight: THEME.fontWeights.semibold,
    color: '#1A1A1A',
    marginBottom: THEME.spacing.xs,
    marginLeft: THEME.spacing.xs,
  },
  subLabel: {
    fontSize: 11,
    color: THEME.colors.textLight,
    marginBottom: THEME.spacing.xs,
    marginLeft: THEME.spacing.xs,
  },
  imagesContainer: {
    height: 110,
    marginBottom: THEME.spacing.lg,
  },
  imagesScrollView: {
    flex: 1,
  },
  thumbnailWrapper: {
    width: 90,
    height: 90,
    borderRadius: THEME.borderRadius.md,
    marginRight: THEME.spacing.md,
    position: 'relative',
    borderWidth: 1.5,
    borderColor: '#EFEFEF',
  },
  thumbnailImage: {
    width: '100%',
    height: '100%',
    borderRadius: THEME.borderRadius.md - 2,
    resizeMode: 'cover',
  },
  coverBadge: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: THEME.colors.primary,
    borderBottomLeftRadius: THEME.borderRadius.md - 2,
    borderBottomRightRadius: THEME.borderRadius.md - 2,
    paddingVertical: 2,
    alignItems: 'center',
  },
  coverBadgeText: {
    color: '#FFFFFF',
    fontSize: 8,
    fontWeight: '900',
  },
  deleteThumbnailBtn: {
    position: 'absolute',
    top: -6,
    right: -6,
    backgroundColor: 'rgba(0,0,0,0.6)',
    width: 20,
    height: 20,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#FFFFFF',
  },
  addMoreImagesBox: {
    width: 90,
    height: 90,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: THEME.colors.primary,
    borderRadius: THEME.borderRadius.md,
    backgroundColor: THEME.colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: THEME.spacing.md,
  },
  addMoreText: {
    fontSize: 10,
    color: THEME.colors.primary,
    fontWeight: '700',
    marginTop: 4,
  },
  videoCard: {
    backgroundColor: '#F9F9F9',
    borderRadius: THEME.borderRadius.md,
    borderWidth: 1.5,
    borderColor: '#EFEFEF',
    padding: THEME.spacing.md,
    marginBottom: THEME.spacing.lg,
  },
  videoInfoRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  videoIconBox: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: THEME.colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: THEME.spacing.md,
  },
  videoDetailsCol: {
    flex: 1,
  },
  videoNameText: {
    fontSize: THEME.fontSizes.sm,
    fontWeight: THEME.fontWeights.semibold,
    color: '#1A1A1A',
  },
  videoSizeText: {
    fontSize: 11,
    color: THEME.colors.textLight,
    marginTop: 2,
  },
  deleteVideoBtn: {
    padding: THEME.spacing.xs,
  },
  videoPickerBox: {
    flexDirection: 'row',
    height: 60,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: THEME.colors.border,
    borderRadius: THEME.borderRadius.md,
    backgroundColor: '#FBFBFB',
    alignItems: 'center',
    paddingHorizontal: THEME.spacing.md,
    marginBottom: THEME.spacing.lg,
  },
  videoPickerTextCol: {
    marginLeft: THEME.spacing.md,
    flex: 1,
  },
  videoPickerTitle: {
    fontSize: THEME.fontSizes.sm,
    fontWeight: THEME.fontWeights.semibold,
    color: '#424242',
  },
  videoPickerSubtitle: {
    fontSize: 10,
    color: THEME.colors.textMuted,
    marginTop: 2,
  },
  divider: {
    height: 1.5,
    backgroundColor: '#F5F5F5',
    marginVertical: THEME.spacing.md,
  },
  inputRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  inputCol: {
    width: '48%',
  },
  categoryRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: THEME.spacing.md,
    marginTop: THEME.spacing.xs,
  },
  categorySelectorItem: {
    paddingHorizontal: THEME.spacing.md,
    paddingVertical: 6,
    borderRadius: THEME.borderRadius.md,
    backgroundColor: '#F5F5F5',
    marginRight: THEME.spacing.sm,
    marginBottom: THEME.spacing.sm,
    borderWidth: 1.5,
    borderColor: '#EFEFEF',
  },
  categorySelectorItemSelected: {
    backgroundColor: THEME.colors.primary,
    borderColor: THEME.colors.primary,
  },
  categorySelectorText: {
    fontSize: 12,
    color: '#616161',
    fontWeight: '700',
  },
  categorySelectorTextSelected: {
    color: '#FFFFFF',
  },
  multilineInput: {
    textAlignVertical: 'top',
    height: 100,
    paddingVertical: THEME.spacing.sm,
  },
  submitBtn: {
    marginTop: THEME.spacing.md,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  progressCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 24,
    width: '85%',
    alignItems: 'center',
    ...THEME.shadows.heavy,
  },
  progressTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#1A1A1A',
    marginTop: 16,
  },
  progressSubtitle: {
    fontSize: 13,
    color: THEME.colors.textLight,
    marginTop: 8,
    textAlign: 'center',
  },
  progressBarBg: {
    height: 8,
    backgroundColor: '#ECEFF1',
    borderRadius: 4,
    width: '100%',
    marginTop: 20,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    backgroundColor: THEME.colors.primary,
    borderRadius: 4,
  },
  progressPercent: {
    fontSize: 12,
    fontWeight: '700',
    color: THEME.colors.primary,
    marginTop: 8,
  },
});

export default AddProductScreen;
