import { StyleSheet, Text, View } from 'react-native';
import { colors } from '../../constants/theme';

const VARIANTS = {
  default: '#1e3a8a',
  alert: '#ef4444',
  progress: '#38bdf8',
  completed: '#1e40af',
};

export default function StatCard({ label, value, variant = 'default' }) {
  return (
    <View style={[styles.card, { borderLeftColor: VARIANTS[variant] || VARIANTS.default }]}>
      <Text style={styles.label}>{label}</Text>
      <Text style={styles.value}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    minWidth: '46%',
    backgroundColor: colors.surface,
    padding: 18,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    borderLeftWidth: 4,
  },
  label: {
    fontSize: 10,
    color: colors.textMuted,
    fontWeight: '700',
    letterSpacing: 0.6,
  },
  value: {
    fontSize: 28,
    fontWeight: '700',
    color: colors.text,
    marginTop: 8,
  },
});
