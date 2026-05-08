import React, { useEffect, useCallback } from 'react';
import {
  View, FlatList, StyleSheet, Text, ActivityIndicator, TouchableOpacity, Switch, RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import { SearchBar } from '../../components/common/SearchBar';
import { Card } from '../../components/common/Card';
import { StockIndicator } from '../../components/warehouse/StockIndicator';
import { LocationTag } from '../../components/warehouse/LocationTag';
import { Colors } from '../../constants/colors';
import { FontSize, FontWeight, Spacing } from '../../constants/theme';
import { useProductsStore } from '../../store/productsStore';
import type { Product } from '../../types';

function ProductCard({ product, onPress }: { product: Product; onPress: () => void }) {
  return (
    <TouchableOpacity onPress={onPress} activeOpacity={0.7}>
      <Card style={styles.card}>
        <View style={styles.cardHeader}>
          <Text style={styles.productName}>{product.name}</Text>
          <Text style={styles.sku}>{product.sku}</Text>
        </View>
        <StockIndicator product={product} />
        <View style={styles.locationRow}>
          <LocationTag location={product.warehouseLocation} />
        </View>
      </Card>
    </TouchableOpacity>
  );
}

export function WarehouseScreen({ navigation, route }: any) {
  const {
    products, isLoading, searchQuery, showLowStockOnly,
    setSearchQuery, setShowLowStockOnly, loadProducts, setSelectedProduct,
  } = useProductsStore();

  useFocusEffect(
    useCallback(() => {
      if (route.params?.lowStockOnly) setShowLowStockOnly(true);
      else loadProducts();
    }, [])
  );

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.titleBar}>
        <Text style={styles.title}>Depo</Text>
      </View>

      <SearchBar
        value={searchQuery}
        onChangeText={setSearchQuery}
        onSubmit={loadProducts}
        placeholder="Ürün adı, SKU veya barkod..."
      />

      <View style={styles.filterRow}>
        <Text style={styles.filterLabel}>Yalnızca düşük stok</Text>
        <Switch
          value={showLowStockOnly}
          onValueChange={setShowLowStockOnly}
          trackColor={{ true: Colors.primary }}
          thumbColor={Colors.white}
        />
      </View>

      {isLoading && products.length === 0 ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color={Colors.primary} />
        </View>
      ) : (
        <FlatList
          data={products}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <ProductCard
              product={item}
              onPress={() => {
                setSelectedProduct(item);
                navigation.navigate('ProductDetail', { productId: item.id });
              }}
            />
          )}
          refreshControl={<RefreshControl refreshing={isLoading} onRefresh={loadProducts} />}
          ListEmptyComponent={
            <View style={styles.center}>
              <Text style={styles.emptyText}>Ürün bulunamadı</Text>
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
  filterRow: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm,
    backgroundColor: Colors.white, borderBottomWidth: 1, borderBottomColor: Colors.border,
  },
  filterLabel: { fontSize: FontSize.sm, color: Colors.textSecondary },
  list: { padding: Spacing.sm, paddingBottom: Spacing.xl },
  card: { margin: Spacing.xs },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: Spacing.sm },
  productName: { fontSize: FontSize.md, fontWeight: FontWeight.semibold, color: Colors.textPrimary, flex: 1 },
  sku: { fontSize: FontSize.xs, color: Colors.textMuted },
  locationRow: { marginTop: Spacing.sm },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: Spacing.xl },
  emptyText: { fontSize: FontSize.md, color: Colors.textMuted },
});
