import React, { useState } from 'react';
import {
  StyleSheet,
  View,
  Text,
  TouchableOpacity,
  Image,
  FlatList,
  SafeAreaView,
  StatusBar,
  Alert,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../navigation/types';
import { THEME } from '../../constants/theme';
import { storage } from '../../services/storage';
import { useAppDispatch, useAppSelector } from '../../hooks/useRedux';
import { setPreferredCategory } from '../../store/slices/productSlice';
import Icon from 'react-native-vector-icons/Feather';
import { getImageSource } from '../../constants/images';

type Props = NativeStackScreenProps<RootStackParamList, 'CategorySelection'>;

interface CategoryItem {
  id: string;
  name: string;
  image: string;
  description: string;
  accentColor: string;
  bgColor: string;
}

const CATEGORY_DATA: CategoryItem[] = [
  {
    id: 'Goats',
    name: 'Goats',
    image: 'https://images.unsplash.com/photo-1524413840807-0c3cb6fa808d?auto=format&fit=crop&q=80&w=300',
    description: 'Boer, Beetal, Barbari & local breeding breeds',
    accentColor: '#2E7D32',
    bgColor: '#E8F5E9',
  },
  {
    id: 'Sheep',
    name: 'Sheep',
    image: 'https://images.unsplash.com/photo-1484557985045-edf25e08da73?auto=format&fit=crop&q=80&w=300',
    description: 'Wool production and high-yield meat sheep',
    accentColor: '#2196F3',
    bgColor: '#E3F2FD',
  },
  {
    id: 'Cows',
    name: 'Cows',
    image: 'https://images.unsplash.com/photo-1570042225831-d98fa7577f1e?auto=format&fit=crop&q=80&w=300',
    description: 'Dairy Holsteins, Jerseys & premium calves',
    accentColor: '#FF9800',
    bgColor: '#FFF3E0',
  },
  {
    id: 'Buffalo',
    name: 'Buffalo',
    image: 'https://images.unsplash.com/photo-1551884831-b590d509fa65?auto=format&fit=crop&q=80&w=300',
    description: 'Murrah buffaloes & heavy dairy livestock',
    accentColor: '#424242',
    bgColor: '#F5F5F5',
  },
  {
    id: 'Camel',
    name: 'Camel',
    image: 'https://images.unsplash.com/photo-1553901753-215db344677a?auto=format&fit=crop&q=80&w=300',
    description: 'Desert cargo & high-nutrition camel milk breeds',
    accentColor: '#8B4513',
    bgColor: '#EFEBE9',
  },
];

export const CategorySelectionScreen: React.FC<Props> = ({ route, navigation }) => {
  const dispatch = useAppDispatch();
  const currentPreferred = useAppSelector((state) => state.products.preferredCategory);
  
  const isChangePreference = route.params?.isChangePreference ?? false;
  const [selected, setSelected] = useState<string | null>(currentPreferred);
  const [saving, setSaving] = useState(false);

  const handleConfirm = async () => {
    if (!selected) {
      Alert.alert('Selection Required', 'Please select a livestock category to proceed.');
      return;
    }

    setSaving(true);
    try {
      await storage.setItem('zoomart_preferred_category', selected);
      dispatch(setPreferredCategory(selected));

      if (isChangePreference) {
        Alert.alert('Preference Saved', `Your primary interest has been updated to ${selected}.`, [
          { text: 'OK', onPress: () => navigation.goBack() },
        ]);
      } else {
        navigation.reset({
          index: 0,
          routes: [{ name: 'Main' as any }],
        });
      }
    } catch (error) {
      console.error('Failed to save preferred category:', error);
      Alert.alert('Error', 'Unable to save category selection. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  const renderCard = ({ item }: { item: CategoryItem }) => {
    const isSelected = selected === item.id;
    return (
      <TouchableOpacity
        activeOpacity={0.85}
        onPress={() => setSelected(item.id)}
        style={[
          styles.cardWrapper,
          isSelected && styles.cardWrapperSelected,
        ]}
      >
        <View style={[styles.avatarBox, { backgroundColor: item.bgColor }]}>
          <Image source={getImageSource(item.image, item.name)} style={styles.avatarImage} />
        </View>

        <View style={styles.cardContent}>
          <Text style={styles.cardName}>{item.name}</Text>
          <View style={[styles.cardLine, { backgroundColor: item.accentColor }]} />
          <Text style={styles.cardDesc} numberOfLines={2}>
            {item.description}
          </Text>
        </View>

        <View style={styles.radioContainer}>
          <View
            style={[
              styles.radioCircle,
              isSelected && styles.radioCircleSelected,
            ]}
          >
            {isSelected && (
              <Icon name="check" size={10} color="#FFF" style={styles.checkIcon} />
            )}
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  const renderHeader = () => (
    <View style={styles.headerContainer}>
      <View style={styles.topRow}>
        <View style={styles.titleCol}>
          <Text style={styles.welcomeLabel}>Welcome to</Text>
          <View style={styles.brandContainer}>
            <Text style={styles.brandText}>ZooMart</Text>
            <Text style={styles.brandLeaf}>🌿</Text>
          </View>
          <Text style={styles.brandDesc}>
            Your trusted marketplace for quality livestock.
          </Text>
        </View>
        <View style={styles.bannerCol}>
          <Image
            source={require('../../assets/images/welcome_animals.png')}
            style={styles.bannerImage}
          />
        </View>
      </View>

      <View style={styles.sectionHeaderRow}>
        <View style={styles.sectionLine} />
        <View style={styles.sectionTitleContainer}>
          <Text style={styles.sectionEmoji}>🌿</Text>
          <Text style={styles.sectionTitleText}>What are you interested in?</Text>
        </View>
        <View style={styles.sectionLine} />
      </View>
      
      <Text style={styles.sectionSubtitle}>
        Choose your primary livestock category. We will personalize your marketplace experience.
      </Text>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#FCFCFC" />
      {isChangePreference && (
        <View style={styles.backBtnWrapper}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
            <Icon name="arrow-left" size={24} color={THEME.colors.text} />
          </TouchableOpacity>
        </View>
      )}
      
      <View style={styles.content}>
        <FlatList
          data={CATEGORY_DATA}
          keyExtractor={(item) => item.id}
          ListHeaderComponent={renderHeader}
          renderItem={renderCard}
          contentContainerStyle={styles.listContainer}
          showsVerticalScrollIndicator={false}
        />

        <View style={styles.btnSection}>
          <TouchableOpacity
            activeOpacity={0.8}
            onPress={handleConfirm}
            disabled={!selected || saving}
            style={[
              styles.confirmBtn,
              (!selected || saving) && styles.confirmBtnDisabled,
            ]}
          >
            <View style={styles.placeholderBox} />
            <Text style={styles.confirmBtnText}>
              {isChangePreference ? "Save & Apply" : "Confirm & Proceed"}
            </Text>
            <View style={styles.arrowCircle}>
              <Icon name="arrow-right" size={16} color={THEME.colors.primary} />
            </View>
          </TouchableOpacity>
        </View>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FCFCFC',
  },
  content: {
    flex: 1,
  },
  backBtnWrapper: {
    paddingHorizontal: THEME.spacing.lg,
    paddingTop: THEME.spacing.md,
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F5F5F5',
  },
  headerContainer: {
    paddingHorizontal: THEME.spacing.lg,
    paddingTop: THEME.spacing.md,
    paddingBottom: THEME.spacing.md,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: THEME.spacing.xl,
  },
  titleCol: {
    flex: 1.3,
  },
  welcomeLabel: {
    fontSize: 22,
    fontWeight: '600',
    color: '#1A1A1A',
  },
  brandContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
  },
  brandText: {
    fontSize: 34,
    fontWeight: '800',
    color: '#2E7D32',
  },
  brandLeaf: {
    fontSize: 24,
    marginLeft: 6,
  },
  brandDesc: {
    fontSize: 14,
    color: '#757575',
    marginTop: THEME.spacing.sm,
    lineHeight: 20,
  },
  bannerCol: {
    flex: 1,
    alignItems: 'flex-end',
  },
  bannerImage: {
    width: 140,
    height: 140,
    borderRadius: 70,
    resizeMode: 'contain',
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: THEME.spacing.sm,
  },
  sectionLine: {
    flex: 1,
    height: 1,
    backgroundColor: '#E0E0E0',
  },
  sectionTitleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: THEME.spacing.md,
  },
  sectionEmoji: {
    fontSize: 16,
    marginRight: 6,
  },
  sectionTitleText: {
    fontSize: 15,
    fontWeight: '700',
    color: '#1A1A1A',
  },
  sectionSubtitle: {
    fontSize: 13,
    color: '#757575',
    textAlign: 'center',
    lineHeight: 18,
    paddingHorizontal: THEME.spacing.lg,
    marginBottom: THEME.spacing.lg,
  },
  listContainer: {
    paddingBottom: THEME.spacing.xl,
  },
  cardWrapper: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    marginHorizontal: THEME.spacing.lg,
    marginBottom: THEME.spacing.md,
    padding: THEME.spacing.md,
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: '#EFEFEF',
    ...THEME.shadows.light,
  },
  cardWrapperSelected: {
    borderColor: '#2E7D32',
    backgroundColor: '#FAFAFA',
  },
  avatarBox: {
    width: 80,
    height: 80,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  avatarImage: {
    width: '85%',
    height: '85%',
    borderRadius: 12,
  },
  cardContent: {
    flex: 1,
    paddingLeft: 16,
  },
  cardName: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1A1A1A',
  },
  cardLine: {
    width: 24,
    height: 3,
    borderRadius: 1.5,
    marginVertical: 6,
  },
  cardDesc: {
    fontSize: 12,
    color: '#757575',
    lineHeight: 16,
  },
  radioContainer: {
    paddingLeft: THEME.spacing.md,
  },
  radioCircle: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#CCCCCC',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'transparent',
  },
  radioCircleSelected: {
    borderColor: '#2E7D32',
    backgroundColor: '#2E7D32',
  },
  checkIcon: {
    alignSelf: 'center',
  },
  btnSection: {
    paddingHorizontal: THEME.spacing.lg,
    paddingVertical: THEME.spacing.md,
    backgroundColor: '#FCFCFC',
  },
  confirmBtn: {
    flexDirection: 'row',
    height: 56,
    borderRadius: 28,
    backgroundColor: '#2E7D32',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 8,
    width: '100%',
    ...THEME.shadows.medium,
  },
  confirmBtnDisabled: {
    backgroundColor: '#A5D6A7',
  },
  confirmBtnText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
  placeholderBox: {
    width: 40,
    height: 40,
  },
  arrowCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
});

export default CategorySelectionScreen;
