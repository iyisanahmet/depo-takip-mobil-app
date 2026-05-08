import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Card } from '../common/Card';
import { Badge } from '../common/Badge';
import { Colors, OrderStatusColors, PriorityColors } from '../../constants/colors';
import { FontSize, FontWeight, Spacing } from '../../constants/theme';
import { formatDate } from '../../utils/formatters';
import type { Order } from '../../types';

interface OrderCardProps {
  order: Order;
  onPress: () => void;
}

export function OrderCard({ order, onPress }: OrderCardProps) {
  const statusStyle = OrderStatusColors[order.status];
  const priorityStyle = PriorityColors[order.priority];
  const totalItems = order.items?.length ?? 0;
  const readyItems = order.items?.filter((i) => i.warehouseStatus === 'in_stock').length ?? 0;

  return (
    <TouchableOpacity onPress={onPress} activeOpacity={0.7}>
      <Card style={styles.card}>
        <View style={styles.header}>
          <Text style={styles.orderNumber}>{order.orderNumber}</Text>
          <Badge label={statusStyle.label} bg={statusStyle.bg} color={statusStyle.text} />
        </View>

        <Text style={styles.customerName}>{order.customerName}</Text>

        <View style={styles.row}>
          <View style={styles.infoItem}>
            <Ionicons name="cube-outline" size={14} color={Colors.textMuted} />
            <Text style={styles.infoText}>{readyItems}/{totalItems} ürün hazır</Text>
          </View>
          <View style={styles.infoItem}>
            <Ionicons name="calendar-outline" size={14} color={Colors.textMuted} />
            <Text style={styles.infoText}>{formatDate(order.expectedDeliveryDate)}</Text>
          </View>
        </View>

        <View style={styles.footer}>
          <Badge label={priorityStyle.label} bg={priorityStyle.bg} color={priorityStyle.text} size="sm" />
          <Text style={styles.dateText}>{formatDate(order.createdAt)}</Text>
        </View>
      </Card>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    marginHorizontal: Spacing.md,
    marginVertical: Spacing.xs,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.xs,
  },
  orderNumber: {
    fontSize: FontSize.md,
    fontWeight: FontWeight.bold,
    color: Colors.textPrimary,
  },
  customerName: {
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
    marginBottom: Spacing.sm,
  },
  row: {
    flexDirection: 'row',
    gap: Spacing.md,
    marginBottom: Spacing.sm,
  },
  infoItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  infoText: {
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: Spacing.xs,
    paddingTop: Spacing.sm,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
  },
  dateText: {
    fontSize: FontSize.xs,
    color: Colors.textMuted,
  },
});
