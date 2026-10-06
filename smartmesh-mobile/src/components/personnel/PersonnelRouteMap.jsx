import { useEffect, useMemo, useRef } from 'react';
import { StyleSheet, View } from 'react-native';
import MapView, { Marker, Polyline } from 'react-native-maps';
import { collectMapFitCoordinates, geoJsonToMapLineSets } from '../../utils/mapGeoHelpers';

export default function PersonnelRouteMap({
  worker,
  issue,
  routeGeometry,
  straightLineGeometry,
  height = 220,
}) {
  const mapRef = useRef(null);

  const routeLines = useMemo(() => geoJsonToMapLineSets(routeGeometry), [routeGeometry]);
  const straightLines = useMemo(
    () => geoJsonToMapLineSets(straightLineGeometry),
    [straightLineGeometry],
  );
  const linesToDraw = routeLines.length ? routeLines : straightLines;
  const usingRoadRoute = routeLines.length > 0;

  useEffect(() => {
    if (!mapRef.current || !worker || !issue) return;

    const fitCoords = collectMapFitCoordinates(worker, issue, linesToDraw);
    if (fitCoords.length < 2) return;

    const timer = setTimeout(() => {
      mapRef.current?.fitToCoordinates(fitCoords, {
        edgePadding: { top: 48, right: 48, bottom: 48, left: 48 },
        animated: true,
      });
    }, 350);

    return () => clearTimeout(timer);
  }, [worker, issue, linesToDraw]);

  if (!worker?.latitude || !issue?.latitude) {
    return null;
  }

  const initialRegion = {
    latitude: (worker.latitude + issue.latitude) / 2,
    longitude: (worker.longitude + issue.longitude) / 2,
    latitudeDelta: 0.12,
    longitudeDelta: 0.12,
  };

  return (
    <View style={[styles.wrap, { height }]}>
      <MapView
        ref={mapRef}
        style={StyleSheet.absoluteFill}
        initialRegion={initialRegion}
        scrollEnabled={false}
        rotateEnabled={false}
        pitchEnabled={false}
      >
        <Marker
          coordinate={{ latitude: worker.latitude, longitude: worker.longitude }}
          title="Siz (Personel)"
          pinColor="#3b82f6"
        />
        <Marker
          coordinate={{ latitude: issue.latitude, longitude: issue.longitude }}
          title={issue.adressText || 'Arıza Konumu'}
          pinColor="#ef4444"
        />
        {linesToDraw.map((line, index) => (
          <Polyline
            key={`route-line-${index}`}
            coordinates={line}
            strokeColor={usingRoadRoute ? '#002d54' : '#64748b'}
            strokeWidth={usingRoadRoute ? 4 : 3}
            lineDashPattern={usingRoadRoute ? undefined : [8, 8]}
          />
        ))}
      </MapView>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    borderRadius: 12,
    overflow: 'hidden',
    backgroundColor: '#dbeafe',
    marginBottom: 12,
  },
});
