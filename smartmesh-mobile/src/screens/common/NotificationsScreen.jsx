import { useCallback, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAuth } from '../../context/AuthContext';
import { useNotifications } from '../../context/NotificationContext';
import { ROLES } from '../../constants/roles';
import { colors, spacing } from '../../constants/theme';
import * as notificationService from '../../services/notificationService';
import { useResponsive } from '../../utils/responsive';

const TYPE_ICONS = {
  issue_received: 'checkmark-circle-outline',
  issue_new: 'alert-circle-outline',
  issue_assigned: 'person-outline',
  issue_in_progress: 'construct-outline',
  issue_resolved: 'checkmark-done-outline',
  task_assigned: 'briefcase-outline',
  task_completed: 'ribbon-outline',
};

function formatRelativeTime(dateString) {
  if (!dateString) return '';
  const date = new Date(dateString);
  const diffMs = Date.now() - date.getTime();
  const diffMin = Math.floor(diffMs / 60000);
  if (diffMin < 1) return 'Az önce';
  if (diffMin < 60) return `${diffMin} dk önce`;
  const diffHour = Math.floor(diffMin / 60);
  if (diffHour < 24) return `${diffHour} sa önce`;
  const diffDay = Math.floor(diffHour / 24);
  if (diffDay < 7) return `${diffDay} gün önce`;
  return date.toLocaleDateString('tr-TR', { day: 'numeric', month: 'short' });
}

export default function NotificationsScreen({ navigation }) {
  const insets = useSafeAreaInsets();
  const { rs, horizontalPadding } = useResponsive();
  const { user } = useAuth();
  const { refreshUnreadCount } = useNotifications();
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');

  const loadNotifications = useCallback(async () => {
    setError('');
    try {
      const data = await notificationService.getNotifications();
      setNotifications(Array.isArray(data) ? data : []);
    } catch {
      setError('Bildirimler yüklenemedi.');
      setNotifications([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      setLoading(true);
      loadNotifications();
      refreshUnreadCount();
    }, [loadNotifications, refreshUnreadCount]),
  );

  const handleRefresh = useCallback(async () => {
    setRefreshing(true);
    await loadNotifications();
    await refreshUnreadCount();
    setRefreshing(false);
  }, [loadNotifications, refreshUnreadCount]);

  const handleMarkAllRead = useCallback(async () => {
    try {
      await notificationService.markAllAsRead();
      setNotifications((prev) =>
        prev.map((item) => ({ ...item, isRead: true, readAt: new Date().toISOString() })),
      );
      await refreshUnreadCount();
    } catch {
      // ignore
    }
  }, [refreshUnreadCount]);

  const navigateToIssue = useCallback(
    (issueId) => {
      if (!issueId) return;

      if (user?.role === ROLES.CITIZEN) {
        navigation.navigate('CitizenReportDetail', { issueId });
        return;
      }
      if (user?.role === ROLES.ADMIN) {
        navigation.navigate('AdminAssignPersonnel', { issueId });
        return;
      }
      if (user?.role === ROLES.WORKER) {
        navigation.navigate('PersonnelTaskDetail', { issueId });
      }
    },
    [navigation, user?.role],
  );

  const handlePress = useCallback(
    async (notification) => {
      if (!notification.isRead) {
        try {
          await notificationService.markAsRead(notification.id);
          setNotifications((prev) =>
            prev.map((item) =>
              item.id === notification.id
                ? { ...item, isRead: true, readAt: new Date().toISOString() }
                : item,
            ),
          );
          await refreshUnreadCount();
        } catch {
          // ignore
        }
      }
      navigateToIssue(notification.issueId);
    },
    [navigateToIssue, refreshUnreadCount],
  );

  const unreadCount = notifications.filter((item) => !item.isRead).length;

  return (
    <View style={styles.container}>
      <View
        style={[
          styles.header,
          {
            paddingTop: insets.top + rs(8),
            paddingBottom: rs(12),
            paddingHorizontal: horizontalPadding,
          },
        ]}
      >
        <Pressable onPress={() => navigation.goBack()} hitSlop={8} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={rs(22)} color={colors.text} />
        </Pressable>
        <Text style={[styles.title, { fontSize: rs(18) }]}>Bildirimler</Text>
        {unreadCount > 0 ? (
          <Pressable onPress={handleMarkAllRead} hitSlop={8}>
            <Text style={[styles.markAll, { fontSize: rs(13) }]}>Tümünü oku</Text>
          </Pressable>
        ) : (
          <View style={styles.backBtn} />
        )}
      </View>

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      ) : (
        <ScrollView
          contentContainerStyle={[
            styles.list,
            { paddingHorizontal: horizontalPadding, paddingBottom: insets.bottom + spacing.lg },
          ]}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} tintColor={colors.primary} />
          }
        >
          {error ? <Text style={styles.error}>{error}</Text> : null}

          {!error && notifications.length === 0 ? (
            <View style={styles.empty}>
              <Ionicons name="notifications-off-outline" size={rs(48)} color="#94a3b8" />
              <Text style={[styles.emptyText, { fontSize: rs(15) }]}>Henüz bildiriminiz yok.</Text>
            </View>
          ) : null}

          {notifications.map((item) => {
            const iconName = TYPE_ICONS[item.type] || 'notifications-outline';
            return (
              <Pressable
                key={item.id}
                style={[styles.card, !item.isRead && styles.cardUnread]}
                onPress={() => handlePress(item)}
              >
                <View style={[styles.iconWrap, { width: rs(40), height: rs(40), borderRadius: rs(20) }]}>
                  <Ionicons name={iconName} size={rs(20)} color={colors.primary} />
                </View>
                <View style={styles.cardBody}>
                  <View style={styles.cardTop}>
                    <Text style={[styles.cardTitle, { fontSize: rs(14) }]} numberOfLines={1}>
                      {item.title}
                    </Text>
                    {!item.isRead ? <View style={styles.dot} /> : null}
                  </View>
                  <Text style={[styles.cardBodyText, { fontSize: rs(13) }]} numberOfLines={3}>
                    {item.body}
                  </Text>
                  <Text style={[styles.time, { fontSize: rs(11) }]}>
                    {formatRelativeTime(item.createdAt)}
                  </Text>
                </View>
              </Pressable>
            );
          })}
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0',
  },
  backBtn: {
    width: 36,
    alignItems: 'flex-start',
  },
  title: {
    fontWeight: '700',
    color: colors.text,
  },
  markAll: {
    color: colors.primary,
    fontWeight: '600',
    width: 72,
    textAlign: 'right',
  },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  list: {
    paddingTop: spacing.md,
    gap: spacing.sm,
  },
  error: {
    color: '#ef4444',
    textAlign: 'center',
    marginBottom: spacing.md,
  },
  empty: {
    alignItems: 'center',
    paddingTop: 48,
    gap: 12,
  },
  emptyText: {
    color: '#64748b',
  },
  card: {
    flexDirection: 'row',
    gap: 12,
    backgroundColor: colors.surface,
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  cardUnread: {
    borderColor: '#bfdbfe',
    backgroundColor: '#f8fbff',
  },
  iconWrap: {
    backgroundColor: '#eff6ff',
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardBody: {
    flex: 1,
    gap: 4,
  },
  cardTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  cardTitle: {
    flex: 1,
    fontWeight: '700',
    color: colors.text,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.primary,
  },
  cardBodyText: {
    color: '#475569',
    lineHeight: 18,
  },
  time: {
    color: '#94a3b8',
    marginTop: 2,
  },
});
