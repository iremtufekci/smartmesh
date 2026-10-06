import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../../constants/theme';
import { useResponsive } from '../../utils/responsive';

const NEARBY_ISSUES = [
  { label: 'Hub #881 Arızası', dot: '#ef4444' },
  { label: 'Geciken Bakım', dot: '#f97316' },
];

export default function PersonnelMapCard({ onRefresh }) {
  const { rs } = useResponsive();

  return (
    <View style={[styles.card, { padding: rs(16), borderRadius: rs(14) }]}>
      <View style={styles.header}>
        <Text style={[styles.title, { fontSize: rs(12) }]}>CANLI SAHA HARİTASI</Text>
        <Pressable style={styles.refreshBtn} onPress={onRefresh}>
          <Ionicons name="refresh-outline" size={rs(14)} color={colors.primary} />
          <Text style={[styles.refreshText, { fontSize: rs(11) }]}>Konumu Güncelle</Text>
        </Pressable>
      </View>

      <View style={[styles.mapArea, { height: rs(200), borderRadius: rs(12) }]}>
        <Ionicons name="image-outline" size={rs(40)} color="#93c5fd" />
        <View style={[styles.legend, { padding: rs(12), borderRadius: rs(10) }]}>
          <Text style={[styles.legendTitle, { fontSize: rs(10) }]}>YAKINDAKİ SORUNLAR</Text>
          {NEARBY_ISSUES.map((item) => (
            <View key={item.label} style={styles.legendRow}>
              <View style={[styles.dot, { backgroundColor: item.dot }]} />
              <Text style={[styles.legendText, { fontSize: rs(11) }]}>{item.label}</Text>
            </View>
          ))}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    marginTop: 4,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
    gap: 8,
  },
  title: {
    fontWeight: '800',
    color: colors.text,
    letterSpacing: 0.3,
    flex: 1,
  },
  refreshBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  refreshText: {
    color: colors.primary,
    fontWeight: '700',
  },
  mapArea: {
    backgroundColor: '#dbeafe',
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
    overflow: 'hidden',
  },
  legend: {
    position: 'absolute',
    bottom: 12,
    left: 12,
    right: 12,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  legendTitle: {
    fontWeight: '800',
    color: colors.text,
    marginBottom: 8,
    letterSpacing: 0.3,
  },
  legendRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 4,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  legendText: {
    color: colors.text,
    fontWeight: '600',
  },
});
