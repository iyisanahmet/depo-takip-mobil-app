import React, { useEffect, useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, ActivityIndicator, TouchableOpacity, Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Card } from '../../components/common/Card';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { LocationTag } from '../../components/warehouse/LocationTag';
import { Colors, OrderStatusColors, PriorityColors, WarehouseStatusColors } from '../../constants/colors';
import { FontSize, FontWeight, Spacing, BorderRadius } from '../../constants/theme';
import { formatDate } from '../../utils/formatters';
import { fetchOrderById } from '../../api/orders';
import { useOrdersStore } from '../../store/ordersStore';
import type { Order, OrderStatus } from '../../types';

const NEXT_STATUSES: Partial<Record<OrderStatus, { key: OrderStatus; label: string }>> = {
  pending: { key: 'processing', label: 'İşleme Al' },
  processing: { key: 'ready', label: 'Hazır İşaretle' },
  ready: { key: 'shipped', label: 'Kargoya Ver' },
  shipped: { key: 'delivered', label: 'Teslim Edildi' },
};

export function OrderDetailScreen({ route, navigation }: any) {
  const { orderId } = route.params;
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const { updateStatus } = useOrdersStore();

  useEffect(() => {
    loadOrder();
  }, [orderId]);

  async function loadOrder() {
    try {
      const data = await fetchOrderById(orderId);
      setOrder(data);
    } catch {
      Alert.alert('Hata', 'Sipariş yüklenemedi');
      navigation.goBack();
    } finally {
      setLoading(false);
    }
  }

  async function handleStatusUpdate() {
    if (!order) return;
    const next = NEXT_STATUSES[order.status];
    if (!next) return;

    Alert.alert('Durum Güncelle', `Sipariş durumu "${OrderStatusColors[next.key].label}" olarak güncellensin mi?`, [
      { text: 'İptal', style: 'cancel' },
      {
        text: 'Güncelle',
        onPress: async () => {
          setUpdating(true);
          await updateStatus(order.id, next.key);
          setOrder((o) => o ? { ...o, status: next.key } : o);
          setUpdating(false);
        },
      },
    ]);
  }

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={Colors.primary} />
      </View>
    );
  }

  if (!order) return null;

  const statusStyle = OrderStatusColors[order.status];
  const priorityStyle = PriorityColors[order.priority];
  const nextAction = NEXT_STATUSES[order.status];

  return (
    <SafeAreaView style={styles.safe} edges={['bottom']}>
      <ScrollView>
        <Card style={styles.headerCard}>
          <View style={styles.headerRow}>
            <Text style={styles.orderNumber}>{order.orderNumber}</Text>
            <Badge label={statusStyle.label} bg={statusStyle.bg} color={statusStyle.text} />
          </View>
          <Text style={styles.customerName}>{order.customerName}</Text>
          <View style={styles.metaRow}>
            <Badge label={priorityStyle.label} bg={priorityStyle.bg} color={priorityStyle.text} size="sm" />
            <Text style={styles.meta}>Oluşturulma: {formatDate(order.createdAt)}</Text>
          </View>
          <View style={styles.deliveryRow}>
            <Ionicons name="calendar-outline" size={14} color={Colors.textMuted} />
            <Text style={styles.deliveryText}>Beklenen teslimat: {formatDate(order.expectedDeliveryDate)}</Text>
          </View>
          {order.notes && <Text style={styles.notes}>{order.notes}</Text>}
        </Card>

        <Text style={styles.sectionTitle}>Ürünler ({order.items?.length ?? 0})</Text>

        {order.items?.map((item) => {
          const ws = WarehouseStatusColors[item.warehouseStatus];
          return (
            <Card key={item.id} style={styles.itemCard}>
              <View style={styles.itemHeader}>
                <Text style={styles.itemName}>{item.productName}</Text>
                <Badge label={ws.label} bg={ws.bg} color={ws.text} size="sm" />
              </View>
              <Text style={styles.itemSku}>SKU: {item.sku}</Text>
              <View style={styles.itemRow}>
                <View style={styles.qtyBox}>
                  <Text style={styles.qtyLabel}>İstenen</Text>
                  <Text style={styles.qtyValue}>{item.quantity}</Text>
                </View>
                <View style={styles.qtyBox}>
                  <Text style={styles.qtyLabel}>Toplanan</Text>
                  <Text style={[styles.qtyValue, item.pickedQuantity < item.quantity && { color: Colors.warning }]}>
                    {item.pickedQuantity}
                  </Text>
                </View>
              </View>
              <LocationTag location={item.warehouseLocation} />
            </Card>
          );
        })}
      </ScrollView>

      {nextAction && (
        <View style={styles.actionBar}>
          <Button title={nextAction.label} onPress={handleStatusUpdate} loading={updating} style={styles.actionButton} />
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  headerCard: { margin: Spacing.md },
  headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: Spacing.xs },
  orderNumber: { fontSize: FontSize.xl, fontWeight: FontWeight.bold, color: Colors.textPrimary },
  customerName: { fontSize: FontSize.md, color: Colors.textSecondary, marginBottom: Spacing.sm },
  metaRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm, marginBottom: Spacing.xs },
  meta: { fontSize: FontSize.xs, color: Colors.textMuted },
  deliveryRow: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: Spacing.xs },
  deliveryText: { fontSize: FontSize.sm, color: Colors.textSecondary },
  notes: { marginTop: Spacing.sm, fontSize: FontSize.sm, color: Colors.textSecondary, fontStyle: 'italic' },
  sectionTitle: { fontSize: FontSize.lg, fontWeight: FontWeight.semibold, paddingHorizontal: Spacing.md, marginBottom: Spacing.xs },
  itemCard: { marginHorizontal: Spacing.md, marginBottom: Spacing.sm },
  itemHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 },
  itemName: { fontSize: FontSize.md, fontWeight: FontWeight.semibold, color: Colors.textPrimary, flex: 1, marginRight: Spacing.sm },
  itemSku: { fontSize: FontSize.xs, color: Colors.textMuted, marginBottom: Spacing.sm },
  itemRow: { flexDirection: 'row', gap: Spacing.lg, marginBottom: Spacing.sm },
  qtyBox: { alignItems: 'center' },
  qtyLabel: { fontSize: FontSize.xs, color: Colors.textMuted },
  qtyValue: { fontSize: FontSize.lg, fontWeight: FontWeight.bold, color: Colors.textPrimary },
  actionBar: { padding: Spacing.md, backgroundColor: Colors.white, borderTopWidth: 1, borderTopColor: Colors.border },
  actionButton: { width: '100%' },
});
