import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Colors } from '../../constants/colors';
import { BorderRadius, FontSize, FontWeight, Spacing } from '../../constants/theme';
import type { Product } from '../../types';

interface StockIndicatorProps {
  product: Product;
}

export function StockIndicator({ product }: StockIndicatorProps) {
  const pct = product.stockQuantity > 0
    ? Math.min((product.availableQuantity / product.stockQuantity) * 100, 100)
    : 0;

  const barColor =
    pct === 0 ? Colors.danger :
    pct <= 20 ? Colors.warning :
    Colors.success;

  return (
    <View style={styles.container}>
      <View style={styles.row}>
        <Text style={styles.label}>Stok Durumu</Text>
        <Text style={[styles.value, { color: barColor }]}>
          {product.availableQuantity} / {product.stockQuantity} {product.unit}
        </Text>
      </View>
      <View style={styles.barBg}>
        <View style={[styles.bar, { width: `${pct}%`, backgroundColor: barColor }]} />
      </View>
      {product.availableQuantity <= product.minimumStockLevel && (
        <Text style={styles.warning}>Minimum stok seviyesinin altında!</Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: Spacing.xs,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  label: {
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
  },
  value: {
    fontSize: FontSize.sm,
    fontWeight: FontWeight.semibold,
  },
  barBg: {
    height: 8,
    backgroundColor: Colors.gray200,
    borderRadius: BorderRadius.full,
    overflow: 'hidden',
  },
  bar: {
    height: '100%',
    borderRadius: BorderRadius.full,
  },
  warning: {
    fontSize: FontSize.xs,
    color: Colors.danger,
    fontWeight: FontWeight.medium,
  },
});
