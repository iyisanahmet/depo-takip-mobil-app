import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '../../constants/colors';
import { BorderRadius, FontSize, FontWeight, Spacing } from '../../constants/theme';
import type { WarehouseLocation } from '../../types';

interface LocationTagProps {
  location: WarehouseLocation;
}

export function LocationTag({ location }: LocationTagProps) {
  return (
    <View style={styles.container}>
      <Ionicons name="location-outline" size={14} color={Colors.primary} />
      <Text style={styles.warehouse}>{location.warehouse}</Text>
      <View style={styles.codeBg}>
        <Text style={styles.code}>{location.fullCode}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    flexWrap: 'wrap',
  },
  warehouse: {
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
  },
  codeBg: {
    backgroundColor: Colors.primaryLight,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
    borderRadius: BorderRadius.sm,
  },
  code: {
    fontSize: FontSize.sm,
    fontWeight: FontWeight.bold,
    color: Colors.primary,
    fontVariant: ['tabular-nums'],
  },
});
