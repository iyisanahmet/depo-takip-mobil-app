import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { FontSize, FontWeight, BorderRadius, Spacing } from '../../constants/theme';

interface BadgeProps {
  label: string;
  bg: string;
  color: string;
  size?: 'sm' | 'md';
}

export function Badge({ label, bg, color, size = 'md' }: BadgeProps) {
  return (
    <View style={[styles.container, { backgroundColor: bg }, size === 'sm' && styles.sm]}>
      <Text style={[styles.text, { color }, size === 'sm' && styles.textSm]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: 3,
    borderRadius: BorderRadius.full,
    alignSelf: 'flex-start',
  },
  sm: {
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  text: {
    fontSize: FontSize.sm,
    fontWeight: FontWeight.semibold,
  },
  textSm: {
    fontSize: FontSize.xs,
  },
});
