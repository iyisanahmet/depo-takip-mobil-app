import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, RefreshControl, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Card } from '../../components/common/Card';
import { Colors } from '../../constants/colors';
import { FontSize, FontWeight, Spacing } from '../../constants/theme';
import { useAuthStore } from '../../store/authStore';
import { supabase } from '../../api/supabase';
import type { DashboardStats } from '../../types';

interface StatCardProps {
  icon: string;
  label: string;
  value: number;
  color: string;
  bg: string;
  onPress?: () => void;
}

function StatCard({ icon, label, value, color, bg, onPress }: StatCardProps) {
  return (
    <TouchableOpacity onPress={onPress} activeOpacity={onPress ? 0.7 : 1} style={styles.statCardWrapper}>
      <Card style={styles.statCard}>
        <View style={[styles.iconBox, { backgroundColor: bg }]}>
          <Ionicons name={icon as any} size={22} color={color} />
        </View>
        <Text style={styles.statValue}>{value}</Text>
        <Text style={styles.statLabel}>{label}</Text>
      </Card>
    </TouchableOpacity>
  );
}

export function DashboardScreen({ navigation }: any) {
  const { user } = useAuthStore();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  async function loadStats() {
    const { data } = await supabase.rpc('get_dashboard_stats');
    if (data) setStats(data);
  }

  async function onRefresh() {
    setRefreshing(true);
    await loadStats();
    setRefreshing(false);
  }

  useEffect(() => { loadStats(); }, []);

  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Günaydın' : hour < 18 ? 'İyi günler' : 'İyi akşamlar';

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView
        style={styles.scroll}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      >
        <View style={styles.header}>
          <View>
            <Text style={styles.greeting}>{greeting},</Text>
            <Text style={styles.userName}>{user?.fullName ?? 'Kullanıcı'}</Text>
          </View>
          <TouchableOpacity onPress={() => navigation.navigate('Notifications')}>
            <Ionicons name="notifications-outline" size={24} color={Colors.textPrimary} />
          </TouchableOpacity>
        </View>

        <Text style={styles.sectionTitle}>Sipariş Özeti</Text>
        <View style={styles.statsGrid}>
          <StatCard
            icon="time-outline" label="Beklemede"
            value={stats?.pendingOrders ?? 0} color={Colors.warning} bg={Colors.warningLight}
            onPress={() => navigation.navigate('Orders', { filterStatus: 'pending' })}
          />
          <StatCard
            icon="sync-outline" label="İşlemde"
            value={stats?.processingOrders ?? 0} color={Colors.info} bg={Colors.infoLight}
            onPress={() => navigation.navigate('Orders', { filterStatus: 'processing' })}
          />
          <StatCard
            icon="checkmark-circle-outline" label="Hazır"
            value={stats?.readyOrders ?? 0} color={Colors.success} bg={Colors.successLight}
            onPress={() => navigation.navigate('Orders', { filterStatus: 'ready' })}
          />
          <StatCard
            icon="today-outline" label="Bugün Teslim"
            value={stats?.completedToday ?? 0} color={Colors.primary} bg={Colors.primaryLight}
          />
        </View>

        <Text style={styles.sectionTitle}>Depo Uyarıları</Text>
        <View style={styles.statsGrid}>
          <StatCard
            icon="alert-circle-outline" label="Düşük Stok"
            value={stats?.lowStockProducts ?? 0} color={Colors.warning} bg={Colors.warningLight}
            onPress={() => navigation.navigate('Warehouse', { lowStockOnly: true })}
          />
          <StatCard
            icon="close-circle-outline" label="Kritik Stok"
            value={stats?.criticalStockProducts ?? 0} color={Colors.danger} bg={Colors.dangerLight}
            onPress={() => navigation.navigate('Warehouse', { lowStockOnly: true })}
          />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  scroll: { flex: 1 },
  header: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingHorizontal: Spacing.md, paddingVertical: Spacing.lg,
  },
  greeting: { fontSize: FontSize.md, color: Colors.textSecondary },
  userName: { fontSize: FontSize.xl, fontWeight: FontWeight.bold, color: Colors.textPrimary },
  sectionTitle: {
    fontSize: FontSize.lg, fontWeight: FontWeight.semibold, color: Colors.textPrimary,
    paddingHorizontal: Spacing.md, marginBottom: Spacing.sm, marginTop: Spacing.sm,
  },
  statsGrid: {
    flexDirection: 'row', flexWrap: 'wrap',
    paddingHorizontal: Spacing.sm, paddingBottom: Spacing.md,
  },
  statCardWrapper: { width: '50%', padding: Spacing.xs },
  statCard: { alignItems: 'center', padding: Spacing.md },
  iconBox: {
    width: 48, height: 48, borderRadius: 12,
    alignItems: 'center', justifyContent: 'center', marginBottom: Spacing.sm,
  },
  statValue: { fontSize: FontSize.xxl, fontWeight: FontWeight.bold, color: Colors.textPrimary },
  statLabel: { fontSize: FontSize.sm, color: Colors.textSecondary, textAlign: 'center', marginTop: 2 },
});
