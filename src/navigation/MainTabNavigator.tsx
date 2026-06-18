import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { MainTabParamList } from './types';
import { HomeScreen } from '../screens/marketplace/HomeScreen';
import { AddProductScreen } from '../screens/marketplace/AddProductScreen';
import { CartScreen } from '../screens/marketplace/CartScreen';
import { ProfileScreen } from '../screens/profile/ProfileScreen';
import { FavoritesScreen } from '../screens/marketplace/FavoritesScreen';
import { THEME } from '../constants/theme';
import Icon from 'react-native-vector-icons/Feather';
import { useAppSelector } from '../hooks/useRedux';
import { StyleSheet, View, Text } from 'react-native';

const Tab = createBottomTabNavigator<MainTabParamList>();

export const MainTabNavigator = () => {
  const totalQuantity = useAppSelector((state) => state.cart.totalQuantity);

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: THEME.colors.primary,
        tabBarInactiveTintColor: THEME.colors.textLight,
        tabBarStyle: styles.tabBar,
        tabBarLabelStyle: styles.tabBarLabel,
        tabBarIcon: ({ color, size, focused }) => {
          let iconName = '';
          switch (route.name) {
            case 'Home':
              iconName = 'shopping-bag';
              break;
            case 'Favorites':
              iconName = 'heart';
              break;
            case 'AddProduct':
              iconName = 'plus-circle';
              break;
            case 'Cart':
              iconName = 'shopping-cart';
              break;
            case 'Profile':
              iconName = 'user';
              break;
          }

          return (
            <View style={styles.iconContainer}>
              <Icon name={iconName} size={focused ? size + 2 : size} color={color} />
              {route.name === 'Cart' && totalQuantity > 0 && (
                <View style={styles.badge}>
                  <Text style={styles.badgeText}>
                    {totalQuantity > 9 ? '9+' : totalQuantity}
                  </Text>
                </View>
              )}
            </View>
          );
        },
      })}
    >
      <Tab.Screen
        name="Home"
        component={HomeScreen}
        options={{ tabBarLabel: 'Market' }}
      />
      <Tab.Screen
        name="Favorites"
        component={FavoritesScreen}
        options={{ tabBarLabel: 'Saved' }}
      />
      <Tab.Screen
        name="AddProduct"
        component={AddProductScreen}
        options={{ tabBarLabel: 'Sell' }}
      />
      <Tab.Screen
        name="Cart"
        component={CartScreen}
        options={{ tabBarLabel: 'Cart' }}
      />
      <Tab.Screen
        name="Profile"
        component={ProfileScreen}
        options={{ tabBarLabel: 'Profile' }}
      />
    </Tab.Navigator>
  );
};

const styles = StyleSheet.create({
  tabBar: {
    backgroundColor: THEME.colors.surface,
    height: 70,
    borderTopWidth: 1,
    borderTopColor: THEME.colors.border,
    paddingBottom: THEME.spacing.sm,
    paddingTop: THEME.spacing.xs,
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    ...THEME.shadows.medium,
  },
  tabBarLabel: {
    fontSize: THEME.fontSizes.xs,
    fontWeight: THEME.fontWeights.medium,
  },
  iconContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    width: 44,
    height: 44,
  },
  badge: {
    position: 'absolute',
    right: 2,
    top: 2,
    backgroundColor: THEME.colors.accent,
    borderRadius: THEME.borderRadius.round,
    width: 18,
    height: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeText: {
    color: THEME.colors.white,
    fontSize: 10,
    fontWeight: THEME.fontWeights.bold,
  },
});
