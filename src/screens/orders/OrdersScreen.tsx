import React, { useEffect, useCallback } from 'react';
import {
  View, FlatList, StyleSheet, RefreshControl, Text, ActivityIndicator,
  ScrollView, TouchableOpacity,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import { SearchBar } from '../../components/common/SearchBar';
import { OrderCard } from '../../components/orders/OrderCard';
import { Badge } from '../../components/common/Badge';
import { Colors, OrderStatusColors } from '../../constants/colors';
import { FontSize, FontWeight, Spacing } from '../../constants/theme';
import { useOrdersStore } from '../../store/ordersStore';
import type { OrderStatus } from '../../types';

const STATUS_FILTERS: Array<{ key: OrderStatus | null; label: string }> = [
  { key: null, label: 'Tümü' },
  { key: 'pending', label: 'Beklemede' },
  { key: 'processing', label: 'İşlemde' },
  { key: 'ready', label: 'Hazır' },
  { key: 'shipped', label: 'Kargoda' },
  { key: 'delivered', label: 'Teslim' },
];

export function OrdersScreen({ navigation, route }: any) {
  const {
    orders, isLoading, filterStatus, searchQuery,
    setFilterStatus, setSearchQuery, loadOrders, setSelectedOrder,
  } = useOrdersStore();

  useFocusEffect(
    useCallback(() => {
      if (route.params?.filterStatus) setFilterStatus(route.params.filterStatus);
      else loadOrders();
    }, [])
  );

  function handleSearch(text: string) {
    setSearchQuery(text);
  }

  function handleSearchSubmit() {
    loadOrders();
  }

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.titleBar}>
        <Text style={styles.title}>Siparişler</Text>
      </View>

      <SearchBar
        value={searchQuery}
        onChangeText={handleSearch}
        onSubmit={handleSearchSubmit}
        placeholder="Sipariş no, müşteri ara..."
      />

      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filters} contentContainerStyle={styles.filtersContent}>
        {STATUS_FILTERS.map((f) => {
          const active = filterStatus === f.key;
          const statusStyle = f.key ? OrderStatusColors[f.key] : null;
          return (
            <TouchableOpacity
              key={String(f.key)}
              onPress={() => setFilterStatus(f.key)}
              style={[styles.filterChip, active && styles.filterChipActive]}
            >
              <Text style={[styles.filterText, active && styles.filterTextActive]}>{f.label}</Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      {isLoading && orders.length === 0 ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color={Colors.primary} />
        </View>
      ) : (
        <FlatList
          data={orders}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <OrderCard
              order={item}
              onPress={() => {
                setSelectedOrder(item);
                navigation.navigate('OrderDetail', { orderId: item.id });
              }}
            />
          )}
          refreshControl={<RefreshControl refreshing={isLoading} onRefresh={loadOrders} />}
          ListEmptyComponent={
            <View style={styles.center}>
              <Text style={styles.emptyText}>Sipariş bulunamadı</Text>
            </View>
          }
          contentContainerStyle={styles.list}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  titleBar: { paddingHorizontal: Spacing.md, paddingTop: Spacing.sm },
  title: { fontSize: FontSize.xxl, fontWeight: FontWeight.bold, color: Colors.textPrimary },
  filters: { maxHeight: 48 },
  filtersContent: { paddingHorizontal: Spacing.md, gap: Spacing.sm, alignItems: 'center' },
  filterChip: {
    paddingHorizontal: Spacing.md, paddingVertical: 6,
    borderRadius: 20, borderWidth: 1.5, borderColor: Colors.border,
    backgroundColor: Colors.white,
  },
  filterChipActive: { backgroundColor: Colors.primary, borderColor: Colors.primary },
  filterText: { fontSize: FontSize.sm, color: Colors.textSecondary, fontWeight: FontWeight.medium },
  filterTextActive: { color: Colors.white },
  list: { paddingVertical: Spacing.sm, paddingBottom: Spacing.xl },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: Spacing.xl },
  emptyText: { fontSize: FontSize.md, color: Colors.textMuted },
});
