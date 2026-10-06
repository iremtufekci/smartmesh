import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../../constants/theme';
import { useResponsive } from '../../utils/responsive';

export default function SuperAdminHubTabs({ activeTab, onChange }) {
  const { rs } = useResponsive();

  return (
    <View style={[styles.container, { borderRadius: rs(10), padding: rs(4) }]}>
      <Pressable
        style={[styles.tab, activeTab === 'admins' && styles.tabActive, { paddingVertical: rs(12) }]}
        onPress={() => onChange('admins')}
      >
        <Text style={[styles.tabText, { fontSize: rs(12) }, activeTab === 'admins' && styles.tabTextActive]}>
          Belediye Adminleri
        </Text>
      </Pressable>
      <Pressable
        style={[styles.tab, activeTab === 'managed' && styles.tabActive, { paddingVertical: rs(12) }]}
        onPress={() => onChange('managed')}
      >
        <Text style={[styles.tabText, { fontSize: rs(12) }, activeTab === 'managed' && styles.tabTextActive]}>
          Personel & Vatandaşlar
        </Text>
      </Pressable>
    </View>
  );
}

export function SuperAdminManagerTabs({ activeTab, onChange }) {
  const { rs } = useResponsive();

  return (
    <View style={styles.managerTabs}>
      <Pressable
        style={[styles.managerTab, activeTab === 'workers' && styles.managerTabActive, { paddingVertical: rs(8), paddingHorizontal: rs(14) }]}
        onPress={() => onChange('workers')}
      >
        <Text style={[styles.managerTabText, { fontSize: rs(12) }, activeTab === 'workers' && styles.managerTabTextActive]}>
          Saha Personeli
        </Text>
      </Pressable>
      <Pressable
        style={[styles.managerTab, activeTab === 'citizens' && styles.managerTabActive, { paddingVertical: rs(8), paddingHorizontal: rs(14) }]}
        onPress={() => onChange('citizens')}
      >
        <Text style={[styles.managerTabText, { fontSize: rs(12) }, activeTab === 'citizens' && styles.managerTabTextActive]}>
          Vatandaşlar
        </Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    backgroundColor: '#f1f5f9',
    gap: 4,
    marginBottom: 16,
  },
  tab: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 8,
  },
  tabActive: {
    backgroundColor: colors.primary,
  },
  tabText: {
    color: colors.text,
    fontWeight: '700',
    textAlign: 'center',
  },
  tabTextActive: {
    color: colors.surface,
  },
  managerTabs: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 14,
  },
  managerTab: {
    borderRadius: 999,
    borderWidth: 1,
    borderColor: '#cbd5e1',
    backgroundColor: colors.surface,
  },
  managerTabActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  managerTabText: {
    color: colors.textMuted,
    fontWeight: '700',
  },
  managerTabTextActive: {
    color: colors.surface,
  },
});
