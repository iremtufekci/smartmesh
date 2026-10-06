import { StyleSheet, Text, View } from 'react-native';

export default function AppFooter() {
  return (
    <View style={styles.wrap}>
      <Text style={styles.brand}>SMARTMESH</Text>
      <Text style={styles.lead}>
        Samsun’daki açık altyapı bildirimlerini haritada toplayan belediye platformu.
      </Text>
      <Text style={styles.copy}>© 2026 SmartMesh</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    marginTop: 20,
    padding: 16,
    borderRadius: 16,
    backgroundColor: '#10243f',
  },
  brand: {
    color: '#ffffff',
    fontSize: 13,
    fontWeight: '800',
    letterSpacing: 0.8,
  },
  lead: {
    marginTop: 8,
    color: 'rgba(255,255,255,0.9)',
    fontSize: 13,
    lineHeight: 18,
  },
  item: {
    marginTop: 8,
    color: 'rgba(255,255,255,0.78)',
    fontSize: 12,
    lineHeight: 17,
  },
  copy: {
    marginTop: 14,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.14)',
    color: 'rgba(255,255,255,0.62)',
    fontSize: 11,
  },
});
