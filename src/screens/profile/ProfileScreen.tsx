import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Card } from '../../components/common/Card';
import { Colors } from '../../constants/colors';
import { FontSize, FontWeight, Spacing, BorderRadius } from '../../constants/theme';
import { useAuthStore } from '../../store/authStore';
import { signOut } from '../../api/auth';

const ROLE_LABELS: Record<string, string> = {
  admin: 'Yönetici',
  warehouse_staff: 'Depo Personeli',
  field_staff: 'Saha Personeli',
};

function MenuItem({ icon, label, onPress, danger }: { icon: string; label: string; onPress: () => void; danger?: boolean }) {
  return (
    <TouchableOpacity onPress={onPress} style={styles.menuItem} activeOpacity={0.7}>
      <Ionicons name={icon as any} size={20} color={danger ? Colors.danger : Colors.textSecondary} />
      <Text style={[styles.menuLabel, danger && { color: Colors.danger }]}>{label}</Text>
      <Ionicons name="chevron-forward" size={16} color={Colors.textMuted} />
    </TouchableOpacity>
  );
}

export function ProfileScreen() {
  const { user } = useAuthStore();

  async function handleSignOut() {
    Alert.alert('Çıkış', 'Hesabınızdan çıkmak istiyor musunuz?', [
      { text: 'İptal', style: 'cancel' },
      { text: 'Çıkış', style: 'destructive', onPress: signOut },
    ]);
  }

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <Text style={styles.title}>Profil</Text>

      <Card style={styles.profileCard}>
        <View style={styles.avatarBox}>
          <Text style={styles.avatarText}>{user?.fullName?.[0]?.toUpperCase() ?? '?'}</Text>
        </View>
        <Text style={styles.fullName}>{user?.fullName}</Text>
        <Text style={styles.email}>{user?.email}</Text>
        <View style={styles.roleBadge}>
          <Text style={styles.roleText}>{ROLE_LABELS[user?.role ?? ''] ?? user?.role}</Text>
        </View>
      </Card>

      <Card style={styles.menuCard}>
        <MenuItem icon="person-outline" label="Hesap Bilgileri" onPress={() => {}} />
        <View style={styles.divider} />
        <MenuItem icon="notifications-outline" label="Bildirim Tercihleri" onPress={() => {}} />
        <View style={styles.divider} />
        <MenuItem icon="shield-outline" label="Güvenlik" onPress={() => {}} />
        <View style={styles.divider} />
        <MenuItem icon="help-circle-outline" label="Yardım" onPress={() => {}} />
        <View style={styles.divider} />
        <MenuItem icon="log-out-outline" label="Çıkış Yap" onPress={handleSignOut} danger />
      </Card>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  title: { fontSize: FontSize.xxl, fontWeight: FontWeight.bold, color: Colors.textPrimary, padding: Spacing.md },
  profileCard: { margin: Spacing.md, alignItems: 'center', paddingVertical: Spacing.xl },
  avatarBox: {
    width: 72, height: 72, borderRadius: 36,
    backgroundColor: Colors.primary, alignItems: 'center', justifyContent: 'center', marginBottom: Spacing.md,
  },
  avatarText: { fontSize: FontSize.xxxl, fontWeight: FontWeight.bold, color: Colors.white },
  fullName: { fontSize: FontSize.xl, fontWeight: FontWeight.bold, color: Colors.textPrimary },
  email: { fontSize: FontSize.sm, color: Colors.textSecondary, marginTop: 4 },
  roleBadge: {
    marginTop: Spacing.sm, paddingHorizontal: Spacing.md, paddingVertical: 4,
    backgroundColor: Colors.primaryLight, borderRadius: BorderRadius.full,
  },
  roleText: { fontSize: FontSize.sm, color: Colors.primary, fontWeight: FontWeight.medium },
  menuCard: { marginHorizontal: Spacing.md, padding: 0, overflow: 'hidden' },
  menuItem: {
    flexDirection: 'row', alignItems: 'center', gap: Spacing.md,
    paddingHorizontal: Spacing.md, paddingVertical: Spacing.md,
  },
  menuLabel: { flex: 1, fontSize: FontSize.md, color: Colors.textPrimary },
  divider: { height: 1, backgroundColor: Colors.border, marginHorizontal: Spacing.md },
});
