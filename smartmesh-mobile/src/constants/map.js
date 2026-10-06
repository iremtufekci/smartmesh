/** Samsun merkez koordinatları */
export const SAMSUN_CENTER = {
  latitude: 41.2867,
  longitude: 36.3300,
};

export const DEFAULT_MAP_DELTA = 0.06;
export const SELECTED_MAP_DELTA = 0.008;

export function toMapRegion(position, delta = DEFAULT_MAP_DELTA) {
  return {
    latitude: position.latitude,
    longitude: position.longitude,
    latitudeDelta: delta,
    longitudeDelta: delta,
  };
}
