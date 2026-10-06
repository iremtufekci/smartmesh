import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../../constants/theme';

function getInitials(name = '') {
  const parts = String(name).trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return '?';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function formatMemberSince(dateString) {
  if (!dateString) return null;
  return new Date(dateString).toLocaleDateString('tr-TR', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

export default function CitizenProfileCard({ user }) {
  const initials = getInitials(user?.name);
  const userRef = user?.id ? `SM-USR-${String(user.id).padStart(4, '0')}` : '—';
  const memberSince = formatMemberSince(user?.createdAt);

  return (
    <View style={styles.card}>
      <View style={styles.avatar}>
        <Text style={styles.avatarText}>{initials}</Text>
      </View>

      <View style={styles.body}>
        <Text style={styles.roleBadge}>Kayıtlı Vatandaş</Text>
        <Text style={styles.name}>{user?.name || 'Kullanıcı'}</Text>

        <View style={styles.metaRow}>
          <Ionicons name="mail-outline" size={14} color={colors.textMuted} />
          <Text style={styles.metaText}>{user?.email || '—'}</Text>
        </View>

        {user?.phone ? (
          <View style={styles.metaRow}>
            <Ionicons name="call-outline" size={14} color={colors.textMuted} />
            <Text style={styles.metaText}>{user.phone}</Text>
          </View>
        ) : null}

        <View style={styles.metaRow}>
          <Ionicons name="id-card-outline" size={14} color={colors.textMuted} />
          <Text style={styles.metaText}>{userRef}</Text>
        </View>

        {memberSince ? (
          <Text style={styles.memberSince}>Üyelik: {memberSince}</Text>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 14,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    borderRadius: 14,
    padding: 16,
    marginBottom: 16,
  },
  avatar: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#dbeafe',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    fontSize: 18,
    fontWeight: '800',
    color: colors.primary,
  },
  body: {
    flex: 1,
  },
  roleBadge: {
    alignSelf: 'flex-start',
    fontSize: 10,
    fontWeight: '700',
    color: '#1d4ed8',
    backgroundColor: '#eff6ff',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    overflow: 'hidden',
    marginBottom: 6,
  },
  name: {
    fontSize: 18,
    fontWeight: '800',
    color: colors.text,
    marginBottom: 8,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 4,
  },
  metaText: {
    flex: 1,
    fontSize: 13,
    color: colors.textMuted,
  },
  memberSince: {
    marginTop: 6,
    fontSize: 11,
    color: colors.muted,
    fontWeight: '600',
  },
});
