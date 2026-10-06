import { useMemo, useRef, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import MapView, { Marker } from 'react-native-maps';
import { SAMSUN_CENTER, toMapRegion } from '../../constants/map';
import { colors } from '../../constants/theme';

const SAMSUN_BOUNDS = { minLat: 40.868, maxLat: 41.583, minLng: 34.805, maxLng: 37.248 };
const DETAIL_DELTA = 0.012;

function getCoordinates(issue) {
  const coords = issue?.location?.coordinates;
  if (!Array.isArray(coords) || coords.length < 2) return null;
  const longitude = Number(coords[0]);
  const latitude = Number(coords[1]);
  if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) return null;
  if (latitude < SAMSUN_BOUNDS.minLat || latitude > SAMSUN_BOUNDS.maxLat) return null;
  if (longitude < SAMSUN_BOUNDS.minLng || longitude > SAMSUN_BOUNDS.maxLng) return null;
  return { latitude, longitude };
}

function heatColor(count) {
  if (count >= 6) return '#450a0a';
  if (count >= 3) return '#7f1d1d';
  if (count >= 2) return '#b91c1c';
  return '#f87171';
}

function clusterIssues(issues) {
  const groups = new Map();
  issues.forEach((issue) => {
    const key = `${issue.latitude.toFixed(2)}:${issue.longitude.toFixed(2)}`;
    const group = groups.get(key) || [];
    group.push(issue);
    groups.set(key, group);
  });
  return [...groups.values()].map((group) => ({
    id: group.map((issue) => issue.id).join('-'),
    latitude: group.reduce((sum, issue) => sum + issue.latitude, 0) / group.length,
    longitude: group.reduce((sum, issue) => sum + issue.longitude, 0) / group.length,
    count: group.length,
    color: heatColor(group.length),
  }));
}

export default function OpenIssueMap({ issues, onSelect }) {
  const mapRef = useRef(null);
  const [detailed, setDetailed] = useState(false);

  const activeIssues = useMemo(
    () =>
      (issues || [])
        .filter((issue) => issue.status && issue.status !== 'resolved')
        .map((issue) => {
          const position = getCoordinates(issue);
          if (!position) return null;
          return {
            id: issue.id,
            title: issue.title || 'Sorun',
            status: issue.status,
            workerName: issue.assignedWorker?.name || '',
            ...position,
          };
        })
        .filter(Boolean),
    [issues],
  );

  const clusters = useMemo(() => clusterIssues(activeIssues), [activeIssues]);
  const working = useMemo(
    () => activeIssues.filter((issue) => issue.status === 'in_progress'),
    [activeIssues],
  );

  const zoomTo = (latitude, longitude) => {
    mapRef.current?.animateToRegion(
      {
        latitude,
        longitude,
        latitudeDelta: DETAIL_DELTA,
        longitudeDelta: DETAIL_DELTA,
      },
      350,
    );
  };

  return (
    <View style={styles.wrap}>
      <View style={styles.header}>
        <View style={styles.headerText}>
          <Text style={styles.title}>Samsun Sorun Haritası</Text>
          <Text style={styles.subtitle}>
            Bölge koyulaştıkça daha çok açık sorun var. Alana basınca yakınlaşır, kırmızı noktaya basınca o kaydın detayı açılır.
          </Text>
        </View>
        <Text style={styles.count}>{activeIssues.length} aktif</Text>
      </View>
      <MapView
        ref={mapRef}
        style={styles.map}
        initialRegion={toMapRegion(SAMSUN_CENTER)}
        onRegionChangeComplete={(region) => {
          setDetailed(region.latitudeDelta <= 0.02);
        }}
      >
        {detailed
          ? activeIssues.map((issue) => (
              <Marker
                key={`issue-${issue.id}`}
                coordinate={{ latitude: issue.latitude, longitude: issue.longitude }}
                title={`SM-${issue.id}`}
                description={issue.title}
                tracksViewChanges
                onPress={() => onSelect?.(issue.id)}
              >
                <View style={styles.dot} />
              </Marker>
            ))
          : clusters.map((cluster) => (
              <Marker
                key={`heat-${cluster.id}`}
                coordinate={{ latitude: cluster.latitude, longitude: cluster.longitude }}
                tracksViewChanges
                onPress={() => zoomTo(cluster.latitude, cluster.longitude)}
              >
                <View
                  style={[
                    styles.heat,
                    { backgroundColor: cluster.color },
                  ]}
                >
                  <Text style={styles.heatText}>{cluster.count}</Text>
                </View>
              </Marker>
            ))}

        {working.map((issue) => (
          <Marker
            key={`worker-${issue.id}`}
            coordinate={{
              latitude: issue.latitude + 0.0012,
              longitude: issue.longitude + 0.0012,
            }}
            title={issue.workerName || 'Saha personeli'}
            description="Bu sorunda çalışıyor"
            tracksViewChanges
            onPress={() => {
              if (!detailed) {
                zoomTo(issue.latitude, issue.longitude);
                return;
              }
              onSelect?.(issue.id);
            }}
          >
            <View style={styles.workerDot} />
          </Marker>
        ))}
      </MapView>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    backgroundColor: colors.surface,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    overflow: 'hidden',
    marginBottom: 16,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 8,
    paddingHorizontal: 14,
    paddingTop: 14,
    paddingBottom: 10,
  },
  headerText: { flex: 1 },
  title: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.text,
  },
  subtitle: {
    marginTop: 2,
    fontSize: 12,
    color: colors.textMuted,
    lineHeight: 16,
  },
  count: {
    backgroundColor: '#fee2e2',
    color: '#991b1b',
    fontSize: 11,
    fontWeight: '700',
    borderRadius: 999,
    overflow: 'hidden',
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  map: {
    height: 280,
    width: '100%',
  },
  dot: {
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: '#dc2626',
    borderWidth: 2,
    borderColor: '#ffffff',
  },
  heat: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#ffffff',
  },
  heatText: {
    color: '#ffffff',
    fontWeight: '800',
    fontSize: 12,
  },
  workerDot: {
    width: 14,
    height: 14,
    borderRadius: 7,
    backgroundColor: '#2563eb',
    borderWidth: 2,
    borderColor: '#ffffff',
  },
});
