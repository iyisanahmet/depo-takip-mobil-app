import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '../constants/colors';
import { FontSize } from '../constants/theme';

import { DashboardScreen } from '../screens/dashboard/DashboardScreen';
import { OrdersScreen } from '../screens/orders/OrdersScreen';
import { OrderDetailScreen } from '../screens/orders/OrderDetailScreen';
import { WarehouseScreen } from '../screens/warehouse/WarehouseScreen';
import { ProductDetailScreen } from '../screens/warehouse/ProductDetailScreen';
import { NotificationsScreen } from '../screens/notifications/NotificationsScreen';
import { ProfileScreen } from '../screens/profile/ProfileScreen';

const Tab = createBottomTabNavigator();
const OrdersStack = createNativeStackNavigator();
const WarehouseStack = createNativeStackNavigator();

function OrdersNavigator() {
  return (
    <OrdersStack.Navigator
      screenOptions={{ headerStyle: { backgroundColor: Colors.white }, headerTintColor: Colors.primary }}
    >
      <OrdersStack.Screen name="OrdersList" component={OrdersScreen} options={{ headerShown: false }} />
      <OrdersStack.Screen name="OrderDetail" component={OrderDetailScreen} options={{ title: 'Sipariş Detayı' }} />
    </OrdersStack.Navigator>
  );
}

function WarehouseNavigator() {
  return (
    <WarehouseStack.Navigator
      screenOptions={{ headerStyle: { backgroundColor: Colors.white }, headerTintColor: Colors.primary }}
    >
      <WarehouseStack.Screen name="WarehouseList" component={WarehouseScreen} options={{ headerShown: false }} />
      <WarehouseStack.Screen name="ProductDetail" component={ProductDetailScreen} options={{ title: 'Ürün Detayı' }} />
    </WarehouseStack.Navigator>
  );
}

export function MainNavigator() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: Colors.primary,
        tabBarInactiveTintColor: Colors.textMuted,
        tabBarStyle: { borderTopColor: Colors.border, backgroundColor: Colors.white },
        tabBarLabelStyle: { fontSize: FontSize.xs },
        tabBarIcon: ({ color, focused, size }) => {
          const icons: Record<string, [string, string]> = {
            Dashboard: ['home', 'home-outline'],
            Orders: ['cube', 'cube-outline'],
            Warehouse: ['business', 'business-outline'],
            Notifications: ['notifications', 'notifications-outline'],
            Profile: ['person', 'person-outline'],
          };
          const [activeIcon, inactiveIcon] = icons[route.name] ?? ['ellipse', 'ellipse-outline'];
          return <Ionicons name={(focused ? activeIcon : inactiveIcon) as any} size={size} color={color} />;
        },
      })}
    >
      <Tab.Screen name="Dashboard" component={DashboardScreen} options={{ title: 'Ana Sayfa' }} />
      <Tab.Screen name="Orders" component={OrdersNavigator} options={{ title: 'Siparişler' }} />
      <Tab.Screen name="Warehouse" component={WarehouseNavigator} options={{ title: 'Depo' }} />
      <Tab.Screen name="Notifications" component={NotificationsScreen} options={{ title: 'Bildirimler' }} />
      <Tab.Screen name="Profile" component={ProfileScreen} options={{ title: 'Profil' }} />
    </Tab.Navigator>
  );
}
