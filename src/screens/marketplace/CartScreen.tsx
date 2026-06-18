import React from 'react';
import {
  StyleSheet,
  View,
  Text,
  FlatList,
  Image,
  TouchableOpacity,
  SafeAreaView,
  Alert,
} from 'react-native';
import { useAppDispatch, useAppSelector } from '../../hooks/useRedux';
import { updateQuantity, removeFromCart, clearCart } from '../../store/slices/cartSlice';
import { THEME } from '../../constants/theme';
import { Header } from '../../components/Header';
import { Button } from '../../components/Button';
import Icon from 'react-native-vector-icons/Feather';
import { getImageSource } from '../../constants/images';

export const CartScreen = ({ navigation }: any) => {
  const dispatch = useAppDispatch();
  const { items, totalAmount, totalQuantity } = useAppSelector((state) => state.cart);

  const handleCheckout = () => {
    Alert.alert(
      'Confirm Purchase',
      `Place your order for ${totalQuantity} item(s) totalling $${totalAmount.toFixed(2)}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Confirm',
          onPress: () => {
            dispatch(clearCart());
            Alert.alert(
              'Order Placed!',
              'Your mock purchase order has been placed. Sellers will be notified to contact you for delivery!',
              [{ text: 'Great', onPress: () => navigation.navigate('Home') }]
            );
          },
        },
      ]
    );
  };

  const renderCartItem = ({ item }: { item: any }) => (
    <View style={styles.itemContainer}>
      <Image source={getImageSource(item.product.image, item.product.category)} style={styles.itemImage} />
      <View style={styles.itemDetails}>
        <Text style={styles.itemCategory}>{item.product.category.toUpperCase()}</Text>
        <Text style={styles.itemTitle} numberOfLines={1}>
          {item.product.title}
        </Text>
        <Text style={styles.itemPrice}>${item.product.price} each</Text>

        <View style={styles.quantityControlsRow}>
          <View style={styles.quantityControls}>
            <TouchableOpacity
              activeOpacity={0.7}
              onPress={() =>
                dispatch(updateQuantity({ productId: item.product.id, quantity: item.quantity - 1 }))
              }
              style={styles.quantityBtn}
            >
              <Icon name="minus" size={16} color={THEME.colors.text} />
            </TouchableOpacity>
            
            <Text style={styles.quantityValue}>{item.quantity}</Text>
            
            <TouchableOpacity
              activeOpacity={0.7}
              onPress={() =>
                dispatch(updateQuantity({ productId: item.product.id, quantity: item.quantity + 1 }))
              }
              style={styles.quantityBtn}
            >
              <Icon name="plus" size={16} color={THEME.colors.text} />
            </TouchableOpacity>
          </View>

          <TouchableOpacity
            activeOpacity={0.7}
            onPress={() => dispatch(removeFromCart(item.product.id))}
            style={styles.removeBtn}
          >
            <Icon name="trash-2" size={18} color={THEME.colors.error} />
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.safeContainer}>
      <Header title="Shopping Cart" />
      
      {items.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Icon name="shopping-cart" size={64} color={THEME.colors.textMuted} />
          <Text style={styles.emptyTitle}>Your Cart is Empty</Text>
          <Text style={styles.emptySubtitle}>
            Browse our agricultural and livestock products to start shopping.
          </Text>
          <Button
            title="Browse Marketplace"
            onPress={() => navigation.navigate('Home')}
            style={styles.browseBtn}
          />
        </View>
      ) : (
        <View style={styles.container}>
          <FlatList
            data={items}
            keyExtractor={(item) => item.product.id}
            renderItem={renderCartItem}
            contentContainerStyle={styles.listContent}
          />

          <View style={styles.footer}>
            <View style={styles.totalRow}>
              <Text style={styles.totalLabel}>Subtotal ({totalQuantity} items):</Text>
              <Text style={styles.totalAmount}>${totalAmount.toFixed(2)}</Text>
            </View>
            <View style={styles.shippingRow}>
              <Text style={styles.shippingLabel}>Delivery:</Text>
              <Text style={styles.shippingValue}>Arrange with Seller</Text>
            </View>
            <Button
              title="Proceed to Checkout"
              onPress={handleCheckout}
              style={styles.checkoutBtn}
            />
          </View>
        </View>
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeContainer: {
    flex: 1,
    backgroundColor: THEME.colors.background,
  },
  container: {
    flex: 1,
    justifyContent: 'space-between',
  },
  listContent: {
    padding: THEME.spacing.md,
    paddingBottom: 220, // Extra spacing for footer and bottom tabs
  },
  itemContainer: {
    flexDirection: 'row',
    backgroundColor: THEME.colors.white,
    borderRadius: THEME.borderRadius.lg,
    padding: THEME.spacing.md,
    marginBottom: THEME.spacing.md,
    ...THEME.shadows.light,
  },
  itemImage: {
    width: 80,
    height: 80,
    borderRadius: THEME.borderRadius.md,
    resizeMode: 'cover',
  },
  itemDetails: {
    flex: 1,
    marginLeft: THEME.spacing.md,
    justifyContent: 'space-between',
  },
  itemCategory: {
    fontSize: 9,
    fontWeight: THEME.fontWeights.bold,
    color: THEME.colors.primary,
    letterSpacing: 0.5,
  },
  itemTitle: {
    fontSize: THEME.fontSizes.sm,
    fontWeight: THEME.fontWeights.semibold,
    color: THEME.colors.text,
  },
  itemPrice: {
    fontSize: THEME.fontSizes.sm,
    fontWeight: THEME.fontWeights.bold,
    color: THEME.colors.accent,
    marginVertical: 2,
  },
  quantityControlsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: THEME.spacing.xs,
  },
  quantityControls: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: THEME.colors.border,
    borderRadius: THEME.borderRadius.sm,
    backgroundColor: THEME.colors.background,
  },
  quantityBtn: {
    width: 32,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  quantityValue: {
    fontSize: THEME.fontSizes.sm,
    fontWeight: THEME.fontWeights.bold,
    color: THEME.colors.text,
    paddingHorizontal: THEME.spacing.md,
  },
  removeBtn: {
    padding: THEME.spacing.xs,
  },
  emptyContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: THEME.spacing.xl,
  },
  emptyTitle: {
    fontSize: THEME.fontSizes.xl,
    fontWeight: THEME.fontWeights.bold,
    color: THEME.colors.text,
    marginTop: THEME.spacing.md,
    marginBottom: THEME.spacing.xs,
  },
  emptySubtitle: {
    fontSize: THEME.fontSizes.sm,
    color: THEME.colors.textLight,
    textAlign: 'center',
    marginBottom: THEME.spacing.xl,
    lineHeight: 20,
  },
  browseBtn: {
    width: '80%',
  },
  footer: {
    position: 'absolute',
    bottom: 70, // Stacked right above the bottom tab navigator (height 70)
    left: 0,
    right: 0,
    backgroundColor: THEME.colors.white,
    borderTopWidth: 1,
    borderTopColor: THEME.colors.border,
    padding: THEME.spacing.lg,
    ...THEME.shadows.heavy,
  },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: THEME.spacing.xs,
  },
  totalLabel: {
    fontSize: THEME.fontSizes.sm,
    fontWeight: THEME.fontWeights.medium,
    color: THEME.colors.text,
  },
  totalAmount: {
    fontSize: THEME.fontSizes.lg,
    fontWeight: THEME.fontWeights.bold,
    color: THEME.colors.accent,
  },
  shippingRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: THEME.spacing.md,
  },
  shippingLabel: {
    fontSize: THEME.fontSizes.xs,
    color: THEME.colors.textLight,
  },
  shippingValue: {
    fontSize: THEME.fontSizes.xs,
    color: THEME.colors.primary,
    fontWeight: THEME.fontWeights.semibold,
  },
  checkoutBtn: {
    height: THEME.touchTargets.preferred,
  },
});
export default CartScreen;
