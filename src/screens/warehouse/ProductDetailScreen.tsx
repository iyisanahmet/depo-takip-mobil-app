import React, { useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Card } from '../../components/common/Card';
import { StockIndicator } from '../../components/warehouse/StockIndicator';
import { LocationTag } from '../../components/warehouse/LocationTag';
import { Colors } from '../../constants/colors';
import { FontSize, FontWeight, Spacing, BorderRadius } from '../../constants/theme';
import { formatDate, formatStockMovementType } from '../../utils/formatters';
import { useProductsStore } from '../../store/productsStore';

const MOVEMENT_ICONS: Record<string, { icon: string; color: string }> = {
  in: { icon: 'arrow-down-circle', color: Colors.success },
  out: { icon: 'arrow-up-circle', color: Colors.danger },
  transfer: { icon: 'swap-horizontal', color: Colors.info },
  adjustment: { icon: 'create-outline', color: Colors.warning },
};

export function ProductDetailScreen({ route }: any) {
  const { productId } = route.params;
  const { selectedProduct, stockMovements, isLoading, loadStockMovements } = useProductsStore();

  useEffect(() => {
    loadStockMovements(productId);
  }, [productId]);

  if (!selectedProduct) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={Colors.primary} />
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.safe} edges={['bottom']}>
      <ScrollView>
        <Card style={styles.infoCard}>
          <Text style={styles.productName}>{selectedProduct.name}</Text>
          <View style={styles.skuRow}>
            <Text style={styles.sku}>SKU: {selectedProduct.sku}</Text>
            <Text style={styles.sku}>Barkod: {selectedProduct.barcode}</Text>
          </View>
          <Text style={styles.category}>{selectedProduct.category}</Text>
          {selectedProduct.description && (
            <Text style={styles.description}>{selectedProduct.description}</Text>
          )}
        </Card>

        <Card style={styles.stockCard}>
          <Text style={styles.sectionTitle}>Stok Durumu</Text>
          <StockIndicator product={selectedProduct} />
          <View style={styles.stockGrid}>
            <View style={styles.stockItem}>
              <Text style={styles.stockItemLabel}>Toplam Stok</Text>
              <Text style={styles.stockItemValue}>{selectedProduct.stockQuantity}</Text>
            </View>
            <View style={styles.stockItem}>
              <Text style={styles.stockItemLabel}>Rezerve</Text>
              <Text style={[styles.stockItemValue, { color: Colors.warning }]}>{selectedProduct.reservedQuantity}</Text>
            </View>
            <View style={styles.stockItem}>
              <Text style={styles.stockItemLabel}>Kullanılabilir</Text>
              <Text style={[styles.stockItemValue, { color: Colors.success }]}>{selectedProduct.availableQuantity}</Text>
            </View>
            <View style={styles.stockItem}>
              <Text style={styles.stockItemLabel}>Min. Stok</Text>
              <Text style={styles.stockItemValue}>{selectedProduct.minimumStockLevel}</Text>
            </View>
          </View>
        </Card>

        <Card style={styles.locationCard}>
          <Text style={styles.sectionTitle}>Depo Konumu</Text>
          <LocationTag location={selectedProduct.warehouseLocation} />
          <View style={styles.locationGrid}>
            {[
              { label: 'Bölge', value: selectedProduct.warehouseLocation.zone },
              { label: 'Koridor', value: selectedProduct.warehouseLocation.aisle },
              { label: 'Raf', value: selectedProduct.warehouseLocation.shelf },
              { label: 'Göz', value: selectedProduct.warehouseLocation.bin },
            ].map((loc) => (
              <View key={loc.label} style={styles.locItem}>
                <Text style={styles.locLabel}>{loc.label}</Text>
                <Text style={styles.locValue}>{loc.value}</Text>
              </View>
            ))}
          </View>
        </Card>

        <Text style={styles.movementsTitle}>Stok Hareketleri</Text>
        {stockMovements.map((mv) => {
          const icon = MOVEMENT_ICONS[mv.type];
          return (
            <Card key={mv.id} style={styles.movementCard} padding={Spacing.sm + 4}>
              <View style={styles.movementRow}>
                <Ionicons name={icon.icon as any} size={20} color={icon.color} />
                <View style={styles.movementInfo}>
                  <Text style={styles.movementType}>{formatStockMovementType(mv.type)}</Text>
                  <Text style={styles.movementDate}>{formatDate(mv.timestamp)}</Text>
                </View>
                <Text style={[styles.movementQty, { color: icon.color }]}>
                  {mv.type === 'out' ? '-' : '+'}{mv.quantity}
                </Text>
              </View>
              {mv.notes && <Text style={styles.movementNote}>{mv.notes}</Text>}
            </Card>
          );
        })}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  infoCard: { margin: Spacing.md, marginBottom: Spacing.sm },
  stockCard: { marginHorizontal: Spacing.md, marginBottom: Spacing.sm },
  locationCard: { marginHorizontal: Spacing.md, marginBottom: Spacing.sm },
  productName: { fontSize: FontSize.xl, fontWeight: FontWeight.bold, color: Colors.textPrimary, marginBottom: Spacing.xs },
  skuRow: { flexDirection: 'row', gap: Spacing.md, marginBottom: 4 },
  sku: { fontSize: FontSize.xs, color: Colors.textMuted },
  category: { fontSize: FontSize.sm, color: Colors.textSecondary },
  description: { fontSize: FontSize.sm, color: Colors.textSecondary, marginTop: Spacing.sm, fontStyle: 'italic' },
  sectionTitle: { fontSize: FontSize.md, fontWeight: FontWeight.semibold, color: Colors.textPrimary, marginBottom: Spacing.md },
  stockGrid: { flexDirection: 'row', flexWrap: 'wrap', marginTop: Spacing.md, gap: Spacing.sm },
  stockItem: { flex: 1, minWidth: '45%', alignItems: 'center', padding: Spacing.sm, backgroundColor: Colors.gray50, borderRadius: 8 },
  stockItemLabel: { fontSize: FontSize.xs, color: Colors.textMuted },
  stockItemValue: { fontSize: FontSize.xl, fontWeight: FontWeight.bold, color: Colors.textPrimary },
  locationGrid: { flexDirection: 'row', flexWrap: 'wrap', marginTop: Spacing.md, gap: Spacing.sm },
  locItem: { flex: 1, minWidth: '45%', padding: Spacing.sm, backgroundColor: Colors.gray50, borderRadius: 8 },
  locLabel: { fontSize: FontSize.xs, color: Colors.textMuted },
  locValue: { fontSize: FontSize.lg, fontWeight: FontWeight.bold, color: Colors.textPrimary },
  movementsTitle: { fontSize: FontSize.lg, fontWeight: FontWeight.semibold, paddingHorizontal: Spacing.md, marginBottom: Spacing.xs },
  movementCard: { marginHorizontal: Spacing.md, marginBottom: Spacing.xs },
  movementRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm },
  movementInfo: { flex: 1 },
  movementType: { fontSize: FontSize.sm, fontWeight: FontWeight.medium, color: Colors.textPrimary },
  movementDate: { fontSize: FontSize.xs, color: Colors.textMuted },
  movementQty: { fontSize: FontSize.lg, fontWeight: FontWeight.bold },
  movementNote: { fontSize: FontSize.xs, color: Colors.textMuted, marginTop: 4, marginLeft: 28 },
});
