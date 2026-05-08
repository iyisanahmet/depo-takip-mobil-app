import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, RefreshControl } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Card } from '../../components/common/Card';
import { Colors } from '../../constants/colors';
import { FontSize, FontWeight, Spacing } from '../../constants/theme';
import { formatDate } from '../../utils/formatters';
import { supabase } from '../../api/supabase';
import type { Notification } from '../../types';

const TYPE_ICONS: Record<string, { icon: string; color: string }> = {
  low_stock: { icon: 'alert-circle', color: Colors.warning },
  order_status: { icon: 'cube', color: Colors.primary },
  delayed_order: { icon: 'time', color: Colors.danger },
};

export function NotificationsScreen() {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [refreshing, setRefreshing] = useState(false);

  async function loadNotifications() {
    const { data } = await supabase
      .from('notifications')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(50);
    if (data) setNotifications(data as Notification[]);
  }

  async function markAsRead(id: string) {
    await supabase.from('notifications').update({ is_read: true }).eq('id', id);
    setNotifications((prev) => prev.map((n) => n.id === id ? { ...n, isRead: true } : n));
  }

  async function markAllRead() {
    await supabase.from('notifications').update({ is_read: true }).eq('is_read', false);
    setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
  }

  async function onRefresh() {
    setRefreshing(true);
    await loadNotifications();
    setRefreshing(false);
  }

  useEffect(() => { loadNotifications(); }, []);

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>Bildirimler</Text>
          {unreadCount > 0 && <Text style={styles.unread}>{unreadCount} okunmamış</Text>}
        </View>
        {unreadCount > 0 && (
          <TouchableOpacity onPress={markAllRead}>
            <Text style={styles.markAll}>Tümünü oku</Text>
          </TouchableOpacity>
        )}
      </View>

      <FlatList
        data={notifications}
        keyExtractor={(item) => item.id}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        renderItem={({ item }) => {
          const typeStyle = TYPE_ICONS[item.type] ?? { icon: 'notifications', color: Colors.primary };
          return (
            <TouchableOpacity onPress={() => markAsRead(item.id)} activeOpacity={0.8}>
              <Card style={item.isRead ? styles.notifCard : [styles.notifCard, styles.unreadCard]}>
                {!item.isRead && <View style={styles.dot} />}
                <View style={styles.notifRow}>
                  <View style={[styles.iconBox, { backgroundColor: typeStyle.color + '20' }]}>
                    <Ionicons name={typeStyle.icon as any} size={20} color={typeStyle.color} />
                  </View>
                  <View style={styles.notifContent}>
                    <Text style={[styles.notifTitle, !item.isRead && styles.unreadTitle]}>{item.title}</Text>
                    <Text style={styles.notifBody}>{item.body}</Text>
                    <Text style={styles.notifDate}>{formatDate(item.createdAt)}</Text>
                  </View>
                </View>
              </Card>
            </TouchableOpacity>
          );
        }}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Ionicons name="notifications-off-outline" size={48} color={Colors.textMuted} />
            <Text style={styles.emptyText}>Bildirim yok</Text>
          </View>
        }
        contentContainerStyle={styles.list}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', padding: Spacing.md },
  title: { fontSize: FontSize.xxl, fontWeight: FontWeight.bold, color: Colors.textPrimary },
  unread: { fontSize: FontSize.sm, color: Colors.textMuted },
  markAll: { fontSize: FontSize.sm, color: Colors.primary, fontWeight: FontWeight.medium },
  list: { paddingHorizontal: Spacing.md, paddingBottom: Spacing.xl },
  notifCard: { marginBottom: Spacing.sm, position: 'relative' },
  unreadCard: { borderLeftWidth: 3, borderLeftColor: Colors.primary },
  dot: {
    position: 'absolute', top: Spacing.sm, right: Spacing.sm,
    width: 8, height: 8, borderRadius: 4, backgroundColor: Colors.primary,
  },
  notifRow: { flexDirection: 'row', gap: Spacing.sm },
  iconBox: { width: 40, height: 40, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  notifContent: { flex: 1 },
  notifTitle: { fontSize: FontSize.sm, fontWeight: FontWeight.medium, color: Colors.textSecondary, marginBottom: 2 },
  unreadTitle: { color: Colors.textPrimary, fontWeight: FontWeight.semibold },
  notifBody: { fontSize: FontSize.sm, color: Colors.textSecondary, marginBottom: 4 },
  notifDate: { fontSize: FontSize.xs, color: Colors.textMuted },
  empty: { alignItems: 'center', padding: Spacing.xxl },
  emptyText: { fontSize: FontSize.md, color: Colors.textMuted, marginTop: Spacing.sm },
});
