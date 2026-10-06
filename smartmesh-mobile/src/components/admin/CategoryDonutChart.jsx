import { StyleSheet, Text, View } from 'react-native';
import { colors } from '../../constants/theme';
import { ADMIN_CATEGORY_COLORS } from '../../utils/adminHelpers';
import { useResponsive } from '../../utils/responsive';

export default function CategoryDonutChart({ categories = [], loading }) {
  const { rs } = useResponsive();
  const size = rs(140);
  const ring = rs(16);
  const total = categories.reduce((sum, item) => sum + item.count, 0) || 1;

  return (
    <View style={styles.wrap}>
      <View style={[styles.chartArea, { width: size, height: size }]}>
        <View
          style={[
            styles.ring,
            {
              width: size,
              height: size,
              borderRadius: size / 2,
              borderWidth: ring,
              borderColor: loading ? '#e2e8f0' : ADMIN_CATEGORY_COLORS[0],
            },
          ]}
        />
        {!loading ? (
          <View style={[styles.segmentRing, { width: size, height: size }]}>
            {categories.map((item, index) => {
              const ratio = item.count / total;
              if (ratio <= 0) return null;
              const angle = categories
                .slice(0, index)
                .reduce((sum, prev) => sum + prev.count / total, 0);
              const color = ADMIN_CATEGORY_COLORS[index % ADMIN_CATEGORY_COLORS.length];
              const segmentWidth = Math.max(ratio * size * Math.PI, rs(8));
              return (
                <View
                  key={item.name}
                  style={[
                    styles.segmentMarker,
                    {
                      backgroundColor: color,
                      width: segmentWidth,
                      transform: [{ rotate: `${angle * 360 - 90}deg` }],
                      top: size / 2 - ring / 2,
                      left: size / 2,
                    },
                  ]}
                />
              );
            })}
          </View>
        ) : null}
        <View
          style={[
            styles.hole,
            {
              width: size - ring * 2.4,
              height: size - ring * 2.4,
              borderRadius: (size - ring * 2.4) / 2,
            },
          ]}
        >
          <Text style={[styles.holeCount, { fontSize: rs(24) }]}>
            {loading ? '...' : categories.length}
          </Text>
          <Text style={[styles.holeLabel, { fontSize: rs(9) }]}>KATEGORİ</Text>
        </View>
      </View>

      {!loading ? (
        <View style={styles.stackedBar}>
          {categories.map((item, index) => (
            <View
              key={item.name}
              style={{
                flex: item.count,
                backgroundColor: ADMIN_CATEGORY_COLORS[index % ADMIN_CATEGORY_COLORS.length],
              }}
            />
          ))}
        </View>
      ) : null}

      <View style={styles.legend}>
        {loading ? (
          <Text style={styles.legendLoading}>Kategori verileri yükleniyor...</Text>
        ) : categories.length === 0 ? (
          <Text style={styles.legendLoading}>Henüz kategorize edilmiş sorun yok.</Text>
        ) : (
          categories.map((item, index) => (
            <View key={item.name} style={styles.legendRow}>
              <View
                style={[
                  styles.legendDot,
                  { backgroundColor: ADMIN_CATEGORY_COLORS[index % ADMIN_CATEGORY_COLORS.length] },
                ]}
              />
              <Text style={styles.legendLabel} numberOfLines={1}>
                {item.name.toUpperCase()}
              </Text>
              <Text style={styles.legendValue}>
                {item.percent}% · {item.count}
              </Text>
            </View>
          ))
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    alignItems: 'center',
    width: '100%',
  },
  chartArea: {
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  ring: {
    position: 'absolute',
  },
  segmentRing: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
  },
  segmentMarker: {
    position: 'absolute',
    height: 4,
    borderRadius: 2,
    transformOrigin: 'left center',
  },
  hole: {
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 2,
  },
  holeCount: {
    fontWeight: '800',
    color: colors.text,
  },
  holeLabel: {
    color: colors.textMuted,
    fontWeight: '700',
    letterSpacing: 0.4,
    marginTop: 2,
  },
  stackedBar: {
    flexDirection: 'row',
    width: '100%',
    height: 8,
    borderRadius: 4,
    overflow: 'hidden',
    marginTop: 16,
  },
  legend: {
    width: '100%',
    marginTop: 14,
    gap: 8,
  },
  legendRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  legendDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  legendLabel: {
    flex: 1,
    fontSize: 11,
    fontWeight: '600',
    color: colors.text,
  },
  legendValue: {
    fontSize: 11,
    fontWeight: '700',
    color: colors.textMuted,
  },
  legendLoading: {
    fontSize: 12,
    color: colors.textMuted,
    textAlign: 'center',
  },
});
